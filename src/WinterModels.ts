import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js';
import {trackError} from './analytics/analytics';
import {applyPBRMaterial,detailMaterialMaps,PBR_PRESETS} from './PBR';
import {disc,ring} from './Art';
import {type Driver,type Match} from './Match';
import {type Landmark} from './Winter';
import {skies} from './SnowArt';

// Merge small parts per object so a sleigh or a lodge isn't dozens of draws.
class Parts {
 pieces:T.BufferGeometry[]=[];
 put(shape:T.BufferGeometry,color:string,x:number,y:number,z:number,rx=0,ry=0,rz=0){
  const g=shape.index?shape.toNonIndexed():shape;g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
  const a=new Float32Array(g.getAttribute('position').count*3),c=new T.Color(color);
  for(let i=0;i<a.length;i+=3)c.toArray(a,i);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');this.pieces.push(g);
 }
 box(c:string,x:number,y:number,z:number,w:number,h:number,l:number,rx=0,ry=0,rz=0){this.put(new T.BoxGeometry(w,h,l),c,x,y,z,rx,ry,rz)}
 ball(c:string,x:number,y:number,z:number,w:number,h=w,l=w){this.put(new T.SphereGeometry(1,9,7).scale(w,h,l),c,x,y,z)}
 cone(c:string,x:number,y:number,z:number,w:number,h:number){this.put(new T.ConeGeometry(w,h,10),c,x,y,z)}
 mesh(unlit=false){const g=mergeGeometries(this.pieces);this.pieces.forEach(p=>p.dispose());if(unlit)return new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true}));const d=detailMaterialMaps('stone');return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,normalMap:d.normalMap,normalScale:new T.Vector2(.75,.75),roughnessMap:d.roughnessMap,roughness:.78,metalness:.06,envMapIntensity:.85}))}
}
const gold='#ffbe40',red='#bf1638',white='#fff5d8';
export function sleigh(index:number,color:string){
 const root=new T.Group(),p=new Parts(),a=new Parts();
 p.box(red,0,.42,.89,1.68,.29,1.94);p.box(color,0,.79,1.72,1.84,.8,.18,.14);p.box(gold,0,1.21,1.77,1.94,.14,.18);
 for(const s of [-1,1]){
  p.box(gold,s*.8,.14,.8,.13,.13,2.46);p.box(gold,s*.8,.32,-.51,.14,.52,.13,-.69);
  p.ball(gold,s*.8,.55,-.64,.125);p.box(color,s*.82,.66,.94,.19,.48,1.8);p.box(gold,s*.82,.93,.94,.21,.08,1.8);
  p.box('#633d28',s*.72,.67,-.57,.05,.05,1.28);
  const x=s*.48;
  p.ball('#965631',x,.76,-.98,.34,.35,.62);p.ball('#eac693',x,.86,-1.31,.28,.35,.33);
  p.ball('#ad6932',x,1.22,-1.46,.34,.33,.37);p.ball('#f8d396',x,1.15,-1.77,.25,.17,.17);
  p.ball('#ff213a',x,1.21,-1.94,.095);p.box(red,x,.93,-1.32,.62,.11,.14);
  for(const t of [-1,1]){
   p.ball('#26122b',x+t*.19,1.32,-1.71,.055);p.ball('#a95a32',x+t*.32,1.38,-1.39,.15,.11,.13);
   p.box('#693725',x+t*.25,1.66,-1.31,.068,.61,.074,.45,0,-t*.35);
   p.box('#693725',x+t*.4,1.78,-1.31,.07,.39,.068,-.25,0,-t*.8);
   p.box('#693725',x+t*.27,1.83,-1.21,.068,.35,.068,.12,0,t*.35);
   for(const b of [-1,1])a.box('#512f27',x+t*.18,.35,-.99+b*.34,.135,.59,.13,t*b*s*.31);
  }
 }
 for(const [x,z,c] of [[-.36,1.18,'#199450'],[.35,1.26,color],[.21,.57,'#fa2d42']] as const){p.box(c,x,.88,z,.59,.65,.58);p.box(gold,x,1.22,z,.61,.03,.11);p.box(gold,x,1.22,z,.12,.04,.61)}
 p.ball(red,-.32,1,.48,.32,.38,.32);p.ball(white,-.32,1.43,.45,.285);p.cone(index===1?color:red,-.32,1.71,.48,.31,.5);p.ball(white,-.32,1.99,.48,.1);
 const legs=a.mesh();legs.name='stride';root.add(p.mesh(),legs);return root;
}
function lodge(night:boolean){
 const p=new Parts();const stone='#4a525e',timber='#3c2a21',wall='#6e5340',window=night?'#ffaa3b':'#8fa4b8';
 // Stone foundation & weathered timber-framed walls
 p.box(stone,0,.45,0,5.85,.9,5.45);
 p.box(wall,0,2.25,0,5.5,2.75,5.1);
 p.box('#5a4334',0,3.8,0,3.7,3.7,5.08,0,0,Math.PI/4);
 for(const sx of [-1,1])for(const sz of [-1,1])p.box(timber,sx*2.72,2.15,sz*2.52,.28,3.1,.28);
 for(const side of [-1,1]){
  // Pitched slate shingle roof with frost-dusted eaves
  p.box('#2c3440',side*1.65,4.9,0,4.95,.3,6.7,0,0,-side*.74);
  p.box('#cfd9e6',side*1.65,5.12,0,4.9,.18,6.68,0,0,-side*.74);
  for(const z of [-1.44,1.44]){p.box(window,side*2.79,2.1,z,.12,1.35,1.3);p.box(timber,side*2.86,2.1,z,.08,1.4,.1);p.box(timber,side*2.86,2.1,z,.08,.1,1.36)}
  for(const x of [-1.68,1.68]){p.box(window,x,2.05,side*2.58,1.24,1.28,.12);p.box(timber,x,2.05,side*2.65,.1,1.32,.08);p.box(timber,x,2.05,side*2.65,1.28,.09,.08);p.box(stone,x,1.35,side*2.64,1.44,.16,.24)}
  p.box('#2a1d17',0,1.45,side*2.6,1.1,2.55,.16);p.box(window,0,4.35,side*2.6,1,.82,.08);
 }
 p.box('#555d69',1.55,5.1,1.26,.82,2.6,.94);p.box('#cfd9e6',1.55,6.48,1.26,.96,.18,1.04);
 return p.mesh();
}
function pine(ornaments:boolean){
 const p=new Parts();p.box('#3e2b21',0,.75,0,.64,1.6,.64);
 for(let i=0;i<6;i++){
  const y=1.55+i*.95,w=2.35-i*.3;
  p.put(new T.ConeGeometry(w,2.25,7),i%2?'#173a31':'#1d4538',0,y,0,0,i*.65);
  p.put(new T.ConeGeometry(w*.78,1.75,7),'#cdd9e5',0,y+.32,0,0,i*.65+.2);
  if(ornaments&&i<5)for(let j=0;j<7;j++){const a=j*.89+i;p.ball([gold,red,'#46c4e6'][j%3]!,w*.84*Math.cos(a),y-.85,w*.84*Math.sin(a),.13)}
 }
 if(ornaments)p.ball(gold,0,7.2,0,.36);return p.mesh();
}
function peak(kind:'mountain'|'hill'|'plateau'){
 const p=new Parts();
 if(kind==='plateau'){p.put(new T.CylinderGeometry(1.5,2.2,2.2,7),'#5c7c9e',0,1.1,0);p.put(new T.CylinderGeometry(1.52,1.65,.35,7),'#edfaff',0,2.15,0)}
 else if(kind==='hill'){p.put(new T.DodecahedronGeometry(2,0),'#5d7ea1',0,.6,0);p.put(new T.ConeGeometry(1.5,1.2,7),'#edfaff',0,1.6,0)}
 else{p.cone('#577698',0,2.3,0,2.1,4.6);p.cone('#eefaff',0,3.3,0,1.15,2.5)}
 return p.mesh();
}
let mountainTex:T.Texture|undefined;
function getMountainTex(){
 if(!mountainTex){mountainTex=new T.TextureLoader().load('assets/winter-mountains/Textures/T_Mountains_winter_32.png');mountainTex.colorSpace=T.SRGBColorSpace}
 return mountainTex;
}
function mountainAsset(kind:'mountain'|'hill'|'plateau',variant:number){
 const prefix=kind==='mountain'?'Mountain':kind==='hill'?'Hill':'Plateau';
 const num=String((variant%(kind==='mountain'?10:5))+1).padStart(3,'0');
 const path=`assets/winter-mountains/Fbx/${prefix}_winter_${num}.fbx`;
 if(!cache.has(path))cache.set(path,new FBXLoader().loadAsync(path).then(fbx=>{
  const mat=applyPBRMaterial(new T.MeshStandardMaterial({map:getMountainTex(),flatShading:true}),PBR_PRESETS.mountain);
  fbx.traverse(n=>{if(n instanceof T.Mesh){n.material=mat;n.castShadow=true;n.userData['library']=true}});
  const b=new T.Box3().setFromObject(fbx),v=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
  const scale=2.15/Math.max(v.x,v.z,.01);
  fbx.scale.multiplyScalar(scale);fbx.position.set(-c.x,-b.min.y,-c.z).multiplyScalar(scale);
  const g=new T.Group();g.add(fbx);return g;
 }));
 return cache.get(path)!;
}
const files={tree:'assets/kaykit-holiday/Assets/gltf/christmas_tree_decorated.gltf',house:'assets/kaykit-holiday/Assets/gltf/gingerbread_house_decorated.gltf',cane:'assets/kaykit-holiday/Assets/gltf/candycane_large.gltf',snowman:'assets/kaykit-holiday/Assets/gltf/snowman_A.gltf',gift:'assets/run-kit-kids-holiday-cheer/kit/prop-present.glb'};
const cache=new Map<string,Promise<T.Group>>();
function holidayAsset(key:keyof typeof files,span:number){
 const path=files[key];if(!cache.has(path))cache.set(path,new GLTFLoader().loadAsync(path).then(({scene})=>{
  const b=new T.Box3().setFromObject(scene),v=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
  const scale=span/Math.max(v.x,v.y,v.z);scene.scale.multiplyScalar(scale);scene.position.set(-c.x,-b.min.y,-c.z).multiplyScalar(scale);
  const g=new T.Group();g.add(scene);scene.traverse(n=>{n.userData['library']=true;if(n instanceof T.Mesh){n.castShadow=true;n.material=applyPBRMaterial(n.material,PBR_PRESETS.holiday)}});return g;
 }));return cache.get(path)!;
}
export function mountPresent(group:T.Group){
 holidayAsset('gift',.74).then(obj=>{if(!group.userData['gone']){const gift=obj.clone();gift.position.set(.38,1.23,1.24);group.add(gift)}}).catch(e=>trackError('load_present',e));
}
export class Village {
 root=new T.Group();private objects:{p:Landmark,o:T.Group}[]=[];
 constructor(m:Match,glow:T.Texture){
  const night=m.cfg.day===2,palette=skies[m.cfg.day]!,models=new Map<string,T.Object3D>();
  for(const p of m.landmarks){
   const isPeak=p.kind==='mountain'||p.kind==='hill'||p.kind==='plateau';
   if(!models.has(p.kind))models.set(p.kind,p.kind==='chalet'||p.kind==='house'?lodge(night):isPeak?peak(p.kind as 'mountain'|'hill'|'plateau'):pine(p.kind==='tree'));
   const o=new T.Group(),model=models.get(p.kind)!.clone();model.traverse(n=>{if(n instanceof T.Mesh)n.castShadow=true});o.add(model);o.position.set(p.x,0,p.z);o.rotation.y=p.yaw;
   model.scale.setScalar(isPeak?p.r/2:p.r/(p.kind==='chalet'||p.kind==='house'?3.6:2.35));o.visible=false;
   if(night&&p.kind!=='pine'&&!isPeak){const light=disc(p.r*2.8,palette.windows,glow,.6);light.position.y=.17;light.material.blending=T.AdditiveBlending;o.add(light)}
   this.objects.push({p,o});this.root.add(o);
   if(isPeak){
    const kind=p.kind as 'mountain'|'hill'|'plateau';
    mountainAsset(kind,p.variant??0).then(g=>{
     if(this.root.userData['gone'])return;
     const mObj=g.clone();mObj.scale.setScalar(p.r/2);o.children[0]!.visible=false;o.add(mObj);
    }).catch(e=>trackError('alpine_'+kind,e));
   }
  }
  for(const kind of ['tree','house','cane','snowman'] as const){
   if(!models.has(kind))continue;
   holidayAsset(kind,{tree:7.4,house:6.6,cane:3.65,snowman:3.1}[kind]).then(g=>{
    if(this.root.userData['gone'])return;
    for(const {o,p} of this.objects)if(p.kind===kind){o.children[0]!.visible=false;o.add(g.clone())}
   }).catch(e=>trackError('winter_'+kind,e));
  }
  const outer=disc(m.r+154,palette.shade);outer.position.y=-.55;this.root.add(outer);
  const fence=ring(m.r,.78,m.holiday?'#7d2a38':'#3d4654');fence.position.y=.06;this.root.add(fence);
  const border=new Parts();
  for(let i=0;i<360;i++){
   const a=i*Math.PI/180,s=Math.sin(a),c=Math.cos(a);
   // Weathered stone/concrete jersey barriers along the perimeter
   border.box(i%2?'#4c5563':'#626c7a',m.r*s,.38,m.r*c,m.r*.0172,.78,.62,0,a);
   if(i%5===0){
    const h=14+Math.sin(i*72)*8,r=m.r+21;
    border.put(new T.DodecahedronGeometry(11,0),'#465366',s*r,h*.28,c*r,0,a);
    border.cone('#57657a',s*r,h*.44,c*r,17,h);
    border.cone('#cfdbe6',s*r,h*.72,c*r,9,h*.5);
   }
  }
  this.root.add(border.mesh());
 }
 update(visible:(p:Landmark)=>boolean){for(const {p,o} of this.objects)o.visible=visible(p)}
}
export class GiftChain {
 mesh:T.InstancedMesh;private o=new T.Object3D();
 constructor(color:string){
  const g=new Parts();g.box(color,0,.36,0,.91,.69,.88);g.box(color,0,.74,0,1,.15,.96);g.box('#ffeca6',0,.43,0,.16,.86,.97);g.box('#ffeca6',0,.43,0,1.02,.87,.15);
  for(const side of [-1,1])g.ball('#ffb618',side*.15,.91,0,.19,.11,.1);
  const gift=g.mesh(true);this.mesh=new T.InstancedMesh(gift.geometry,gift.material,200);this.mesh.frustumCulled=false;
 }
 update(d:Driver,time:number){
  let count=0;
  for(let i=0;i<d.trail.length&&count<200;i++){
   const p=d.trail[i]!;if(!p.gift||d.alive&&time-p.time<.14)continue;
   this.o.position.set(p.x,.04,p.z);this.o.rotation.y=p.time*3;this.o.scale.setScalar(Math.min(1,(d.trailLife-time+p.time)*3));this.o.updateMatrix();this.mesh.setMatrixAt(count++,this.o.matrix);
  }
  this.mesh.count=count;this.mesh.instanceMatrix.needsUpdate=true;
 }
}
