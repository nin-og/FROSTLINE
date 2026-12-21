import {layout,ORIGINAL_MAP,Snowfield,type Landmark} from './Winter';
import { steerBot } from './Pilot';
export const colors=['#00eeff','#ff335f','#b1ff26','#ff9c12','#cf57ff','#fff337','#458bff','#ff66be','#19ffa3','#f4fbff'];
export const cars=['Trailguard','Velocity','Summit','Apex GT','Enforcer','Titan'];
const carRam=[20,18,22,16,22,30];
export const baseTrail=6,maxTrail=12,maxHealth=200;
export const powers=['Frost','Boost','Shield','Extend'] as const;
export type Power=typeof powers[number];
export const labels={Boost:'Speed boost',Frost:'Frost Bites',Shield:'Energy shield',Extend:'Trail extender'};
export const tint={Boost:'#ffb931',Frost:'#61f5ff',Shield:'#ac89ff',Extend:'#80ff83'};
export const phases=['Light snow','Snowfall','Heavy snow','Blizzard'];
export const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n));
export type Point={x:number,z:number};
export const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export type Trail=Point & {time:number,link:boolean,gift:boolean};
export type Config={mode:number,count:number,radius:number,skill:number,car:number,color:number,map:number,day:number};
export type Input={turn:number,gas:number};
export type Effect={type:string,p:Point,color:string,who:number,info:string};
const names=['You','Viper','Drift','Echo','Onyx','Nova','Rift','Jinx','Koda','Flux'];
export class Driver {
  x:number; z:number; angle:number;speed=0; steer=0;alive=true;name:string;
  input:Input={turn:0,gas:0};think=0;trail:Trail[]=[];shield=0;powder=0;giftDistance=0;boost=0;frozen=0;charges=2;cool=0;bump=0;exposure=0;
  wake:Trail[]=[];
  previous:Point={x:0,z:0};
  previousAngle=0;
  trailLife=baseTrail;reverseHold=0;reverse=false;braking=false;blocked=0;recover=0;escapeTurn=1;
  spin=0;hp=maxHealth;lastDamage=0;damageTime=-1;
  contacts=new Set<Driver>();props=new Set<Point>();wall=false;
  // Only the connected run of segments already paid for by a shield is safe.
  protectedContact=new Set<Trail>();
  nextContact=new Set<Trail>();
  item:Power|null='Boost';kills=0;picks=0;trapped=0;survived=0;cause='';place=0;
  constructor(public id:number,public color:string,public car:number,r:number,a:number){
    this.name=names[id]!;this.x=Math.sin(a)*r*.72;this.z=Math.cos(a)*r*.72;this.angle=-Math.PI/2-a+(id? .68:0);
    this.previous={x:this.x,z:this.z};this.previousAngle=this.angle;
  }
}
export type Patch=Point & {radius:number,drift:boolean,melt:number};
// Use the axes of BOTH chassis, not center distance. Returns the shortest
// separating vector, pointing from the first vehicle to the second.
function bodyContact(a:Driver,b:Driver,margin=0){
  const dx=b.x-a.x,dz=b.z-a.z;
  if(dx*dx+dz*dz>20)return;
  const ax=Math.cos(a.angle),az=Math.sin(a.angle),bx=Math.cos(b.angle),bz=Math.sin(b.angle);
  let depth=Infinity,nx=0,nz=0;
  for(const [x,z] of [[ax,az],[-az,ax],[bx,bz],[-bz,bx]] as const){
    const center=dx*x+dz*z;
    const span=1.84*(Math.abs(ax*x+az*z)+Math.abs(bx*x+bz*z))+
      .98*(Math.abs(ax*z-az*x)+Math.abs(bx*z-bz*x));
    const overlap=span+margin-Math.abs(center);
    if(overlap<=0)return;
    if(overlap<depth){depth=overlap;const sign=center<0?-1:1;nx=x*sign;nz=z*sign}
  }
  return {nx,nz,depth};
}
// Segment vs. the car's oriented footprint, expanded by the bright trail core.
// The separating axes are the car's length, its width and the segment normal.
// Include the distance travelled since the last tick, even during a boost.
function touchesBody(a:Point,b:Point,d:Driver,c:number,s:number,travel:number){
  const ax=a.x-d.x,az=a.z-d.z,bx=b.x-d.x,bz=b.z-d.z;
  const front=1.84+.42,side=1.03+.42;
  const u=ax*c+az*s+travel*.5,v=az*c-ax*s;
  const x=bx*c+bz*s+travel*.5,y=bz*c-bx*s;
  const length=front+Math.abs(travel)*.5;
  if(Math.min(u,x)>length||Math.max(u,x)<-length||Math.min(v,y)>side||Math.max(v,y)<-side)return false;
  return Math.abs(u*y-v*x)<=length*Math.abs(y-v)+side*Math.abs(x-u);
}
export class Match {
  drivers:Driver[]=[];time=0;phase=0;safe:number;over=false;winner?:Driver;alive:number;
  items:(Point & {kind:Power})[]=[];traps:(Point & {owner:Driver})[]=[];patches:Patch[]=[];
  nextSpawn=2;stepTime=16;nextPower=0;deck:Power[]=[];
  get me(){return this.drivers[0]!}
  get r(){return this.cfg.radius}
  get original(){return this.cfg.map===ORIGINAL_MAP}
  get capacity(){return this.original?9:Math.round(this.r*this.r/460)}
  field:Snowfield;landmarks:Landmark[];
  get holiday(){return this.cfg.map===0}
  get closingTime(){return this.original?41:this.r/3.4}
  constructor(public cfg:Config,public emit:(e:Effect)=>void){
    this.safe=this.r;this.alive=cfg.count;this.stepTime=cfg.mode===1?27:21;
    const palette=colors.filter((_,i)=>i!==cfg.color);
    for(let i=0;i<this.alive;i++)this.drivers.push(new Driver(i,i?palette[i-1]!:colors[cfg.color]!,i?i%(this.holiday?3:cars.length):cfg.car,this.original?this.r:Math.min(86,this.r*.5),i*Math.PI*2/this.alive));
    if(cfg.mode===1)this.me.shield=1;
    this.field=new Snowfield(this.r,cfg.day,cfg.map);
    this.landmarks=this.original?[]:layout(this.cfg.map,this.r,this.drivers);
    const nearby=this.me.z;
    for(const [i,kind] of (['Frost','Shield','Boost'] as const).entries()){
      const x=(i-1)*8,z=nearby-13-Math.abs(i-1)*6;
      if(!this.landmarks.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+3))this.items.push({x,z,kind});
    }
    const firstExtension={x:0,z:nearby-21,kind:'Extend' as const};
    if(!this.landmarks.some(p=>dist(p,firstExtension)<p.r+3))this.items.push(firstExtension);
    for(let row=1;row*24<this.r-6;row++){
      const n=row*6;
      for(let i=0;i<n;i++){
        const a=i*2*Math.PI/n+row*.73,r=row*24+Math.sin(9*i+row)*4,drift=(i+row)%3===0;
        this.patches.push({x:Math.cos(a)*r,z:Math.sin(a)*r,radius:drift?4.6:6.4,drift,melt:0});
      }
    }
    for(let i=this.items.length;i<this.capacity;i++)this.spawn();
  }
  fx(type:string,d:Driver,info='',color=d.color,p:Point=d){this.emit({type,p:{x:p.x,z:p.z},color,who:d.id,info})}
  spawn(){
    if(this.safe<6)return;
    for(let i=0;i<24;i++){
      const a=Math.random()*6.283,r=Math.sqrt(Math.random())*(this.safe-3),p={x:r*Math.sin(a),z:r*Math.cos(a)};
      if(this.landmarks.some(v=>dist(v,p)<v.r+3)||this.items.some(v=>dist(v,p)<(this.original?8:14))||this.drivers.some(v=>v.alive&&dist(v,p)<5)||this.patches.some(v=>v.drift&&dist(p,v)<7))continue;
      if(!this.deck.length)this.deck=[...powers];
      this.items.push({...p,kind:this.deck.splice(Math.floor(Math.random()*this.deck.length),1)[0]!});break;
    }
  }
  ability(d:Driver,primary:boolean){
    if(!d.alive||this.over||d.frozen>0)return;
    if(primary){
      if(!d.charges||d.cool>0)return;
      d.charges--;d.cool=2;
      const t={owner:d,x:d.x-2*Math.cos(d.angle),z:d.z-2*Math.sin(d.angle)};
      this.traps.push(t);this.fx('ability',d,'Frost Bites',tint.Frost,t);return;
    }
    if(!d.item)return;
    const kind=d.item; d.item=null;
    d.boost=3.5;
    this.fx('ability',d,labels[kind],tint[kind]);
  }
  private collect(d:Driver){
    for(let i=this.items.length-1;i>=0;i--){const p=this.items[i]!;if(dist(d,p)>2.12)continue;
      if(p.kind==='Frost'){if(d.charges===3)continue;d.charges++}
      else if(p.kind==='Shield'){if(d.shield)continue;d.shield=1}
      else if(p.kind==='Extend'){
        if(d.trailLife>=maxTrail)continue;
        d.trailLife=Math.min(maxTrail,d.trailLife+2);
      }
      else {if(d.item)continue;d.item=p.kind}
      d.picks++;this.items.splice(i,1);this.fx('pickup',d,p.kind==='Extend'?'Trail +2s • '+d.trailLife+'s':labels[p.kind],tint[p.kind]);
    }
  }
  // Record all contacts against one snapshot. No driver can erase their
  // opponent's valid hit just by appearing first in the driver list.
  private losses=new Map<Driver,{reason:string,killer?:Driver}>();
  private kill(d:Driver,reason:string,killer?:Driver){
    if(d.alive&&!this.losses.has(d))this.losses.set(d,{reason,killer});
  }
  private damage(d:Driver,amount:number,source?:Driver){
    if(!d.alive||d.hp===0)return;
    d.hp=Math.max(0,d.hp-amount);
    d.lastDamage=this.time-d.damageTime<.08?d.lastDamage+amount:amount;
    d.damageTime=this.time;
    this.fx('impact',d,source?'Vehicle':'Obstacle','#ff795e');
    if(!d.hp)this.kill(d,source?source.name+' • Impact':'Obstacle',source);
  }
  private settleHits(){
    if(!this.losses.size)return;
    this.alive-=this.losses.size;
    for(const [d,{reason}] of this.losses){
      d.place=this.alive+1;d.cause=reason;d.alive=false;d.speed=0;
      d.trail.length=d.wake.length=0;d.protectedContact.clear();d.nextContact.clear();
    }
    for(const [d,{killer,reason}] of this.losses){
      if(killer){killer.kills++;this.fx('score',killer,d.name)}
      this.fx('out',d,reason);
    }
    this.losses.clear();
  }
  patchRadius(p:Patch){return p.melt>0?0:p.radius*clamp((this.time-this.stepTime*(p.drift?2:1))/6)}
  private drive(d:Driver,dt:number){
    d.survived=this.time;
    for(const k of ['boost','frozen','bump','cool'] as const)d[k]=Math.max(0,d[k]-dt);
    if(d.frozen>0){d.speed=0;d.reverseHold=0;d.braking=false;return}
    if(d.id){
      d.think-=dt;
      if(d.recover>0){
        d.recover=Math.max(0,d.recover-dt);
        d.input=d.recover>.64?{turn:d.escapeTurn,gas:-1}:{turn:-d.escapeTurn,gas:1};
        d.think=0;
      }else if(d.think<=0)steerBot(this,d);
    }
    let ice=false,deep=false;
    if(this.phase)for(const p of this.patches){const rad=this.patchRadius(p);if(!rad)continue;
      const distance=dist(d,p);

      if(distance<rad+(p.drift?2.6:0)){
        if(!p.drift)ice=true;
        else deep=true;
      }
    }
    const {turn,gas}=d.input;
    const weather=clamp((this.time/this.stepTime-1)/2);
    const grip=ice?.57:1-weather*.18;
    const back=gas<-.12,wasReverse=d.reverse;
    // A single pedal brakes to rest first. A deliberate hold then selects R.
    if(!back)d.reverseHold=0;
    else if(d.speed<=.01)d.reverseHold+=dt;
    d.reverse=back&&(d.reverseHold>=.16||d.speed<-.01);
    if(!d.id&&wasReverse!==d.reverse)this.fx('gear',d,d.reverse?'Reverse':'Drive');
    d.powder=this.original?0:this.field.resistance(d.x,d.z,d.angle+(d.speed<0?Math.PI:0));
    const road=(deep?.57:1-.18*weather)/(1+.37*d.powder);
    const limit=[14,15.4,13.5,16.2,14.9,13][d.car%6]!*(d.boost?1.85:1)*road;
    const target=d.reverse?-6.3*road*(.55-.45*gas):back?0:limit*(.69+.31*gas);
    d.braking=(back&&d.speed>0)||(!back&&d.speed<0);
    const braking=d.braking||Math.abs(d.speed)>Math.abs(target);
    const rate=braking?25*grip:d.reverse?9:d.boost?32:10.8;
    d.speed+=clamp(target-d.speed,-rate*dt,rate*dt);
    // Bicycle steering: no pivot at rest, opposite yaw when reversing.
    d.steer+=(turn-d.steer)*(1-Math.exp(-dt*(ice?5:12)));
    const ratio=clamp(Math.abs(d.speed)/9),lock=[.65,.6,.71,.63,.69,.57][d.car%6]!;
    const wheel=lock*d.steer*(1-.29*clamp((Math.abs(d.speed)-9)/10));
    const yaw=grip*d.speed*Math.tan(wheel)/2.13;
    d.angle+=clamp(yaw,-3.6,3.6)*dt;
    d.spin+=d.speed*dt/.31;
    d.x+=Math.cos(d.angle)*dt*d.speed;d.z+=Math.sin(d.angle)*dt*d.speed;
    d.blocked=Math.max(0,d.blocked-dt);
    // Resolve penetrations without snapping the heading. Glancing blows
    // keep their tangential motion and straight hits stop at the bumper.
    for(let pass=0;pass<2;pass++){
      const radius=Math.hypot(d.x,d.z);
      if(radius>this.r-1.86){
        if(!d.wall)this.damage(d,5);d.wall=true;
        this.contact(d,-d.x/radius,-d.z/radius,radius-this.r+1.86,dt,ratio);
      }else if(radius<this.r-2.01)d.wall=false;
      for(const p of this.landmarks)this.obstacle(d,p,p.r,dt,ratio);
      if(this.phase>=2)for(const p of this.patches)if(p.drift)this.obstacle(d,p,this.patchRadius(p),dt,ratio);
    }
  }
  private layTrail(d:Driver){
    if(!this.original)this.field.clear(d.id,d.x,d.z,d.angle,Math.abs(d.speed));
    const wake=d.wake,last=wake[wake.length-1]??d.trail[d.trail.length-1];
    const length=last?dist(last,d):0;
    if(!last||length>.43){
      d.giftDistance+=length;
      const gift=!last||d.giftDistance>=1.12;if(gift)d.giftDistance=0;
      wake.push({x:d.x,z:d.z,time:this.time,gift,link:!!last&&length<1.4});
    }
    // Never draw or test a newly laid line hidden inside its owner's body.
    // Sample the actual path, including curves and reverse, up to the bumper.
    while(wake.length){
      const p=wake[0]!;
      if(this.time-p.time>d.trailLife){wake.shift();continue}
      if(dist(p,d)<1.69)break;
      d.trail.push(wake.shift()!);
    }
  }
  private obstacle(d:Driver,p:Point,r:number,dt:number,ratio:number){
    const x=d.x-p.x,z=d.z-p.z;
    if(!r||Math.abs(x)>r+2||Math.abs(z)>r+2){if(d.props.size)d.props.delete(p);return}
    const distance=Math.hypot(x,z),nx=distance?x/distance:1,nz=distance?z/distance:0;
    const depth=r+1.01+.83*Math.abs(nx*Math.cos(d.angle)+nz*Math.sin(d.angle))-distance;
    if(depth>0){
      if(!d.props.has(p)){d.props.add(p);this.damage(d,5)}
      this.contact(d,nx,nz,depth,dt,ratio);
    }else if(depth<-.15)d.props.delete(p);
  }
  private contact(d:Driver,nx:number,nz:number,depth:number,dt:number,ratio:number){
    d.x+=nx*depth;d.z+=nz*depth;
    const sign=Math.sign(d.speed),fx=sign*Math.cos(d.angle),fz=sign*Math.sin(d.angle);
    const into=-(fx*nx+fz*nz);
    if(into<=0)return;
    const cross=fx*nz-fz*nx;

    d.bump=.28;
    if(into>.84){
      d.speed=0;d.blocked=.22;
      if(d.id&&!d.recover){d.recover=1.65;d.escapeTurn=cross>0?-1:1}
    }else{
      const tangent=Math.sqrt(1-into*into);
      d.speed*=Math.pow(tangent,dt*7);
      d.angle+=Math.sign(cross)*into*dt*(2.3+ratio);
    }
  }
  private hazards(d:Driver,dt:number){
    if(this.phase===3&&Math.hypot(d.x,d.z)>this.safe){
      if(!d.exposure)this.fx('danger',d,'Outside zone');d.exposure+=dt;
      if(d.exposure>2.5){this.kill(d,'Blizzard');return}
    }else d.exposure=Math.max(0,d.exposure-dt*2);
    if(!d.frozen){this.collect(d);
      const index=this.traps.findIndex(t=>t.owner!==d&&dist(t,d)<1.78);
      if(index>=0){const t=this.traps.splice(index,1)[0]!;d.frozen=3;d.speed=0;t.owner.trapped++;this.fx('freeze',d,t.owner.name,tint.Frost);this.fx('caught',t.owner,d.name,tint.Frost,d)}
    }
    this.checkTrails(d);
  }
  private checkTrails(d:Driver){
    const c=Math.cos(d.angle),s=Math.sin(d.angle);
    const travel=clamp((d.x-d.previous.x)*c+(d.z-d.previous.z)*s,-.5,.5);
    const paid=d.protectedContact,next=d.nextContact;
    next.clear();
    for(const b of this.drivers){
      if(b===d||!b.alive)continue;
      const trail=b.trail;
      for(let j=trail.length-1;j>0;j--){
        const v=trail[j]!,a=trail[j-1]!;
        if(!v.link||Math.abs(v.x-d.x)>4.7||Math.abs(v.z-d.z)>4.7)continue;
        if(!touchesBody(a,v,d,c,s,travel))continue;
        // A single crossing usually spans several adjacent samples. A new
        // line, a gap or leaving and returning counts as a separate hit.
        const end=j;
        let covered=paid.has(v);
        while(j>1&&trail[j-1]!.link&&touchesBody(trail[j-2]!,trail[j-1]!,d,c,s,travel)){
          j--;covered=covered||paid.has(trail[j]!);
        }
        if(!covered){
          if(!d.shield){this.kill(d,b.name+(this.holiday?' • Gifts':' • Trail'),b);return}
          d.shield=0;
          this.fx('block',d,b.id===0?'Your trail':'Shield hit',tint.Shield);
        }
        for(let k=j;k<=end;k++)next.add(trail[k]!);
      }
    }
    d.protectedContact=next;d.nextContact=paid;
  }
  tick(dt:number,input:Input){
    if(this.over)return;
    this.time+=dt;this.me.input=input;
    const phase=Math.min(3,Math.floor(this.time/this.stepTime));
    if(phase!==this.phase){this.phase=phase;this.fx('storm',this.me,phases[phase]!)}
    this.safe=this.r*clamp(1-(this.time-this.stepTime*3)/this.closingTime);
    for(const p of this.patches)p.melt=Math.max(0,p.melt-dt);
    if(this.time>this.nextSpawn){this.nextSpawn=this.time+.8;if(this.items.length<this.capacity)this.spawn()}
    for(const d of this.drivers){
      while(d.trail.length&&this.time-d.trail[0]!.time>d.trailLife)d.trail.shift();
      if(d.alive){d.previous.x=d.x;d.previous.z=d.z;d.previousAngle=d.angle;this.drive(d,dt)}
    }
    const bumps:{a:Driver,b:Driver,nx:number,nz:number,depth:number}[]=[];
    for(const d of this.drivers){if(!d.alive)continue;
      for(const b of this.drivers){if(!b.alive||b.id<=d.id)continue;
        const hit=bodyContact(d,b);
        if(!hit){
          // Release only after a small gap, not on solver jitter.
          if(d.contacts.has(b)&&!bodyContact(d,b,.15))d.contacts.delete(b);
          continue;
        }
        if(!d.contacts.has(b)){
          d.contacts.add(b);
          const ramA=this.holiday?20:carRam[d.car%6]!,ramB=this.holiday?20:carRam[b.car%6]!;
          this.damage(d,ramB,b);this.damage(b,ramA,d);
        }
        bumps.push({a:d,b,...hit});
      }
    }
    // Test real motion before any shove. A solver correction is not a drive
    // through an enemy trail. Collision HP and lethal trails are independent.
    for(const d of this.drivers)if(d.alive&&!this.losses.has(d))this.hazards(d,dt);
    this.settleHits();
    for(const {a,b,nx,nz,depth} of bumps){
      if(!a.alive||!b.alive)continue;
      const shift=depth+.002,share=a.frozen&&!b.frozen?0:b.frozen&&!a.frozen?1:.5;
      a.x-=nx*shift*share;a.z-=nz*shift*share;b.x+=nx*shift*(1-share);b.z+=nz*shift*(1-share);
      if(!a.bump&&!b.bump){
        a.bump=b.bump=.4;a.speed*=.76;b.speed*=.76;

      }
    }
    for(const d of this.drivers)if(d.alive&&!d.frozen)this.layTrail(d);
    if(this.alive<=1){this.over=true;this.winner=this.drivers.find(d=>d.alive);if(this.winner)this.winner.place=1}
  }
}
