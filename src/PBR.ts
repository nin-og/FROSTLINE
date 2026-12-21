import * as T from 'three';

export interface PBRConfig {
 roughnessScale:number;
 metalnessScale:number;
 normalScale:number;
 envMapIntensity:number;
 aoMapIntensity:number;
 clearcoat?:number;
 clearcoatRoughness?:number;
}

export const PBR_PRESETS:Record<'vehicle'|'debris'|'holiday'|'mountain'|'stone',PBRConfig>={
 vehicle:{roughnessScale:.28,metalnessScale:.42,normalScale:.45,envMapIntensity:1.15,aoMapIntensity:1,clearcoat:.55,clearcoatRoughness:.14},
 debris:{roughnessScale:.55,metalnessScale:.65,normalScale:.7,envMapIntensity:1,aoMapIntensity:1},
 holiday:{roughnessScale:.72,metalnessScale:.06,normalScale:.6,envMapIntensity:.75,aoMapIntensity:1},
 mountain:{roughnessScale:.85,metalnessScale:.04,normalScale:.85,envMapIntensity:.65,aoMapIntensity:1},
 stone:{roughnessScale:.78,metalnessScale:.05,normalScale:.9,envMapIntensity:.85,aoMapIntensity:1},
};

function setSpace(tex:T.Texture|null|undefined,space:T.ColorSpace){
 if(tex&&tex.colorSpace!==space){tex.colorSpace=space;tex.needsUpdate=true}
}

export function configureTextureColorSpaces(mat:T.MeshStandardMaterial){
 setSpace(mat.map,T.SRGBColorSpace);
 setSpace(mat.emissiveMap,T.SRGBColorSpace);
 setSpace(mat.normalMap,T.NoColorSpace);
 setSpace(mat.roughnessMap,T.NoColorSpace);
 setSpace(mat.metalnessMap,T.NoColorSpace);
 setSpace(mat.aoMap,T.NoColorSpace);
 setSpace(mat.alphaMap,T.NoColorSpace);
}

// Deterministic 2D value noise for organic cracks, puddles, and stone jitter
function hash2(x:number,y:number){
 const n=Math.sin(x*127.1+y*311.7)*43758.5453123;
 return n-Math.floor(n);
}
function noise2(x:number,y:number){
 const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
 const ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
 const a=hash2(ix,iy),b=hash2(ix+1,iy),c=hash2(ix,iy+1),d=hash2(ix+1,iy+1);
 return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy;
}
function fbm(x:number,y:number){return noise2(x,y)*.55+noise2(x*2.1,y*2.1)*.3+noise2(x*4.3,y*4.3)*.15}

