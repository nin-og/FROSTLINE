import * as T from 'three';
import {type Driver, type Effect, type Match,clamp,powers} from './Match';
import {sleigh,Village,GiftChain,mountPresent} from './WinterModels';
import {SnowSurface,snowTexture,skies} from './SnowArt';
import {pitch} from './Winter';
import {clearWorld,debrisModels,disc,ring,texture,token,vehicle,scenery} from './Art';
import {detailMaterialMaps} from './PBR';

const glow=()=>texture(96,c=>{const g=c.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'#fff');g.addColorStop(.42,'#ffffff72');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,96,96)});
function racer(d:Driver,map:T.Texture,light:boolean,holiday:boolean){
 const group=new T.Group(),body=light?new T.Group():holiday?sleigh(d.car,d.color):vehicle(d.car,d.color);body.rotation.y=Math.PI;
 if(holiday&&!light)mountPresent(body);
 const stride=body.getObjectByName('stride');
 const shadow=disc(2.9,'#102245',map,.85);shadow.scale.set(.73,1.1,1);shadow.position.y=.08;group.add(shadow);
 const halo=disc(3.8,d.color,map,.78);halo.position.y=.12;group.add(halo,body);
 const shield=new T.Mesh(new T.SphereGeometry(2.4,16,12),new T.MeshBasicMaterial({color:'#48aaff',transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending}));
 shield.add(ring(2.42,.16,'#75dfff'));shield.position.y=.74;group.add(shield);
 const frozen=new T.Group();group.add(frozen);
 const ice=new T.MeshLambertMaterial({color:'#a4fffb',emissive:'#22bfff',emissiveIntensity:.55,flatShading:true});
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4,shard=new T.Mesh(new T.OctahedronGeometry(1),ice);shard.scale.set(.68,2+Math.cos(j*8),.68);shard.rotation.z=Math.sin(a)*.4;
  shard.position.set(Math.cos(a)*1.32,1,Math.sin(a)*1.32);frozen.add(shard);
 }

 const marker=new T.Group();group.add(marker);marker.visible=!d.id;
 const tip=new T.Mesh(new T.ConeGeometry(.61,1.05,3),new T.MeshBasicMaterial({color:'white'}));tip.rotation.x=Math.PI/2;tip.position.set(0,.55,2.97);marker.add(tip,ring(2.26,.07,'white'));marker.position.y=.35;
 return {group,body,shield,stride,frozen,halo,marker};
}
function trailMesh(color:string){
 const geo=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array(640*6),3),uv=new T.BufferAttribute(new Float32Array(640*4),2),indices:number[]=[];
 for(let i=0;i<639;i++){const a=i*2;indices.push(a,a+1,a+2,a+2,a+1,a+3)}
 geo.setIndex(indices);geo.setAttribute('position',verts);geo.setAttribute('uv',uv);geo.setDrawRange(0,0);
 const map=texture(128,c=>{const g=c.createLinearGradient(0,0,128,0);for(const x of [0,.31,.4,.46,.5,.54,.6,.69,1]){const a=Math.abs(x-.5);g.addColorStop(x,`rgba(255,255,255,${a>.4?0:a>.16?.18:a>.07?.76:1})`)}c.fillStyle=g;c.fillRect(0,0,128,128)});
 const mat=new T.MeshBasicMaterial({color,map,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.NormalBlending});
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;
 const update=(d:Driver,t:number)=>{
  let count=0;const tr=d.trail;
  for(let j=0;j<tr.length;j++){
   const a=tr[j]!,b=tr[j+1]??a,last=tr[j-1]??a;
   const ang=Math.atan2(b.z-last.z,b.x-last.x),width=1.98*clamp((d.trailLife-t+a.time)*1.8);
   if(!a.link&&count){const i=(count-1)*2;for(const side of [0,1]){verts.setXYZ(i+2+side,verts.getX(i+1),.14,verts.getZ(i+1));verts.setXYZ(i+4+side,a.x,.14,a.z);uv.setXY(i+2+side,0,0);uv.setXY(i+4+side,0,0)}count+=2}
   const x=Math.sin(ang)*width,z=-Math.cos(ang)*width;
   verts.setXYZ(count*2,a.x+x,.14,a.z+z);verts.setXYZ(count*2+1,a.x-x,.14,a.z-z);uv.setXY(count*2,0,0);uv.setXY(count*2+1,1,0);count++;
  }
  geo.setDrawRange(0,Math.max(0,count-1)*6);verts.needsUpdate=true;uv.needsUpdate=true;
 };return {mesh,update};
}
export class Arena {
 scene=new T.Scene();cam=new T.OrthographicCamera(-1,1,1,-1,.1,300);target=new T.Vector3();zoom=1;
 glow=glow();cars:ReturnType<typeof racer>[]=[];trails:ReturnType<typeof trailMesh>[]=[];
 patches:T.Group[]=[];icons=new Map<string,T.SpriteMaterial>();objects=new Map<object,T.Sprite>();
 zone=ring(1,.013,'#ff475b');
 snow=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xffffff,transparent:true,opacity:.81,size:.19,depthWrite:false}));
 flakes=new Float32Array(4200);shards=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial(),420);
 spray=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial({flatShading:true,transparent:true,opacity:.78}),320);
 skids=new T.InstancedMesh(new T.PlaneGeometry(.36,.95).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#1b3556',transparent:true,opacity:.34,depthWrite:false}),240);
 sparks:{x:number,z:number,vx:number,vz:number,vy:number,age:number,lifetime:number,color:T.Color}[]=[];
 puffs:{x:number,y:number,z:number,vx:number,vz:number,vy:number,age:number,lifetime:number,size:number,color:T.Color}[]=[];
 skidMarks:{x:number,z:number,angle:number,age:number,lifetime:number}[]=[];
 debrisTemplates:T.Group[]=[];
 debris:{mesh:T.Group,vx:number,vy:number,vz:number,rx:number,ry:number,rz:number,age:number,lifetime:number}[]=[];
 shockwaves:{mesh:ReturnType<typeof ring>,life:number,r:number}[]=[];dummy=new T.Object3D();shake=0;
 sun!:T.DirectionalLight;sunOffset=new T.Vector3();carLight!:T.PointLight;flashLight!:T.PointLight;
 terrain?:SnowSurface;village?:Village;gifts:GiftChain[]=[];
 poses:{x:number,z:number,angle:number}[]=[];
 constructor(public match:Match,private light=false){
  const day=match.cfg.day,p=skies[day]!,night=day===2;
  const s=this.scene;s.background=new T.Color(p.fog);s.fog=new T.FogExp2(p.fog,.002);
  const sun=this.sun=new T.DirectionalLight(night?'#afdaff':day?'#fffefa':'#ffe0ad',night?1.35:1.55);
  this.sunOffset.set(-24,day===1?72:29,-12);sun.position.copy(this.sunOffset);
  sun.castShadow=!light;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;
  const sc=sun.shadow.camera;sc.left=-46;sc.right=46;sc.top=46;sc.bottom=-46;sc.near=1;sc.far=160;
  const rim=new T.DirectionalLight(night?'#64b8ff':'#ffd49e',night?.55:.45);rim.position.set(24,18,22);
  this.carLight=new T.PointLight(match.me.color,0,16,1.6);this.carLight.position.y=1.6;
  this.flashLight=new T.PointLight('#ff8a3d',0,24,1.5);this.flashLight.position.y=1.8;
  s.add(sun,sun.target,rim,this.carLight,this.flashLight,new T.HemisphereLight(night?0x98bdff:0xecfaff,night?0x9163a3:0x827d91,night?.65:.85));
  if(match.original&&!light)s.add(scenery(match.r));
  else if(!light){
   this.terrain=new SnowSurface(match.field,snowTexture(match.field,match.landmarks));this.village=new Village(match,this.glow);
   s.add(this.terrain.group,this.village.root);
   if(match.holiday)for(const d of match.drivers){const chain=new GiftChain(d.color);this.gifts.push(chain);s.add(chain.mesh)}
  }
  this.zone.position.y=.26;s.add(this.zone);
  for(const d of match.drivers){this.poses.push({x:d.x,z:d.z,angle:d.angle});if(light)continue;const obj=racer(d,this.glow,light,match.holiday),trail=trailMesh(d.color);this.cars.push(obj);this.trails.push(trail);s.add(obj.group,trail.mesh)}
  if(!light){
   const st=detailMaterialMaps('stone');
   const driftMat=new T.MeshStandardMaterial({color:'#c5d4e2',normalMap:st.normalMap,roughnessMap:st.roughnessMap,roughness:.78,metalness:.05,flatShading:true,envMapIntensity:.8});
   const iceMat=new T.MeshPhysicalMaterial({color:'#4da6d1',transparent:true,opacity:.48,roughness:.08,metalness:.1,clearcoat:.9,clearcoatRoughness:.06,envMapIntensity:1.3});
   for(const p of match.patches){const group=new T.Group();group.position.set(p.x,.055,p.z);
    if(p.drift){
     group.add(disc(1.85,'#425061',this.glow,.65));
     const m1=new T.Mesh(new T.DodecahedronGeometry(1.02,0),driftMat);m1.scale.set(1.1,.52,.95);m1.castShadow=true;
     const m2=new T.Mesh(new T.DodecahedronGeometry(.62,0),driftMat);m2.position.set(.62,.08,-.34);m2.scale.y=.48;m2.castShadow=true;
     group.add(m1,m2);
    }else{
     const iceDisc=new T.Mesh(new T.CircleGeometry(1,36),iceMat);iceDisc.rotation.x=-Math.PI/2;
     group.add(iceDisc,ring(1,.025,'#72b7d9'));
    }
    group.visible=false;this.patches.push(group);s.add(group);
   }
  }
  if(!light)for(const k of powers)this.icons.set(k,new T.SpriteMaterial({map:token(k),depthWrite:false}));
  if(!light)this.icons.set('trap',new T.SpriteMaterial({map:token('Frost',true),depthWrite:false}));
  for(let i=0;i<this.flakes.length;i++)this.flakes[i]=(Math.random()-.5)*144;
  this.snow.geometry.setAttribute('position',new T.BufferAttribute(this.flakes,3));
  this.snow.frustumCulled=this.shards.frustumCulled=this.spray.frustumCulled=this.skids.frustumCulled=false;
  this.spray.count=this.skids.count=0;
  s.add(this.snow,this.shards,this.spray,this.skids);
  if(!light)debrisModels().then(list=>{if(!s.userData['gone'])this.debrisTemplates=list});
  this.target.set(0,0,match.me.z-4);
 }
 effect(e:Effect){
  const big=e.type==='out',impact=e.type==='impact';
  if(e.type==='score'||e.type==='caught'||e.type==='storm')return;
  const mesh=ring(1,.065,e.color);mesh.position.set(e.p.x,.4,e.p.z);this.scene.add(mesh);this.shockwaves.push({mesh,life:.52,r:big?7:3.6});
  for(let i=0;i<(big?44:14);i++){
   const a=Math.random()*6.28,v=Math.random()*(big?18:7);
   this.sparks.push({...e.p,vx:v*Math.cos(a),vz:v*Math.sin(a),vy:Math.random()*(big?16:7),age:0,lifetime:Math.random()*.35+(big?.52:.28),color:new T.Color(i%3===0?'white':big&&i%2?'#ff6821':e.color)});
  }
  if(!this.light&&(big||impact)){
   if(e.who===0)this.shake=Math.min(1.4,this.shake+(big?1.1:.52));
   else if(big&&this.inView(e.p))this.shake=Math.min(1.2,this.shake+.35);
   if(this.inView(e.p)){
    this.flashLight.position.set(e.p.x,1.8,e.p.z);
    this.flashLight.color.set(big?'#ff5924':e.color);
    this.flashLight.intensity=big?14:7;
   }
   // Radial snow burst on collision/elimination
   const burstCount=big?20:10;
   for(let i=0;i<burstCount;i++){
    const a=Math.random()*6.28,v=3+Math.random()*(big?14:8);
    this.puffs.push({x:e.p.x,y:.35,z:e.p.z,vx:v*Math.cos(a),vz:v*Math.sin(a),vy:4+Math.random()*(big?9:5),age:0,lifetime:.45+Math.random()*.35,size:big?.65:.45,color:new T.Color('#eef9ff')});
   }
   // 3D tumbling car debris from Kenney Car Kit
   if(this.debrisTemplates.length&&this.inView(e.p)){
    const pieces=big?8:e.info==='Vehicle'?4:2;
    for(let i=0;i<pieces;i++){
     const tpl=this.debrisTemplates[Math.floor(Math.random()*this.debrisTemplates.length)]!;
     const m=tpl.clone();m.position.set(e.p.x,.55,e.p.z);this.scene.add(m);
     const a=Math.random()*6.28,v=5+Math.random()*(big?15:9);
     this.debris.push({mesh:m,vx:v*Math.cos(a),vy:6+Math.random()*(big?11:6),vz:v*Math.sin(a),rx:(Math.random()-.5)*12,ry:(Math.random()-.5)*12,rz:(Math.random()-.5)*12,age:0,lifetime:1.1+Math.random()*.6});
    }
    while(this.debris.length>24){const old=this.debris.shift()!;old.mesh.removeFromParent()}
   }
  }
 }
 // Convert world X/Z to right/down in the driver's view. The radar and
 // vector projection use this exact same rotation as the 3D camera.
 heading=-Math.PI/2;
 get rotationDegrees(){return -90-this.heading*180/Math.PI}
 inView(p:{x:number,z:number}){
  const x=p.x-this.target.x,z=p.z-this.target.z;
  const c=Math.cos(this.heading),s=Math.sin(this.heading);
  return Math.abs(z*c-x*s)<this.cam.right+6 && Math.abs(x*c+z*s)<this.cam.top/Math.sin(pitch)+9;
 }
 private tokens(t:number){
  const active=new Set<object>();
  for(const p of [...this.match.traps,...this.match.items]){
   if(!this.inView(p))continue;
   active.add(p);let obj=this.objects.get(p);const trap='owner' in p;
   if(!obj){obj=new T.Sprite(this.icons.get(trap?'trap':p.kind)!);this.scene.add(obj);this.objects.set(p,obj)}
   obj.visible=trap||!this.match.traps.some(q=>(q.x-p.x)**2+(q.z-p.z)**2<3);
   obj.renderOrder=trap?3:2;
   obj.position.set(p.x,trap?.56:1.18+.25*Math.sin(t*3+p.x),p.z);obj.scale.setScalar(trap?3.1:4.75+.17*Math.sin(t*4+p.x));
  }
  for(const [p,obj] of this.objects)if(!active.has(p)){obj.removeFromParent();this.objects.delete(p)}
 }
 render(dt:number,t:number,aspect:number,alpha:number){
  const m=this.match;
  this.zone.visible=m.phase===3;this.zone.scale.setScalar(Math.max(.04,m.safe));
  for(const d of m.drivers){
   const pose=this.poses[d.id]!;
   pose.x=d.previous.x+(d.x-d.previous.x)*alpha;
   pose.z=d.previous.z+(d.z-d.previous.z)*alpha;
   pose.angle=d.previousAngle+(d.angle-d.previousAngle)*alpha;
   if(d.alive&&Math.abs(d.speed)>4&&dt&&Math.random()<dt*16&&this.inView(pose))this.sparks.push({x:pose.x-Math.cos(pose.angle)*2,z:pose.z-Math.sin(pose.angle)*2,vx:Math.random()*6-3,vz:Math.random()*6-3,vy:3,age:0,lifetime:.44,color:new T.Color(d.boost?'#ffdb8b':'#f4ffff')});
   if(this.light)continue;
   const c=this.cars[d.id]!;c.group.visible=d.alive&&this.inView(pose);c.group.position.set(pose.x,0,pose.z);c.group.rotation.y=Math.PI/2-pose.angle;
   c.body.userData['drive']?.(d.steer,d.spin,d.braking||!!d.blocked,d.speed<0,!!d.boost,clamp(Math.abs(d.speed)/14));
   if(c.stride)c.stride.rotation.x=Math.sin(t*18)*.12*clamp(Math.abs(d.speed)/5);
   // Rear-wheel snow spray plumes & drift skid marks when riding on snow
   if(d.alive&&dt&&Math.abs(d.speed)>2.5&&this.inView(pose)){
    const fx=Math.cos(pose.angle),fz=Math.sin(pose.angle),rx=-fz,rz=fx;
    const intensity=clamp(Math.abs(d.speed)/14)*(1+d.powder*.9+Math.abs(d.steer)*.8+(d.boost?.7:0));
    if(Math.random()<dt*22*intensity){
     for(const side of [-.78,.78]){
      const wx=pose.x-fx*1.55+rx*side,wz=pose.z-fz*1.55+rz*side;
      const spread=(Math.random()-.5)*3.4-d.steer*1.8;
      this.puffs.push({x:wx,y:.22,z:wz,vx:-fx*2.2+rx*spread,vz:-fz*2.2+rz*spread,vy:1.6+Math.random()*2.6+d.powder*1.8,age:0,lifetime:.34+Math.random()*.28,size:.28+d.powder*.24+(d.boost?.18:0),color:new T.Color(d.boost?'#ffe3a8':'#eef9ff')});
     }
    }
    if((d.braking||Math.abs(d.steer)>.32&&Math.abs(d.speed)>6)&&Math.random()<dt*24){
     for(const side of [-.75,.75]){
      this.skidMarks.push({x:pose.x-fx*1.35+rx*side,z:pose.z-fz*1.35+rz*side,angle:Math.PI/2-pose.angle,age:0,lifetime:3.2});
     }
    }
   }
   this.gifts[d.id]?.update(d,m.time);
   c.frozen.visible=!!d.frozen;c.shield.visible=!!d.shield;c.marker.scale.setScalar(1+Math.sin(t*6)*.04);
   c.halo.material.opacity=d.boost?1:.68;c.halo.scale.setScalar(d.boost?1.47:1);
   this.trails[d.id]!.update(d,m.time);

  }
  if(!this.light&&m.phase)m.patches.forEach((p,i)=>{const obj=this.patches[i]!,r=m.patchRadius(p);obj.visible=!!r&&this.inView(p);if(obj.visible)obj.scale.setScalar(r)});
  const f=this.flakes,weather=clamp(m.time/m.stepTime/3.5);
  const flakeCount=180+Math.floor((this.light?560:1050)*weather**2);
  for(let i=0;i<flakeCount*3;i+=3){f[i]=f[i]!+dt*(2+weather*18);if(f[i]!>72)f[i]=-72;f[i+1]=(f[i+1]!+85-dt*6)%17;f[i+2]=f[i+2]!+dt*(6+weather*6);if(f[i+2]!>72)f[i+2]=-72}
  this.snow.geometry.setDrawRange(0,flakeCount);this.snow.geometry.getAttribute('position').needsUpdate=true;
  if(this.scene.fog instanceof T.FogExp2)this.scene.fog.density=.001+.003*weather;
  this.sparks=this.sparks.filter(p=>(p.age+=dt)<p.lifetime).slice(-420);this.shards.count=this.sparks.length;
  if(!this.light)this.sparks.forEach((p,i)=>{const a=p.age,o=this.dummy;o.position.set(p.x+p.vx*a,.45+p.vy*a-8*a*a,p.z+p.vz*a);o.scale.setScalar(.34*(1-a/p.lifetime));o.rotation.set(0,a*9,i);o.updateMatrix();this.shards.setMatrixAt(i,o.matrix);this.shards.setColorAt(i,p.color)});
  this.shards.instanceMatrix.needsUpdate=true;if(this.shards.instanceColor)this.shards.instanceColor.needsUpdate=true;
  // Update snow-riding spray puffs
  this.puffs=this.puffs.filter(p=>(p.age+=dt)<p.lifetime).slice(-320);this.spray.count=this.puffs.length;
  if(!this.light)this.puffs.forEach((p,i)=>{const a=p.age,k=a/p.lifetime,o=this.dummy;o.position.set(p.x+p.vx*a,Math.max(.12,p.y+p.vy*a-5.5*a*a),p.z+p.vz*a);o.scale.setScalar(p.size*(.7+k*.9)*(1-k*.75));o.rotation.set(a*3,a*4,i);o.updateMatrix();this.spray.setMatrixAt(i,o.matrix);this.spray.setColorAt(i,p.color)});
  this.spray.instanceMatrix.needsUpdate=true;if(this.spray.instanceColor)this.spray.instanceColor.needsUpdate=true;
  // Update tire skid/drift marks
  this.skidMarks=this.skidMarks.filter(s=>(s.age+=dt)<s.lifetime).slice(-240);this.skids.count=this.skidMarks.length;
  if(!this.light)this.skidMarks.forEach((s,i)=>{const k=1-s.age/s.lifetime,o=this.dummy;o.position.set(s.x,.04,s.z);o.rotation.set(0,s.angle,0);o.scale.set(1,1,k);o.updateMatrix();this.skids.setMatrixAt(i,o.matrix)});
  this.skids.instanceMatrix.needsUpdate=true;
  // Update tumbling 3D car collision debris
  this.debris=this.debris.filter(d=>{
   d.age+=dt;if(d.age>=d.lifetime){d.mesh.removeFromParent();return false}
   d.vy-=22*dt;d.mesh.position.x+=d.vx*dt;d.mesh.position.y+=d.vy*dt;d.mesh.position.z+=d.vz*dt;
   if(d.mesh.position.y<.25){d.mesh.position.y=.25;d.vy=Math.abs(d.vy)*.42;d.vx*=.72;d.vz*=.72;d.rx*=.7;d.ry*=.7;d.rz*=.7}
   d.mesh.rotation.x+=d.rx*dt;d.mesh.rotation.y+=d.ry*dt;d.mesh.rotation.z+=d.rz*dt;
   const fade=d.age>d.lifetime*.7?1-(d.age-d.lifetime*.7)/(d.lifetime*.3):1;
   d.mesh.scale.setScalar(Math.max(.01,fade));return true;
  });
  this.shockwaves=this.shockwaves.filter(w=>{w.life-=dt;if(w.life>0){w.mesh.scale.setScalar((1-w.life/.53)*w.r);return true}w.mesh.removeFromParent();w.mesh.geometry.dispose();w.mesh.material.dispose();return false});
  const focus=this.poses[m.me.alive?0:m.drivers.find(d=>d.alive)?.id??0]!;
  this.zoom+=((m.me.alive?1:1.46)-this.zoom)*(1-Math.exp(-dt*3));
  const h=Math.min(85,Math.max(m.holiday?39:34,(m.holiday?36:32)/aspect))*this.zoom,w=h*aspect;
  this.cam.left=-w/2;this.cam.right=w/2;this.cam.top=h/2;this.cam.bottom=-h/2;this.cam.updateProjectionMatrix();
  // Rigid chase rig: no independent position lag or wall clamping. This
  // keeps the nose aimed straight up and leaves more ice visible ahead.
  if(m.me.alive)this.heading=focus.angle;
  const dx=Math.cos(this.heading),dz=Math.sin(this.heading),lead=h*.092;
  if(m.me.alive)this.target.set(focus.x+lead*dx,0,focus.z+lead*dz);
  else this.target.lerp(new T.Vector3(focus.x,0,focus.z),1-Math.exp(-dt*3));

  this.cam.position.set(this.target.x-62*dx,62*Math.tan(pitch),this.target.z-62*dz);
  this.cam.lookAt(this.target);
  this.sun.target.position.copy(this.target);this.sun.position.copy(this.target).add(this.sunOffset);
  if(!this.light){
   const mePose=this.poses[0]!;
   this.carLight.position.set(mePose.x,1.6,mePose.z);
   this.carLight.color.set(m.me.boost?'#ffbb44':m.me.color);
   this.carLight.intensity=m.me.alive?(m.me.boost?6.5:m.cfg.day===2?2.4:.8):0;
   if(this.flashLight.intensity>.05)this.flashLight.intensity*=Math.exp(-dt*10);else this.flashLight.intensity=0;
  }
  if(this.shake>.01){
   this.shake*=Math.exp(-dt*14);
   this.cam.position.x+=(Math.random()-.5)*this.shake;
   this.cam.position.z+=(Math.random()-.5)*this.shake;
  }else this.shake=0;
  this.snow.position.copy(this.target);
  this.terrain?.update();this.village?.update(p=>this.inView(p));
  if(!this.light)this.tokens(t);
 }
 dispose(){this.terrain?.reflector.dispose();clearWorld(this.scene);this.icons.forEach(m=>{m.map?.dispose();m.dispose()})}
}
