import {dist,clamp,type Driver,type Match,type Point} from './Match';

// Compare reachable steering arcs, not straight rays. Sample only nearby hazards.
export function steerBot(m:Match,d:Driver){
  const skill=m.cfg.skill;
  d.think=.22-.052*skill+Math.random()*.06;
  const horizon=.77+.18*skill,range=23;
  let target:Point={x:0,z:0},best=1e3,nearest=Infinity;
  const danger:{p:Point,weight:number}[]=[];
  for(const other of m.drivers){
    if(d===other||!other.alive)continue;
    for(let i=1;i<other.trail.length;i+=2){const p=other.trail[i]!;
      if(Math.abs(p.x-d.x)>range||Math.abs(p.z-d.z)>range||m.time-p.time>other.trailLife-.3)continue;
      danger.push({p,weight:d.shield?12:95});
    }

    const gap=dist(d,other);nearest=Math.min(nearest,gap);
    if(other.frozen)danger.push({p:other,weight:120});
    else if(gap+6<best){
      best=gap+6;const lead=clamp(gap/14,.4,1.35)*other.speed;
      target={x:other.x+Math.cos(other.angle)*lead,z:other.z+Math.sin(other.angle)*lead};
    }
    if(gap<9&&d.charges&&!d.cool&&m.time>2&&Math.cos(Math.atan2(other.z-d.z,other.x-d.x)-d.angle)<-.15&&Math.random()<.36)m.ability(d,true);
  }
  const hunting=nearest>32&&Math.sin(m.time*.22+d.id*2)>-.52;
  for(const p of m.items){
    const value=dist(d,p)+(p.kind==='Shield'?(d.shield?40:-6):p.kind==='Extend'?(d.trailLife>=12?40:-3):p.kind==='Boost'&&d.item?30:1);
    if(value<best&&(!hunting||value<9)&&Math.hypot(p.x,p.z)<m.safe-2){target=p;best=value}
  }
  if(Math.hypot(d.x,d.z)>m.safe-19&&m.phase===3)target={x:0,z:0};
  for(const t of m.traps)if(t.owner!==d&&dist(t,d)<range)danger.push({p:t,weight:26});
  if(d.item&&nearest>10&&Math.random()<.035)m.ability(d,false);
  const scenery=m.landmarks.filter(p=>Math.abs(p.x-d.x)<29&&Math.abs(p.z-d.z)<29);
  let choice=0,high=-1e6;
  const nearby=m.phase?m.patches.filter(p=>Math.abs(d.x-p.x)<30&&Math.abs(d.z-p.z)<30):[];
  const mistake=Math.random()<[.175,.055,.014][skill]!;
  for(const turn of [0,-.31,.31,-.68,.68,-1,1]){
    let {x,z,angle}=d,score=-Math.abs(turn)*1.2+Math.random()*(mistake?25:.9);
    for(let i=1;i<=9;i++){
      angle+=turn*horizon/9*3.32*(1-.05*m.phase);
      const run=Math.max(7,d.speed)*horizon/9;x+=Math.cos(angle)*run;z+=Math.sin(angle)*run;
      const wt=(12-i)/10,edge=Math.hypot(x,z)-m.safe;
      score-=Math.max(0,edge+3)*wt*(m.phase===3?9:4);
      for(const {p,weight} of danger){const dx=x-p.x,dz=z-p.z;
        if(Math.abs(dx)>2.8||Math.abs(dz)>2.8)continue;
        const s=dx*dx+dz*dz;
        if(s<6.25)score-=wt*weight*(s<2.45?1:.033)*(mistake?.05:1);
      }
      for(const p of scenery)if((x-p.x)**2+(z-p.z)**2<(p.r+2)**2)score-=wt*33;
      if(m.phase)for(const p of nearby){const r=m.patchRadius(p);if(r&&(x-p.x)**2+(z-p.z)**2<(r+1)**2)score-=wt*(p.drift?18:1.3)}
    }
    score-=dist({x,z},target)*.88;
    if(score>high){choice=turn;high=score}
  }
  d.input={turn:choice,gas:high< -90?-.08:.22+skill*.28};
}