let groundMaps:{normalMap:T.Texture,roughnessMap:T.Texture,aoMap:T.Texture,alphaMap:T.Texture}|undefined;
export function cobbleGroundMaps(){
 if(groundMaps)return groundMaps;
 const S=512;
 const height=new Float32Array(S*S),wet=new Float32Array(S*S),ao=new Float32Array(S*S);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  // Fine organic terrain relief + subtle wind/ice ripples (no big brick blocks)
  const micro=fbm(x*.06,y*.06);
  const ripple=Math.sin(x*.04+micro*2.2)*.5+.5;
  const h=micro*.7+ripple*.3;
  const puddle=fbm(x*.012+3.7,y*.012+9.1);
  const isWet=Math.max(0,Math.min(1,(puddle-.52)*4.2));
  const idx=y*S+x;
  height[idx]=h;
  ao[idx]=Math.min(1,.72+.28*micro);
  wet[idx]=isWet;
 }
 const mkTex=(paint:(d:Uint8ClampedArray,i:number,idx:number)=>void)=>{
  const c=document.createElement('canvas');c.width=c.height=S;
  const ctx=c.getContext('2d')!,img=ctx.createImageData(S,S);
  for(let i=0;i<S*S;i++)paint(img.data,i*4,i);
  ctx.putImageData(img,0,0);
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);
  return t;
 };
 const normalMap=mkTex((d,p,i)=>{
  const x=i%S,y=Math.floor(i/S);
  const hL=height[y*S+((x-1+S)%S)]!,hR=height[y*S+((x+1)%S)]!;
  const hU=height[((y-1+S)%S)*S+x]!,hD=height[((y+1)%S)*S+x]!;
  const flatten=1-wet[i]!*.85;
  const nx=(hL-hR)*2.8*flatten,ny=(hU-hD)*2.8*flatten,nz=1;
  const len=Math.hypot(nx,ny,nz);
  d[p]=Math.round((nx/len*.5+.5)*255);d[p+1]=Math.round((ny/len*.5+.5)*255);d[p+2]=Math.round((nz/len*.5+.5)*255);d[p+3]=255;
 });
 const roughnessMap=mkTex((d,p,i)=>{
  // Wet puddles: very low roughness (0.07) for mirror reflections; dry stone: 0.65-0.88
  const dry=.62+.28*(1-height[i]!);
  const r=Math.round((dry*(1-wet[i]!)+.07*wet[i]!)*255);
  d[p]=d[p+1]=d[p+2]=r;d[p+3]=255;
 });
 const aoMap=mkTex((d,p,i)=>{
  const v=Math.round(ao[i]!*255);
  d[p]=d[p+1]=d[p+2]=v;d[p+3]=255;
 });
 const alphaMap=mkTex((d,p,i)=>{
  // Partially reveal planar Reflector underneath wet puddles while keeping dry stone solid
  const a=Math.round((1-wet[i]!*.46)*255);
  d[p]=d[p+1]=d[p+2]=a;d[p+3]=255;
 });
 groundMaps={normalMap,roughnessMap,aoMap,alphaMap};
 return groundMaps;
}

const detailCache=new Map<string,{normalMap:T.Texture,roughnessMap:T.Texture}>();
export function detailMaterialMaps(kind:'stone'|'wood'|'foliage'|'metal'){
 if(detailCache.has(kind))return detailCache.get(kind)!;
 const S=256,h=new Float32Array(S*S);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  if(kind==='wood')h[y*S+x]=noise2(x*.06,y*.45)*.65+noise2(x*.18,y*1.2)*.35;
  else if(kind==='metal')h[y*S+x]=.5+.25*noise2(x*.4,y*.06)+.15*fbm(x*.12,y*.12);
  else if(kind==='foliage')h[y*S+x]=fbm(x*.22,y*.22);
  else h[y*S+x]=fbm(x*.09,y*.09);
 }
 const nCan=document.createElement('canvas'),rCan=document.createElement('canvas');
 nCan.width=nCan.height=rCan.width=rCan.height=S;
 const nc=nCan.getContext('2d')!,rc=rCan.getContext('2d')!;
 const nImg=nc.createImageData(S,S),rImg=rc.createImageData(S,S);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  const i=y*S+x,p=i*4;
  const nx=(h[y*S+((x-1+S)%S)]!-h[y*S+((x+1)%S)]!)*2.2;
  const ny=(h[((y-1+S)%S)*S+x]!-h[((y+1)%S)*S+x]!)*2.2;
  const len=Math.hypot(nx,ny,1);
  nImg.data[p]=Math.round((nx/len*.5+.5)*255);nImg.data[p+1]=Math.round((ny/len*.5+.5)*255);nImg.data[p+2]=Math.round((1/len*.5+.5)*255);nImg.data[p+3]=255;
  const baseR=kind==='metal'?.22+h[i]!*.25:kind==='wood'?.55+h[i]!*.3:kind==='foliage'?.68+h[i]!*.25:.52+h[i]!*.36;
  const rv=Math.round(Math.min(1,baseR)*255);
  rImg.data[p]=rImg.data[p+1]=rImg.data[p+2]=rv;rImg.data[p+3]=255;
 }
 nc.putImageData(nImg,0,0);rc.putImageData(rImg,0,0);
 const normalMap=new T.CanvasTexture(nCan),roughnessMap=new T.CanvasTexture(rCan);
 for(const t of [normalMap,roughnessMap]){t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2)}
 const res={normalMap,roughnessMap};detailCache.set(kind,res);return res;
}

