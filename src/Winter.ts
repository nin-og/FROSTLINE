import type {Point} from './Match';
export const times=['Day','Noon','Night'];
export const maps=['Christmas','Snowy Mountain Village','Alpine Peak'];
export const ORIGINAL_MAP=99;
export const sleighs=['Comet','Dasher','Dancer'];
export const pitch=53*Math.PI/180;
export type Landmark=Point & {kind:'tree'|'chalet'|'snowman'|'pine'|'house'|'cane'|'mountain'|'hill'|'plateau',r:number,yaw:number,variant?:number};
export function random(seed:number){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
export function layout(map:number,r:number,drivers:Point[]){
 const features:Landmark[]=[];
 const roll=random(map===2?919:map===1?761:453);
 function place(x:number,z:number,kind:Landmark['kind'],radius:number,yaw=0,variant?:number){
  if(Math.hypot(x,z)>r-radius-4||drivers.some(d=>Math.hypot(x-d.x,z-d.z)<radius+8))return;
  if(features.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+radius+1.5))return;
  features.push({kind,x,z,r:radius,yaw,variant});
 }
 if(map===1){
  // Chalet blocks with open north/south streets and east/west crossings.
  for(let i=-Math.ceil(r/32);i<r/32;i++)for(let j=-Math.ceil(r/32);j<r/32;j++){
   const x=32*i+16,z=32*j+16,a=roll()>.5?Math.PI:0;
   place(x,z,roll()>.2?'chalet':'pine',3.6,a);
   place(x-6,z-4,'pine',1.66,a);place(x+6,z+3,'pine',2.1,a);
   if(roll()<.3)place(x-5,z+5,'snowman',1);
  }
 }else if(map===2){
  // Alpine Peak: outer ridge peaks, mid-basin plateaus & hills forming winding mountain passes.
  const rimCount=Math.max(12,Math.round(r/12));
  for(let i=0;i<rimCount;i++){
   const a=2*Math.PI*i/rimCount+(roll()-.5)*.14,dist=r-10-roll()*8;
   place(Math.cos(a)*dist,Math.sin(a)*dist,'mountain',6.4+roll()*2.2,roll()*6.28,Math.floor(roll()*10));
  }
  for(let ring=1;ring*34<r-22;ring++){
   const n=ring*5;
   for(let i=0;i<n;i++){
    const a=2*Math.PI*(i+.5)/n+ring*.48+(roll()-.5)*.18,dist=ring*34+(roll()-.5)*8;
    const x=Math.cos(a)*dist,z=Math.sin(a)*dist;
    const kind=roll()<.45?'plateau':roll()<.78?'hill':'mountain';
    const rad=kind==='mountain'?5.2+roll()*1.6:kind==='plateau'?4.4+roll()*1.4:3.2+roll()*1.1;
    const vCount=kind==='mountain'?10:5;
    place(x,z,kind,rad,roll()*6.28,Math.floor(roll()*vCount));
    if(roll()>.35)place(x+(roll()-.5)*11,z+(roll()-.5)*11,'pine',1.4+roll()*.9,roll()*6.28);
   }
  }
 }else{
  // Evergreen islands, staggered to leave alternating bends between them.
  for(let row=1;row*25<r;row++)for(let i=0;i<row*6;i++){
   const a=2*Math.PI*(i+.5)/(row*6)+row*.37,x=Math.cos(a)*row*25,z=Math.sin(a)*row*25;
   if(Math.abs(x)<6&&Math.abs(z-drivers[0]!.z)<24)continue;
   const kind=roll()<.2?'house':'tree';place(x,z,kind,kind==='tree'?2.35:3.1,a);
   place(x+4.6,z+2,roll()>.5?'snowman':'cane',1,a);
   if(roll()>.48)place(x-4,z-3,'pine',1.55,a);
  }
  const start=drivers[0]!.z;
  for(const s of [-1,1]){
   place(s*15,start-8,'tree',2.6);place(s*12,start+6,'snowman',1.15);place(s*8,start-7,'cane',1);
  }
 }
 return features;
}

// Snow mass on a half-unit lattice. A moving footprint compresses the base
// and ploughs loose powder sideways. Sample before compaction so drag depends
// on the undisturbed depth, not the newly cleared track.
export class Snowfield {
 size:number;depth:Float32Array;initial:Float32Array;dirty=new Set<number>();
 tracks:{x:number,z:number,angle:number}[][]=[];
 get village(){return this.map===1}
 get alpine(){return this.map===2}
 constructor(public radius:number,public time:number,public map:number){
  this.size=radius*4+1;const n=this.size;
  const roll=random(36);this.depth=new Float32Array(n*n);
  const base=[.82,.24,1][time]!;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i*.5-radius,z=j*.5-radius;
   const road=this.village&&Math.min(Math.abs(x-Math.round(x/32)*32),Math.abs(z-Math.round(z/32)*32))<5;
   const pass=this.alpine&&Math.abs(Math.hypot(x,z)%42-21)<4.5;
   const variation=.9+.07*Math.sin(x*.18+Math.cos(z*.34))+.08*Math.cos(z*.25+x*.22)+roll()*.07;
   this.depth[j*n+i]=base*variation*(road?.63:pass?.48:this.alpine?1.15:1);
  }
  this.initial=this.depth.slice();
 }
 private index(x:number,z:number){const c=(v:number)=>Math.min(this.size-1,Math.max(0,Math.round((v+this.radius)*2)));return c(x)+c(z)*this.size}
 resistance(x:number,z:number,angle:number){
  const c=Math.cos(angle),s=Math.sin(angle),noseX=x+1.42*c,noseZ=z+1.42*s;
  return (this.depth[this.index(noseX+s*.6,noseZ-c*.6)]!+this.depth[this.index(noseX-s*.6,noseZ+c*.6)]!)*.5;
 }
 clear(id:number,x:number,z:number,angle:number,speed:number){
  const line=this.tracks[id]??(this.tracks[id]=[]),last=line[line.length-1];
  if(speed<.15||last&&(last.x-x)**2+(last.z-z)**2<.1)return;
  line.push({x,z,angle});
  const c=Math.cos(angle),s=Math.sin(angle),idx=this.index(x,z);
  let left=0,right=0;
  for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
   const k=idx+j*this.size+i;if(k<0||k>=this.depth.length)continue;
   const dx=(k%this.size)*.5-this.radius-x,dz=Math.floor(k/this.size)*.5-this.radius-z;
   const across=dz*c-dx*s,along=dx*c+dz*s;
   if(Math.abs(along)>.51||Math.abs(across)>1.08)continue;
   const press=(.47+.39*Math.exp(-((Math.abs(across)-.73)**2)/.026))*Math.min(1,.8+speed*.025);
   const moved=this.depth[k]!*press;
   this.depth[k]=this.depth[k]!-moved;this.dirty.add(k);
   if(across<0)left+=moved;else right+=moved;
  }
  for(const side of [-1,1]){
   const k=this.index(x-1.37*s*side,z+1.37*c*side);
   this.depth[k]=Math.min(1.5,this.depth[k]!+(side<0?left:right)*.19);this.dirty.add(k);
  }
 }
}
