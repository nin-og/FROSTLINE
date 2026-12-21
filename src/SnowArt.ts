import * as T from 'three';
import {texture} from './Art';
import {cobbleGroundMaps} from './PBR';
import {random,type Snowfield} from './Winter';
import {Reflector} from 'three/addons/objects/Reflector.js';
export const skies=[
 {top:'#75cdfa',low:'#fff2c2',snow:'#b5d4ec',light:'#fff4dc',shade:'#6686a8',ice:'#658ba9',fog:'#bfdff4',forest:'#195663',windows:'#f4d5a2'},
 {top:'#168ee5',low:'#b6faff',snow:'#d3eff7',light:'#ffffff',shade:'#94bbd2',ice:'#619db7',fog:'#defbff',forest:'#126459',windows:'#95ebff'},
 {top:'#081744',low:'#754c91',snow:'#365886',light:'#6789b4',shade:'#10274d',ice:'#102b4e',fog:'#172c5b',forest:'#104652',windows:'#ffbc50'}
];
// Sunlit ripples, crystal flecks, road edges, and contact shadows are baked
// once. Live track color and height come from the same grid as snow drag.
export function snowTexture(field:Snowfield,objects:{x:number,z:number,r:number}[]){
 const size=1536,p=skies[field.time]!,r=field.radius,ratio=size/(2*r),rand=random(1401);
 return texture(size,c=>{
  c.fillStyle=p.snow;c.fillRect(0,0,size,size);
  for(let i=0;i<1100;i++){
   const x=rand()*size,y=rand()*size,w=13+rand()*120;
   const g=c.createRadialGradient(x,y,0,x,y,w);g.addColorStop(0,(i%2?p.light:p.shade)+'40');g.addColorStop(1,p.snow+'00');c.fillStyle=g;c.fillRect(x-w,y-w,w*2,w*2);
  }
  const pixels=c.getImageData(0,0,size,size);
  for(let k=0;k<pixels.data.length;k+=4){const v=(rand()-.5)*19;
   for(let channel=0;channel<3;channel++)pixels.data[k+channel]=pixels.data[k+channel]!+v}
  c.putImageData(pixels,0,0);c.scale(ratio,ratio);c.translate(r,r);
  for(let i=0;i<6800;i++){
   const x=rand()*2*r-r,z=rand()*2*r-r,w=rand()*6;c.strokeStyle=(i%2?p.light:p.shade)+'49';c.lineWidth=.05+rand()*.22;c.beginPath();c.moveTo(x,z);c.quadraticCurveTo(x+w*.6,z-w*.16,x+w,z-w*.22);c.stroke();
  }
  if(field.village){
   for(let a=0;a<2;a++){for(let i=-Math.floor(r/32);i<=r/32;i++){
    const x=i*32;c.fillStyle=p.ice+'65';c.fillRect(x-5,-r,10,r*2);
    for(const rut of [-2.4,-1.4,1.4,2.4]){c.fillStyle=p.shade+'2e';c.fillRect(x+rut-.28,-r,.56,r*2)}
    for(const dx of [-5.2,-5,-3.6,-2,2,3.6,5,5.2]){
     const curb=Math.abs(dx)>5;
     c.fillStyle=(curb?p.light:Math.abs(dx)===5?p.light:p.shade)+(curb?'75':'90');
     c.fillRect(x+dx,-r,curb?.42:.26,2*r);
    }
    c.fillStyle=p.light+'aa';for(let z=-r;z<r;z+=5)c.fillRect(x-.1,z,.2,2.2);
   }c.rotate(Math.PI/2)}
   for(let ix=-Math.floor(r/32);ix<=r/32;ix++)for(let iz=-Math.floor(r/32);iz<=r/32;iz++){
    const cx=ix*32,cz=iz*32;
    if(Math.hypot(cx,cz)>r-6)continue;
    c.fillStyle=p.light+'55';
    for(let s=-3.6;s<=3.6;s+=1.4){
     c.fillRect(cx+s-.25,cz-6.2,.5,1.4);c.fillRect(cx+s-.25,cz+4.8,.5,1.4);
     c.fillRect(cx-6.2,cz+s-.25,1.4,.5);c.fillRect(cx+4.8,cz+s-.25,1.4,.5);
    }
   }
  }else if(field.alpine){
   for(let pr=21;pr<r-8;pr+=42){
    c.strokeStyle=p.ice+'52';c.lineWidth=9;c.beginPath();c.arc(0,0,pr,0,Math.PI*2);c.stroke();
    c.strokeStyle=p.light+'58';c.lineWidth=.5;c.setLineDash([4,4]);
    c.beginPath();c.arc(0,0,pr-4.5,0,Math.PI*2);c.stroke();
    c.beginPath();c.arc(0,0,pr+4.5,0,Math.PI*2);c.stroke();
   }
   c.setLineDash([]);
  }
  for(const o of objects){
   if(field.time===2){
    const light=c.createRadialGradient(o.x,o.z,0,o.x,o.z,o.r*2.25);
    light.addColorStop(0,'#ff963d8c');light.addColorStop(.48,'#ffae5327');light.addColorStop(1,'#ffca6400');
    c.fillStyle=light;c.fillRect(o.x-o.r*2.3,o.z-o.r*2.3,o.r*4.6,o.r*4.6);
   }
   c.save();c.translate(o.x,o.z);c.rotate(.6);c.fillStyle=p.shade+'95';c.beginPath();c.ellipse(o.r*.95,0,o.r*2.05,o.r,0,0,Math.PI*2);c.fill();c.scale(o.r,o.r);
   const g=c.createRadialGradient(0,0,.6,0,0,1.85);g.addColorStop(0,p.ice+'ee');g.addColorStop(1,p.ice+'00');c.fillStyle=g;c.fillRect(-2,-2,4,4);c.restore();
  }
  for(let i=0;i<28500;i++){const s=rand()*.3;c.fillStyle=rand()>.25?'#ffffffa0':p.shade+'aa';c.fillRect(rand()*2*r-r,rand()*2*r-r,s,s)}
 });
}
export class SnowSurface {
 group=new T.Group();private dirty=new Set<T.BufferGeometry>();
 private chunks:T.PlaneGeometry[]=[];private side=60;private columns:number;
 reflector:Reflector;
 constructor(private f:Snowfield,tex:T.Texture){
  const {normalMap,roughnessMap,aoMap,alphaMap}=cobbleGroundMaps();
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  this.reflector=new Reflector(new T.CircleGeometry(f.radius+4,48),{clipBias:.003,textureWidth:512,textureHeight:512,color:0x6e88a6});
  this.reflector.rotation.x=-Math.PI/2;this.reflector.position.y=-.03;
  this.group.add(this.reflector);
  const mat=new T.MeshStandardMaterial({
   map:tex,vertexColors:true,normalMap,normalScale:new T.Vector2(.85,.85),
   roughnessMap,roughness:1,aoMap,aoMapIntensity:.9,alphaMap,transparent:true,
   metalness:.06,envMapIntensity:.95,
  });
  const n=f.size-1,b=this.side;this.columns=Math.ceil(n/b);
  for(let z=0;z<n;z+=b)for(let x=0;x<n;x+=b){
   const w=Math.min(n-x,b),h=Math.min(n-z,b);
   const geo=new T.PlaneGeometry(w/2,h/2,w,h);geo.rotateX(-Math.PI/2);
   const uv=geo.getAttribute('uv');geo.setAttribute('color',new T.BufferAttribute(new Float32Array(uv.count*3).fill(1),3));
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)uv.setXY(j*(w+1)+i,(x+i)/n,1-(z+j)/n);
   geo.setAttribute('uv1',uv);
   const m=new T.Mesh(geo,mat);m.position.set(x/2-f.radius+w/4,-.015,z/2-f.radius+h/4);m.receiveShadow=true;this.group.add(m);this.chunks.push(geo);
  }
 }
 update(){const f=this.f,b=this.side;
  for(const k of f.dirty){const x=k%f.size,z=Math.floor(k/f.size),delta=f.depth[k]!-f.initial[k]!;
   for(let col=Math.max(0,Math.floor((x-1)/b));col<=Math.min(this.columns-1,Math.floor(x/b));col++)for(let row=Math.max(0,Math.floor((z-1)/b));row<=Math.min(this.columns-1,Math.floor(z/b));row++){
    const geo=this.chunks[row*this.columns+col]!,index=(z-row*b)*(geo.parameters.widthSegments+1)+(x-col*b);
    geo.getAttribute('position').setY(index,delta*.19);
    const ratio=Math.max(-1,delta/f.initial[k]!);
    geo.getAttribute('color').setXYZ(index,1+ratio*.65,1+ratio*.47,1+ratio*.29);this.dirty.add(geo);
   }
  }
  this.dirty.forEach(g=>{g.getAttribute('color').needsUpdate=true;g.getAttribute('position').needsUpdate=true});this.dirty.clear();f.dirty.clear();
 }
}