export function applyPBRMaterial(
 src:T.Material|undefined,
 preset:PBRConfig=PBR_PRESETS.vehicle,
 livery?:T.Color,
){
 const std=src instanceof T.MeshStandardMaterial?src:undefined;
 const detail=preset===PBR_PRESETS.vehicle||preset===PBR_PRESETS.debris?detailMaterialMaps('metal'):detailMaterialMaps('stone');
 const mat=new T.MeshPhysicalMaterial({
  color:std?std.color.clone():src&&'color' in src?(src.color as T.Color).clone():new T.Color('#ffffff'),
  map:std?std.map:src&&'map' in src?(src.map as T.Texture|null):null,
  normalMap:std?.normalMap??detail.normalMap,
  roughnessMap:std?.roughnessMap??detail.roughnessMap,
  metalnessMap:std?.metalnessMap??null,
  aoMap:std?.aoMap??null,
  emissive:std?std.emissive.clone():new T.Color(0x000000),
  emissiveMap:std?.emissiveMap??null,
  emissiveIntensity:std?.emissiveIntensity??1,
  vertexColors:src?src.vertexColors:false,
  flatShading:std?std.flatShading:false,
 });
 configureTextureColorSpaces(mat);
 const baseRough=mat.roughnessMap?1:std?std.roughness:.6;
 const baseMetal=mat.metalnessMap?1:std?std.metalness:.2;
 mat.roughness=Math.min(1,Math.max(.08,baseRough*preset.roughnessScale));
 mat.metalness=Math.min(1,Math.max(0,baseMetal*preset.metalnessScale));
 mat.envMapIntensity=preset.envMapIntensity;
 mat.aoMapIntensity=preset.aoMapIntensity;
 mat.clearcoat=preset.clearcoat??0;
 mat.clearcoatRoughness=preset.clearcoatRoughness??.14;
 mat.normalScale.set(preset.normalScale,preset.normalScale);
 if(livery){
  mat.onBeforeCompile=shader=>{
   shader.uniforms['livery']={value:livery};
   shader.fragmentShader='uniform vec3 livery;\n'+shader.fragmentShader.replace(
    '#include <map_fragment>',
    '#include <map_fragment>\n'+
    'float high=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b);'+
    'float low=min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b);'+
    'float mask=smoothstep(.085,.22,high-low)*smoothstep(.08,.35,high);'+
    'diffuseColor.rgb=mix(diffuseColor.rgb,livery*(.34+.72*high),mask*.94);',
   );
  };
 }
 return mat;
}

export function createEnvironmentMap(renderer:T.WebGLRenderer,day=2){
 const pmrem=new T.PMREMGenerator(renderer);
 pmrem.compileEquirectangularShader();
 const envScene=new T.Scene();
 const top=new T.Color(day===0?'#59a7e0':day===1?'#2f8ee5':'#0b1a42');
 const horizon=new T.Color(day===0?'#f7d9b2':day===1?'#cdeeff':'#4a416b');
 const ground=new T.Color(day===2?'#141e2e':'#2c3847');
 const sunCol=new T.Color(day===0?'#ffe2aa':day===1?'#ffffff':'#9ac6ff');
 const dome=new T.Mesh(
  new T.SphereGeometry(40,32,24),
  new T.ShaderMaterial({
   side:T.BackSide,
   uniforms:{top:{value:top},horizon:{value:horizon},ground:{value:ground},sunCol:{value:sunCol},sunDir:{value:new T.Vector3(-.6,.5,-.3).normalize()}},
   vertexShader:'varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
   fragmentShader:'uniform vec3 top,horizon,ground,sunCol,sunDir;varying vec3 vDir;void main(){float h=vDir.y;vec3 col=h>0.0?mix(horizon,top,pow(h,0.55)):mix(horizon,ground,pow(-h,0.45));float s=max(0.0,dot(vDir,sunDir));col+=sunCol*(pow(s,64.0)*2.8+pow(s,8.0)*0.35);gl_FragColor=vec4(col,1.0);}',
  }),
 );
 envScene.add(dome);
 const target=pmrem.fromScene(envScene,.02);
 dome.geometry.dispose();(dome.material as T.Material).dispose();
 pmrem.dispose();
 return target;
}
