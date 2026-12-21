import {Vector3} from 'three';
import type {Arena} from './Arena';
import {clamp,maxHealth} from './Match';

// React owns the overlay. Project the interpolated poses after the camera
// updates, not on the slower speedometer refresh or a separate timer.
export class RivalHealth {
 private nodes=new Map<number,HTMLDivElement>();
 private point=new Vector3();
 private placed:{x:number,y:number}[]=[];
 private width=0;
 private height=0;
 resize(width:number,height:number){this.width=width;this.height=height}
 bind(id:number,node:HTMLDivElement|null){
  if(node)this.nodes.set(id,node);else this.nodes.delete(id);
 }
 update(arena:Arena){
  const {cam,match,poses}=arena,w=this.width,h=this.height;
  if(!w||!h||!this.nodes.size)return;
  const scale=h/(cam.top-cam.bottom);
  const width=clamp(scale*3.3,32,50);
  const focus=match.me.alive?0:match.drivers.find(d=>d.alive)?.id??0;
  const center=poses[focus]!;
  this.placed.length=0;
  for(const [id,node] of this.nodes){
   const d=match.drivers[id],pose=poses[id];
   const age=d?match.time-d.damageTime:Infinity;
   if(!d?.alive||!pose||d.damageTime<0||age>=3||age<0||match.over||
      (pose.x-center.x)**2+(pose.z-center.z)**2>32**2){node.hidden=true;continue}
   const p=this.point.set(pose.x,.28,pose.z).project(cam);
   const x=(p.x+1)*.5*w;
   let y=(1-p.y)*.5*h-Math.ceil(scale*(d.frozen?3.1:2.55))-10;
   if(x<width/2+2||x>w-width/2-2||p.y< -1||y<3){node.hidden=true;continue}
   // During a pileup, stagger the bars instead of painting one over another.
   while(this.placed.some(other=>Math.abs(x-other.x)<width+3&&Math.abs(y-other.y)<9))y-=10;
   if(y<3){node.hidden=true;continue}
   this.placed.push({x,y});
   node.hidden=false;
   node.style.width=width+'px';
   node.style.transform=`translate3d(${Math.round(x-width/2)}px,${Math.round(y)}px,0)`;
   node.style.opacity=String(clamp((3-age)/.4));
   if(node.dataset['hp']!==String(d.hp)){
    node.dataset['hp']=String(d.hp);
    node.style.setProperty('--remaining',String(d.hp/maxHealth));
    node.style.setProperty('--fill',d.hp<=50?'#ff5454':d.hp<=100?'#ffbe39':'#54ffaf');
   }
  }
 }
}
