import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {tint,type Power} from './Match';
import {applyPBRMaterial,PBR_PRESETS} from './PBR';
import {trackError} from './analytics/analytics';
export const symbols={Extend:'M3 6L9 12 3 18M11 6L17 12 11 18M19 4H23M21 2V6',Boost:'M14 2L4 14H11L9 22L20 9H13Z',Cutter:'M8 8L19 19M8 16L19 5M8 5A3 3 0 1 0 8 6ZM8 18A3 3 0 1 0 8 19Z',Heat:'M13 2Q15 8 9 12L7 8Q0 17 12 22Q24 18 17 8L16 12Z',Frost:'M12 2V22M3 7L21 17M3 17L21 7M9 4L12 7 15 4M9 20L12 17 15 20M4 10L7 9 6 5M18 19L17 15 20 14M4 14L7 15 6 19M18 5L17 9 20 10',Blast:'M12 1L15 8 22 6 18 12 22 18 15 16 12 23 9 16 2 18 6 12 2 6 9 8Z',Shield:'M12 2L20 5V12Q20 18 12 22Q4 18 4 12V5Z'};
export function texture(size:number,paint:(c:CanvasRenderingContext2D)=>void){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;paint(canvas.getContext('2d')!);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;
}
export function disc(r:number,color:string,map?:T.Texture,opacity=1){
 const o=new T.Mesh(new T.CircleGeometry(r,48),new T.MeshBasicMaterial({color,map:map??null,transparent:true,opacity,depthWrite:false}));o.rotation.x=-Math.PI/2;return o;
}
export function ring(r:number,width:number,color:string){
 const o=new T.Mesh(new T.RingGeometry(r-width,r,96),new T.MeshBasicMaterial({color}));o.rotation.x=-Math.PI/2;return o;
}
export function token(kind:Power,trap=false){return texture(128,c=>{
 c.translate(64,64);c.strokeStyle=trap?'#dfffff':tint[kind];c.fillStyle=trap?'#077cd8':'#05132c';c.shadowBlur=17;c.shadowColor=c.strokeStyle;c.lineWidth=5;
 c.beginPath();for(let i=0;i<=6;i++){const a=i*Math.PI/3;c.lineTo(46*Math.sin(a),46*Math.cos(a))}c.fill();c.stroke();
 c.scale(2.35,2.35);c.translate(-12,-12);c.lineJoin=c.lineCap='round';c.lineWidth=2.2;c.stroke(new Path2D(symbols[kind]));
})}
export function floorArt(){return texture(1536,c=>{
 c.translate(768,768);const g=c.createRadialGradient(-155,-245,0,0,0,768);g.addColorStop(0,'#265077');g.addColorStop(.82,'#0f284c');g.addColorStop(1,'#396994');c.fillStyle=g;c.fillRect(-768,-768,1536,1536);
 for(let i=0;i<3300;i++){
  const x=Math.random()*1536-768,y=Math.random()*1536-768;
  c.fillStyle=i%2?'#b5f8ff07':'#040b2208';c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.random()*122,y-15);c.lineTo(x-20,y+Math.random()*60);c.fill();
 }
 for(let i=-768;i<=768;i+=24){c.fillStyle='#8dcffb0d';c.fillRect(i,-768,1,1536);c.fillRect(-768,i,1536,1)}
 for(let i=-768;i<=768;i+=96){c.fillStyle='#94d5fc14';c.fillRect(i,-768,1,1536);c.fillRect(-768,i,1536,1);for(let j=-768;j<=768;j+=96){c.fillStyle='#a1eaff3a';c.fillRect(i-5,j,11,1);c.fillRect(i,j-5,1,11)}}
 for(let i=0;i<28;i++){c.rotate(Math.random()*2);c.strokeStyle='#95deff32';c.lineWidth=1.3;c.beginPath();c.moveTo(0,768);let x=0;for(let j=0;j<Math.random()*20+3;j++)c.lineTo(x+=Math.random()*66-34,735-j*28);c.stroke()}
 for(const r of [158,167,482,695,716,750]){c.strokeStyle='#9adfff43';c.lineWidth=r===695?6:2;c.setLineDash(r===695?[36,22]:[]);c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
 for(let track=0;track<8;track++){
  c.rotate(Math.PI/4);c.save();c.translate(0,-395);
  for(const radius of [90,104,122,138]){c.beginPath();c.lineWidth=radius===138?2:1;c.strokeStyle=radius===122?'#76eaff42':'#74d8ff2e';c.setLineDash(radius===104?[8,10]:[]);c.arc(0,0,radius,0,2*Math.PI);c.stroke()}
  c.fillStyle='#a9ebff48';c.font='italic 44px Russo One';c.textAlign='center';c.fillText('0'+(track+1),0,16);
  for(let j=0;j<8;j++){c.rotate(Math.PI/4);for(let k=0;k<3;k++){let y=94+6*k;c.fillStyle='#6eedff66';c.beginPath();c.moveTo(-7,y);c.lineTo(0,y+3);c.lineTo(7,y);c.lineTo(7,y+2);c.lineTo(0,y+5);c.lineTo(-7,y+2);c.fill()}}
  c.restore();
 }
 c.setLineDash([]);
 c.fillStyle='#94e1ff36';for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.fillRect(-6,0,12,138);for(const s of [-1,1]){c.save();c.translate(0,68);c.rotate(s*.85);c.fillRect(-6,0,12,58);c.restore()}}
 for(let i=0;i<120;i++){c.rotate(Math.PI/60);c.fillStyle=i%3?'#a7dfff69':'#45eeff';c.fillRect(-2,719,4,i%3?10:22)}
})}
export function scenery(r:number){
 const world=new T.Group();const batch=new Map<string,T.BufferGeometry[]>();
 function put(g:T.BufferGeometry,color:string,x:number,y:number,z:number,angle=0){
  if(!batch.has(color))batch.set(color,[]);batch.get(color)!.push(g.rotateY(angle).translate(x,y,z));
 }
 for(let i=0;i<360;i++){
  const a=Math.PI*i/180,s=Math.sin(a),c=Math.cos(a),len=r*.0176;
  put(new T.BoxGeometry(len,.9,1.35),'#203858',s*(r+.55),.41,c*(r+.55),a);
  put(new T.BoxGeometry(len*.94,.09,1.15),i%4===0?'#86ceee':'#325c85',s*(r+.52),.9,c*(r+.52),a);
  put(new T.BoxGeometry(len*.86,.14,.18),i%4===0?'!#ff613c':'!#4cefff',s*(r-.04),.95,c*(r-.04),a);
 }
 for(let i=0;i<310;i++){
  const a=i*2.4,s=r+3+Math.random()**1.8*29,x=s*Math.sin(a),z=s*Math.cos(a),h=2+Math.random()*5;
  if(i%3===0)put(new T.DodecahedronGeometry(h*.65),'#46678f',x,-1,z,a);
  else for(let j=0;j<3;j++){
   put(new T.ConeGeometry(h*(.31-.06*j),h*.53,6),'#0a2845',x,h*(j*.21+.14),z,a);
   put(new T.ConeGeometry(h*(.26-.05*j),h*.45,6),'#80bbdf',x,h*(j*.21+.23),z,a);
  }
 }
 for(const [color,list] of batch){const g=mergeGeometries(list);const mesh=new T.Mesh(g,color.startsWith('!')?new T.MeshBasicMaterial({color:color.slice(1)}):new T.MeshStandardMaterial({color,flatShading:true,roughness:.36,metalness:.1,envMapIntensity:1.2}));world.add(mesh);list.forEach(b=>b.dispose())}
 const snow=disc(r+90,'#25436a');snow.position.y=-.16;world.add(snow);
 const floor=new T.Mesh(new T.CircleGeometry(r+.05,64),new T.MeshStandardMaterial({map:floorArt(),roughness:.24,metalness:.12,envMapIntensity:1.35}));floor.rotation.x=-Math.PI/2;world.add(floor);return world;
}
const debrisPaths=[
 'assets/kenney-car-kit/Models/GLB format/debris-tire.glb',
 'assets/kenney-car-kit/Models/GLB format/debris-bumper.glb',
 'assets/kenney-car-kit/Models/GLB format/debris-door.glb',
 'assets/kenney-car-kit/Models/GLB format/debris-plate-a.glb',
 'assets/kenney-car-kit/Models/GLB format/debris-spoiler-a.glb',
 'assets/kenney-car-kit/Models/GLB format/debris-bolt.glb',
];
let debrisCache:Promise<T.Group[]>|undefined;
export function debrisModels(){
 if(!debrisCache){
  const loader=new GLTFLoader();
  debrisCache=Promise.all(debrisPaths.map(p=>loader.loadAsync(p).then(g=>{
   const root=new T.Group(),s=g.scene;
   const b=new T.Box3().setFromObject(s),c=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3());
   const scale=0.85/Math.max(sz.x,sz.y,sz.z,0.01);
   s.scale.setScalar(scale);s.position.copy(c).multiplyScalar(-scale);
   s.traverse(n=>{n.userData['library']=true;if(n instanceof T.Mesh)n.material=applyPBRMaterial(n.material,PBR_PRESETS.debris)});
   root.add(s);return root;
  }))).catch(e=>{debrisCache=undefined;trackError('debris_load',e);return[]});
 }
 return debrisCache;
}
const paths=[
 'assets/quaternius-zombie-apocalypse/Vehicles/glTF/Vehicle_Sports_Armored.gltf',
 'assets/quaternius-zombie-apocalypse/Vehicles/glTF/Vehicle_Sports.gltf',
 'assets/quaternius-zombie-apocalypse/Vehicles/glTF/Vehicle_Pickup.gltf',
 'assets/kenney-car-kit/Models/GLB format/race-future.glb',
 'assets/kenney-car-kit/Models/GLB format/police.glb',
 'assets/quaternius-zombie-apocalypse/Vehicles/glTF/Vehicle_Truck_Armored.gltf',
];
const cache=new Map<string,Promise<T.Group>>();
export function vehicle(index:number,color:string){
 const body=new T.Group(),chassis=new T.Group();body.add(chassis);
 // Preserve the detailed bodywork, wheels and glass in the source atlas.
 const wheels:T.Group[]=[],roll:T.Group[]=[];
 const tail=new T.MeshBasicMaterial({color:'#ff3048'});
 const lamps=new T.MeshBasicMaterial({color:'#efffff'});
 const trim=new T.MeshBasicMaterial({color});
 const standby=new T.Group();chassis.add(standby);
 const shell=new T.Mesh(new T.SphereGeometry(1,20,12),new T.MeshPhongMaterial({color,shininess:90}));
 shell.scale.set(.94,.45,1.83);shell.position.y=.45;standby.add(shell);
 const canopy=new T.Mesh(new T.SphereGeometry(1,20,12),new T.MeshPhongMaterial({color:'#092548',shininess:100}));
 canopy.scale.set(.74,.49,1.08);canopy.position.set(0,.65,.12);standby.add(canopy);
 for(const side of [-1,1]){
  for(const z of [-1.08,1.08]){const wheel=new T.Mesh(new T.CylinderGeometry(.34,.34,.28,16),new T.MeshPhongMaterial({color:'#121726'}));wheel.rotation.z=Math.PI/2;wheel.position.set(.72*side,.34,z);standby.add(wheel)}
  const strip=new T.Mesh(new T.CylinderGeometry(.045,.045,1.96,8),trim);strip.rotation.x=Math.PI/2;strip.position.set(side*.86,.23,0);chassis.add(strip);
  for(const dir of [-1,1]){const lamp=new T.Mesh(new T.SphereGeometry(1,10,6),dir===1?tail:lamps);lamp.scale.set(.23,.08,.08);lamp.position.set(side*.49,.59,dir*1.73);standby.add(lamp)}
 }
 // Rear boost exhaust glow
 const exhaustMat=new T.MeshBasicMaterial({color:'#ffaa33',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
 const exhaust=new T.Mesh(new T.ConeGeometry(.34,1.3,10),exhaustMat);
 exhaust.rotation.x=-Math.PI/2;exhaust.position.set(0,.34,2.35);chassis.add(exhaust);
 body.userData['drive']=(steer:number,spin:number,brake:boolean,reverse:boolean,boost=false,speedRatio=0)=>{
  tail.color.set(reverse?'#efffff':brake?'#ff1220':'#a1091a');
  chassis.rotation.z=steer*speedRatio*-.09;
  chassis.rotation.x=brake?.045:boost?-.045:0;
  exhaustMat.opacity=boost?.72:0;
  exhaust.scale.setScalar(boost?.85+Math.sin(spin*2)*.2:.5);
  for(const w of wheels)w.rotation.y=-steer*.53;
  for(const w of roll)w.rotation.x=spin;
 };
 const modelPath=paths[index%paths.length]!;
 if(!cache.has(modelPath))cache.set(modelPath,new GLTFLoader().loadAsync(modelPath).then(g=>g.scene));
 cache.get(modelPath)!.then(template=>{
  if(body.userData['gone'])return;
  const v=template.clone();const bounds=new T.Box3().setFromObject(v),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  const scale=3.8/size.z;
  const frame=new T.Group();frame.rotation.y=Math.PI;frame.scale.setScalar(scale);frame.add(v);v.position.set(-center.x,-bounds.min.y+.025,-center.z);
  const paint=new T.Color(color);
  v.traverse(o=>{
   if(!(o instanceof T.Mesh))return;
   o.castShadow=true;
   const mat=o.material as T.MeshStandardMaterial;
   o.userData['shared']=true;
   if(/brake/i.test(mat.name)){o.material=tail;return}
   if(/headlight/i.test(mat.name)){o.material=lamps;return}
   o.userData['library']=true;
   if(/wheel/i.test(o.name)){o.material=applyPBRMaterial(mat,PBR_PRESETS.debris);return}
   o.material=applyPBRMaterial(mat,PBR_PRESETS.vehicle,paint);o.userData['coat']=true;
  });
  // The pickup's wheel pivots are at the model origin, unlike the coupe.
  for(const name of ['FrontWheel_R','FrontWheel_L','BackWheels']){
    const part=v.getObjectByName(name);if(!part?.parent)continue;
    const parent=part.parent;v.updateMatrixWorld(true);
    const pivot=parent.worldToLocal(new T.Box3().setFromObject(part).getCenter(new T.Vector3()));
    const axle=new T.Group(),hub=new T.Group();parent.add(axle);axle.position.copy(pivot);axle.add(hub);part.position.sub(pivot);hub.add(part);
    if(name!=='BackWheels')wheels.push(axle);roll.push(hub);
  }
  chassis.add(frame);standby.visible=false;
 }).catch(e=>{cache.delete(modelPath);trackError('car_load',e)});
 return body;
}
export function clearWorld(root:T.Object3D){
 root.traverse(obj=>{obj.userData['gone']=true;
  if(obj instanceof T.Mesh||obj instanceof T.Points||obj instanceof T.Sprite){
   if(obj.userData['library']){if(obj.userData['coat'])obj.material.dispose();return}
   if(!obj.userData['shared']&&!(obj instanceof T.Sprite))obj.geometry.dispose();
   const m=obj.material;m.map?.dispose();m.dispose();if(obj instanceof T.InstancedMesh)obj.dispose();
  }
 });root.clear();
}
