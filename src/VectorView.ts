import * as T from 'three';
import {SVGObject, SVGRenderer} from 'three/addons/renderers/SVGRenderer.js';
import {symbols,floorArt} from './Art';
import {pitch,type Landmark} from './Winter';
import {snowTexture,skies} from './SnowArt';
import {giftIcon,holidayDriver,landmarkIcon} from './WinterIcons';
import {tint, type Driver} from './Match';
import type {Arena} from './Arena';
import {motorcar} from './Auto';

// Three's vector backend for browsers that don't expose accelerated graphics.
function node(tag:string,attrs:Record<string,string|number>,parent?:SVGElement){
 const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [key,val] of Object.entries(attrs))n.setAttribute(key,String(val));parent?.append(n);return n;
}
function sprite(markup:string){const g=node('g',{});g.innerHTML=markup;return new SVGObject(g)}
function driver(d:Driver,holiday:boolean){

 return sprite(`<g><circle r="2.8" fill="${d.color}" opacity=".22"/><circle r="2" fill="#012" opacity=".55"/>
 ${holiday?holidayDriver(d.color):motorcar(d)}${d.id?'':'<circle r="2.27" stroke="white" stroke-width=".11" fill="none"/><path d="M2.5 -.6L3.55 0 2.5 .6Z" fill="white"/>'}</g>
 <circle r="2.48" stroke="#82efff" stroke-width=".18" fill="#219bff" fill-opacity=".38"/>
 <path d="M-1.55 -1h.8M-1.55 1h.8M.68 -1h.9M.68 1h.9" stroke="#ff6300" stroke-width=".46"/>
 <path d="M-2 0L-2.2 -2 -1 -1.5 0 -2.5 1 -1.5 2 -2 1.8 0 2 2 1 1.6 0 2.5 -1 1.7 -2.2 2Z" fill="#5beaff" fill-opacity=".85" stroke="#eaffff" stroke-width=".18"/>`);
}
export class VectorView {
 readonly output=new SVGRenderer();private scene=new T.Scene();private ground=sprite('');private sky=sprite('');
 private zones:SVGElement[]=[];private tracks:SVGElement[]=[];private cars:SVGObject[]=[];private storm?:SVGElement;
 private props=new Map<Landmark,SVGObject>();private lines:SVGElement[]=[];private presents:SVGElement[]=[];private counts:number[]=[];
 private icons=new Map<object,SVGObject>();private effects=sprite('');private source?:Arena;private height=1;
 constructor(){this.scene.background=new T.Color('#102547');this.output.domElement.setAttribute('aria-hidden','true')}
 setSize(w:number,h:number){this.height=h;this.output.setSize(w,h)}
 clear(){this.output.clear()}
 private setup(arena:Arena){
  this.props.clear();this.lines=[];this.counts=[];this.presents=[];this.source=arena;this.scene.clear();this.zones=[];this.tracks=[];this.cars=[];this.icons.clear();this.ground=sprite('');this.sky=sprite('');this.effects=sprite('');
  this.scene.add(this.ground);const root=node('g',{},this.ground.node);const m=arena.match,r=m.r;
  const palette=skies[m.cfg.day]!;this.scene.background=new T.Color(palette.fog);
  const map=m.original?floorArt():snowTexture(m.field,m.landmarks);const url=(map.image as HTMLCanvasElement).toDataURL();map.dispose();
  node('circle',{r:r+14,fill:'#1c4265',stroke:'#17304b','stroke-width':10},root);
  for(let i=0;i<135;i++){
   const a=137.5*i,b=r+2+Math.random()*13;
   node('path',{transform:`rotate(${a}) translate(${b} 0) scale(${.5+Math.random()})`,d:'M0 -2L.5 -.7 1.6 -1 1 0 2 1 .4 .8 0 2 -1 .8 -2 1 -1 0 -1.6 -1 -.4 -.7Z',fill:i%2?'#5799c3':'#26577f',stroke:'#102743','stroke-width':.28},root);
  }
  const clip=node('clipPath',{id:'ice-rink'},root);node('circle',{r},clip);
  node('image',{x:-r,y:-r,width:r*2,height:r*2,href:url,'clip-path':'url(#ice-rink)'},root);
  for(const [width,color,dash] of [[1.4,'#374867','none'],[.95,'#fff','2 .12'],[.76,m.original?'#3cefff':m.holiday?'#e53342':'#905331','1.8 2.44']] as const)node('circle',{r,fill:'none',stroke:color,'stroke-width':width,'stroke-dasharray':dash},root);
  for(const p of m.patches)this.zones.push(node('circle',{cx:p.x,cy:p.z,r:0,fill:p.drift?'#e1f5ff':'#62ceff66',stroke:p.drift?'#8cc2e1':'#7cc8ff','stroke-width':.15},root));
  for(const d of m.drivers){this.counts.push(0);this.lines.push(node('g',{'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'},root));
   if(m.holiday){const def=node('defs',{},root);const gift=node('g',{id:'gift'+d.id},def);gift.innerHTML=giftIcon(d.color)}
  }
  this.storm=node('circle',{r,stroke:'#ff3c62','stroke-width':.47,fill:'none'},root);
  for(const d of m.drivers){const g=node('g',{'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'},root);
   const path=node('path',{id:`line${d.id}`,stroke:d.color,'stroke-width':2.65,'stroke-opacity':.13},g);this.tracks.push(path);
   for(const [width,alpha,color] of [[1.42,.3,d.color],[.82,1,d.color],[.23,.82,'white']] as const){const p=node('path',{stroke:color,'stroke-width':width,'stroke-opacity':alpha},g);this.tracks.push(p)}
   this.presents.push(node('g',{},root));
   const car=driver(d,m.holiday);this.scene.add(car);this.cars.push(car);
  }
  node('g',{},this.effects.node);node('path',{stroke:'white',opacity:.65,'stroke-linecap':'round','stroke-width':.15},this.sky.node);this.scene.add(this.effects,this.sky);
 }
 render(arena:Arena){
  if(arena!==this.source)this.setup(arena);
  const cam=arena.cam,scale=this.height/(cam.top-cam.bottom),m=arena.match;
  cam.updateMatrixWorld();const tilt=Math.sin(pitch);
  const plane=`scale(${scale} ${scale*tilt}) rotate(${arena.rotationDegrees})`;
  this.ground.node.firstElementChild!.setAttribute('transform',plane);
  this.storm!.setAttribute('r',m.phase===3?String(m.safe):'0');
  if(m.phase)m.patches.forEach((p,i)=>{const current=String(m.patchRadius(p)),zone=this.zones[i]!;if(zone.getAttribute('r')!==current)zone.setAttribute('r',current)});
  for(const d of m.drivers){
   const pose=arena.poses[d.id]!;
   const o=this.cars[d.id]!;o.visible=d.alive&&arena.inView(pose);o.position.set(pose.x,.28,pose.z);
   if(!m.holiday){
    const signal=d.speed<0?'white':d.braking||d.blocked?'#ff1111':'#be183b';
    if(o.node.getAttribute('data-signal')!==signal){o.node.setAttribute('data-signal',signal);o.node.querySelectorAll('[data-stop]').forEach(p=>p.setAttribute('fill',signal))}
   }
   const group=o.node.children;group[0]!.setAttribute('transform',`scale(${scale}) rotate(${pose.angle*180/Math.PI+arena.rotationDegrees})`);
   for(const i of [1,2,3]){group[i]!.setAttribute('transform',`scale(${scale}) rotate(${pose.angle*180/Math.PI+arena.rotationDegrees})`);group[i]!.setAttribute('visibility',[0,d.shield,0,d.frozen][i]?'visible':'hidden')}
   const tr=m.field.tracks[d.id]??[],line=this.lines[d.id]!;
   if(this.counts[d.id]!==tr.length){
    const start=Math.max(0,this.counts[d.id]!-1);this.counts[d.id]=tr.length;
    // Keep completed sections of compacted snow instead of rebuilding the route.
    const chunk=Math.floor(start/48);
    for(let k=chunk;k*48<tr.length;k++){
     const g=line.children[k]??node('g',{},line),seg=tr.slice(k*48,k*48+49);
     const path=(offset:number)=>seg.map((p,j)=>(j?'L':'M')+(p.x-Math.sin(p.angle)*offset).toFixed(2)+' '+(p.z+Math.cos(p.angle)*offset).toFixed(2)).join('');
     const color=skies[m.cfg.day]!.ice;
     g.innerHTML='<path d="'+path(0)+'" stroke="'+color+'" stroke-width="2.2" opacity=".49"/>'+[-1,1].map(s=>'<path d="'+path(s*.77)+'" stroke="'+color+'" stroke-width=".23"/><path d="'+path(s*1.14)+'" stroke="#ffffff" stroke-width=".2" opacity=".5"/>').join('');
    }
   }
   if(m.holiday){const gift=this.presents[d.id]!;let i=0;
    for(const p of d.trail){if(!p.gift||d.alive&&m.time-p.time<.14||!arena.inView(p))continue;
     const v=gift.children[i++]??node('use',{href:'#gift'+d.id},gift);v.setAttribute('transform',`translate(${p.x} ${p.z}) rotate(${p.time*100}) scale(${Math.min(1,(d.trailLife-m.time+p.time)*3)})`)}
    while(gift.children.length>i)gift.lastChild!.remove();
   }
   // Rebuild a line only when a sample is added or expires.
   const end=d.trail[d.trail.length-1],start=d.trail[0],key=(start?.time??-1)+':'+(end?.time??-1);
   const first=this.tracks[d.id*4]!;
   if(first.getAttribute('data-span')!==key){
    first.setAttribute('data-span',key);
    let path='';for(const p of d.trail)path+=`${!path||!p.link?'M':'L'}${p.x.toFixed(2)} ${p.z.toFixed(2)}`;
    for(let j=0;j<4;j++)this.tracks[d.id*4+j]!.setAttribute('d',path);
   }
  }
  m.field.dirty.clear();
  for(const p of m.landmarks){let prop=this.props.get(p);
   if(!arena.inView(p)){if(prop)prop.visible=false;continue}
   if(!prop){prop=sprite('<g>'+landmarkIcon(p.kind,m.cfg.day)+'</g>');this.props.set(p,prop);this.scene.add(prop);prop.position.set(p.x,0,p.z)}
   prop.visible=true;
   const dx=p.x-m.me.x,dz=p.z-m.me.z,ca=Math.cos(arena.heading),sa=Math.sin(arena.heading);
   const ahead=dx*ca+dz*sa;
   prop.node.setAttribute('opacity',m.me.alive&&ahead<0&&ahead>-(p.r*3.7+2)&&Math.abs(dx*sa-dz*ca)<p.r+1.5?'.38':'1');
   prop.node.firstElementChild!.setAttribute('transform','scale('+scale*p.r/(p.kind==='chalet'||p.kind==='house'?49:p.kind==='snowman'?24:p.kind==='cane'?24:30)+')');
  }
  const items=new Set([...m.items,...m.traps].filter(p=>arena.inView(p)));
  for(const [p,obj] of this.icons)if(!items.has(p as typeof m.items[number])){obj.removeFromParent();this.icons.delete(p)}
  for(const p of items){const trap='owner' in p,kind=trap?'Frost':p.kind;let obj=this.icons.get(p);
   if(!obj){obj=sprite(`<g fill="${trap?'#168ce8':'#05172a'}" stroke="${tint[kind]}" stroke-width=".16"><circle r="1.61" fill="${tint[kind]}" opacity=".28"/><path d="M0 -1.45 1.24 -.72 1.24 .72 0 1.45 -1.24 .72 -1.24 -.72Z"/><path transform="scale(.088) translate(-12 -12)" d="${symbols[kind]}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`);this.icons.set(p,obj);this.scene.add(obj)}
   const overlap=!trap&&m.traps.some(q=>(q.x-p.x)**2+(q.z-p.z)**2<7);
   obj.node.setAttribute('opacity',overlap?'.32':'1');
   obj.node.firstElementChild!.setAttribute('transform',`scale(${scale*(trap?.84:1.11+Math.sin(m.time*4+p.x)*.06)})`);obj.position.set(p.x,trap?.65:.3,p.z);
  }
  const fx=this.effects.node.firstElementChild!;fx.setAttribute('transform',plane);
  if(arena.shockwaves.length||arena.sparks.length||fx.childElementCount)fx.innerHTML=arena.shockwaves.map(w=>`<circle cx="${w.mesh.position.x}" cy="${w.mesh.position.z}" r="${w.mesh.scale.x}" fill="none" stroke="#${w.mesh.material.color.getHexString()}" stroke-width=".22"/>`).join('')+arena.sparks.map(p=>`<circle cx="${p.x+p.vx*p.age}" cy="${p.z+p.vz*p.age}" r="${.26*(1-p.age/p.lifetime)}" fill="#${p.color.getHexString()}"/>`).join('');
  let snow='';for(let i=0;i<arena.snow.geometry.drawRange.count*3;i+=3)snow+=`M${arena.flakes[i]!.toFixed(1)} ${arena.flakes[i+2]!.toFixed(1)}l${.08*m.phase} .18`;
  this.sky.position.copy(arena.target);this.sky.node.firstElementChild!.setAttribute('transform',plane);this.sky.node.firstElementChild!.setAttribute('d',snow);this.output.render(this.scene,cam);
 }
 reset(){
  this.clear();this.source=undefined;this.scene.clear();this.props.clear();this.icons.clear();
  this.zones=[];this.tracks=[];this.cars=[];this.lines=[];this.presents=[];this.counts=[];
  this.storm=undefined;this.ground=sprite('');this.sky=sprite('');this.effects=sprite('');
 }
 dispose(){this.reset();this.output.domElement.remove()}
}
