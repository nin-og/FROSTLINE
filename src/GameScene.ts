import * as T from 'three';
import RundotGameAPI from '@series-inc/rundot-game-sdk/api';
import {GameEventEmitter,type GameState} from './GameEvents';
import {trackEvent as log,trackScreenView,trackFunnelStepOnce,installErrorCapture,trackError} from './analytics/analytics';
import {Match,colors,type Config,type Effect,clamp} from './Match';
import {ORIGINAL_MAP} from './Winter';
import {Arena} from './Arena';
import {VectorView} from './VectorView';
import {clearWorld,ring,vehicle,disc} from './Art';
import {createEnvironmentMap} from './PBR';
import {Sound} from './Sound';
import {RivalHealth} from './RivalHealth';
import {sleigh,mountPresent} from './WinterModels';

log('load_started');installErrorCapture();
let current:GameScene|undefined,begin=Date.now(),boot=false,first=true;
function end(trigger:string){log('session_end',{screen:current?.state??'home',trigger,duration_seconds:Math.round((Date.now()-begin)/1000)})}
RundotGameAPI.lifecycles.onPause(()=>{RundotGameAPI.analytics.recordCustomEvent('game_paused');current?.blur();end('pause')});
RundotGameAPI.lifecycles.onResume(()=>{RundotGameAPI.analytics.recordCustomEvent('game_resumed');begin=Date.now();log('session_start')});
RundotGameAPI.lifecycles.onSleep(()=>{RundotGameAPI.analytics.recordCustomEvent('game_sleep');end('sleep')});
RundotGameAPI.lifecycles.onQuit(()=>{RundotGameAPI.analytics.recordCustomEvent('game_quit');end('quit')});
RundotGameAPI.lifecycles.onBackButton(()=>current?.back());
function step(i:number,label:string){void trackFunnelStepOnce(i,label,'ftue',label,1)}
export const modes=['Classic survival','Practice','Custom match'];
export const skills=['Easy','Normal','Expert'];
export type Pad='left'|'right'|'gas'|'reverse';
export class GameScene {
 events=new GameEventEmitter();state:GameState='home';sound=new Sound();
 readonly rivalHealth=new RivalHealth();
 cfg:Config={mode:0,count:7,radius:195,skill:1,car:0,color:0,map:0,day:2};
 renderer?:T.WebGLRenderer;envTarget?:T.WebGLRenderTarget;vector?:VectorView;arena?:Arena;observer:ResizeObserver;
 stage=new T.Scene();cam=new T.PerspectiveCamera(32,1,.1,80);model?:T.Group;aspect=1;
 keys=new Set<string>();joy?:{turn:number,gas:number};board=false;
 private held=new Map<number,Pad>();private tapTurn=0;private tapUntil=0;
 private clearInput(){
  this.keys.clear();this.held.clear();this.tapTurn=this.tapUntil=0;this.joy=undefined;
 }
 press(pointer:number,pad:Pad){
  if((this.state!=='playing'&&this.state!=='countdown')||this.match.over||!this.match.me.alive)return;
  this.held.set(pointer,pad);
  if(pad==='left'||pad==='right'){
   this.tapTurn=pad==='left'?-1:1;
   this.tapUntil=this.clock+.095;
  }
  log('control_pressed',{key:pad,input:'pad'});
 }
 lift(pointer:number,cancel=false){
  const pad=this.held.get(pointer);if(!pad)return;
  this.held.delete(pointer);
  if(cancel&&(pad==='left'||pad==='right'))this.tapUntil=0;
  log('control_released',{key:pad,input:'pad',cancel});
 }
 private controls(){
  let turn=0,gas=0;
  for(const pad of this.held.values()){
   if(pad==='left'||pad==='right')turn=pad==='left'?-1:1;
   else gas=pad==='gas'?1:-1;
  }
  const on=(a:string,b:string)=>+(this.keys.has(a)||this.keys.has(b));
  return {
   turn:turn||on('d','arrowright')-on('a','arrowleft')||this.joy?.turn||(this.clock<this.tapUntil?this.tapTurn:0),
   gas:gas||on('w','arrowup')-on('s','arrowdown')||this.joy?.gas||0,
  };
 }
 stamp=0;frame=0;last=0;clock=0;hud=0;remain=0;finish=0;acc=0;fast=false;
 message='';messageEnd=0;feed='';feedEnd=0;feedItems:{id:number,text:string,color:string,until:number}[]=[];private feedSeq=0;matches=0;wins=0;touch=false;mobile=false;ratio=1;test=0;frames=0;
 pushFeed(text:string,color:string,duration=2.5){this.feedItems=[...this.feedItems.filter(f=>f.until>this.clock).slice(-2),{id:++this.feedSeq,text,color,until:this.clock+duration}]}
 get match(){return this.arena!.match}
 constructor(private root:HTMLDivElement){
  current=this;
  try{this.mobile=RundotGameAPI.system.isMobile()}catch{this.mobile=false}
  this.touch=this.mobile||matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0||root.clientWidth<=600;
  this.ratio=Math.min(devicePixelRatio,this.touch?1.4:1.75);
  const canvas=document.createElement('canvas');const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});
  if(context){this.renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=.96;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.envTarget=createEnvironmentMap(this.renderer,this.cfg.day);this.stage.environment=this.envTarget.texture;root.appendChild(canvas)}
  else {this.vector=new VectorView();root.appendChild(this.vector.output.domElement)}this.resize();this.observer=new ResizeObserver(this.resize);this.observer.observe(root);
  window.addEventListener('keydown',this.down);window.addEventListener('keyup',this.up);window.addEventListener('blur',this.blur);
  this.frame=requestAnimationFrame(this.update);void this.load();
 }
 async load(){try{const data=JSON.parse(await RundotGameAPI.appStorage.getItem('frostline_stats')||'{}');this.matches=Number(data.matches)||0;this.wins=Number(data.wins)||0}catch(e){trackError('stats_load',e)}}
 resize=()=>{const w=this.root.clientWidth,h=this.root.clientHeight;if(!w||!h)return;this.rivalHealth.resize(w,h);this.aspect=w/h;this.cam.aspect=this.aspect;this.cam.updateProjectionMatrix();this.renderer?.setSize(w*this.ratio,h*this.ratio,false);this.vector?.setSize(w,h)};
 refresh(){this.events.emit('refresh',++this.stamp)}
 action(name:string,value=''){
  if(first){first=false;log('first_tap')}
  log('ui_action',{action:name,value,screen:this.state});this.sound.unlock();this.sound.play('tap');
 }
 screen(s:GameState){
  this.state=s;trackScreenView(s);this.clearInput();this.board=false;this.sound.motor(0);
  if(s==='garage'){step(2,'garage_opened');this.preview()}
  else if(this.model){clearWorld(this.stage);this.model=undefined;this.renderer?.clear();this.vector?.clear()}
  if(s==='modes')step(3,'mode_select');
  if(s==='home'){if(this.cfg.map===ORIGINAL_MAP)this.cfg.map=this.lastMap;this.arena?.dispose();this.arena=undefined;this.renderer?.clear();this.vector?.reset()}
  this.refresh();
 }
 preview(){
  if(!this.renderer)return;
  clearWorld(this.stage);const c=colors[this.cfg.color]!;
  this.model=this.cfg.map===0?sleigh(this.cfg.car,c):vehicle(this.cfg.car,c);if(!this.cfg.map)mountPresent(this.model);const light=new T.DirectionalLight('white',2.5);light.position.set(3,7,-3);this.stage.add(light,light.target,new T.HemisphereLight(0xdcefff,0x605390,2),this.model,disc(2.57,'#071932'),ring(2.54,.04,c));
  this.cam.position.set(0,4.5,8);this.cam.lookAt(0,.38,0);
 }
 back(){this.action('back');switch(this.state){case 'garage':if(this.cfg.map===ORIGINAL_MAP)this.cfg.map=this.lastMap;this.screen('maps');break;case 'modes':this.screen('garage');break;case 'playing':case 'countdown':this.screen('paused');break;case 'paused':this.screen(this.remain>0?'countdown':'playing');break;default:this.screen('home')}}
 choose(key:keyof Config,n:number){this.action(key,String(n));this.cfg[key]=n;if(this.state==='garage')this.preview();this.refresh()}
 lastMap=0;
 originalPractice(quick=false){
  this.action(quick?'play_now':'original_practice');
  this.lastMap=this.cfg.map;this.cfg.map=ORIGINAL_MAP;
  if(quick)this.start();else this.screen('garage');
 }
 start(){
  this.arena?.dispose();this.vector?.reset();const c={...this.cfg};if(c.mode<2){c.radius=195;c.skill=c.mode===0?1:0;c.count=c.mode===0?7:4}
  if(c.map===ORIGINAL_MAP){c.radius=39;c.count=4;c.mode=1;c.skill=0;c.day=2}
  if(c.map===0)c.car%=3;
  if(this.renderer){this.envTarget?.dispose();this.envTarget=createEnvironmentMap(this.renderer,c.day);this.stage.environment=this.envTarget.texture}
  this.arena=new Arena(new Match(c,this.effect),!!this.vector);if(this.envTarget)this.arena.scene.environment=this.envTarget.texture;this.remain=3;this.finish=0;this.acc=0;this.fast=false;this.message=this.feed='';this.feedItems=[];this.test=this.frames=0;
  this.screen('countdown');step(4,'match_entered');this.sound.play('count');log('match_countdown',{...c});
 }
 effect=(e:Effect)=>{
  const m=this.match;log('race_'+e.type,{driver:e.who,detail:e.info,seconds:Math.round(m.time)});
  if(e.type==='score')log('score_change',{driver:e.who,value:m.drivers[e.who]!.kills});
  if(this.fast||e.type==='gear')return;
  this.arena!.effect(e);
  if(e.type==='block'&&e.info==='Your trail'){
   this.pushFeed(m.drivers[e.who]!.name+' blocked trail • Shield spent','#ac89ff',2.4);
   this.sound.play('block',.38);
  }else if(e.type==='impact'){
   log('health_changed',{driver:e.who,hp:m.drivers[e.who]!.hp,amount:e.info==='Vehicle'?20:5,source:e.info});
   if(!e.who)this.sound.play(m.holiday?'sledHit':'impact');
  }else if(e.type==='out'){
   this.pushFeed(`${m.drivers[e.who]!.name} out  •  ${e.info}`,e.color,2.8);
   this.sound.play(e.type,e.who?.33:1);
  }else if(!e.who){
   const festive=m.holiday&&(e.info.startsWith('Trail +')||e.type==='ability'||e.type==='block'||(e.type==='pickup'&&e.info==='Energy shield'));
   const cue=e.type==='ability'?(e.info==='Frost Bites'?'frost':'boost'):
    e.type==='impact'&&m.holiday?'sledHit':e.type==='pickup'&&e.info.startsWith('Trail +')?'extend':e.type;
   this.sound.play(cue,festive?.68:1);
   if(festive)this.sound.play('jingle',.83);
   const s:Record<string,string>={score:`Eliminated ${e.info}`,caught:`Froze ${e.info}`,freeze:'Frozen!',pickup:e.info.startsWith('Trail +')?e.info:`+ ${e.info}`};
   this.message=s[e.type]??e.info;this.messageEnd=this.clock+1.35;
  }
 };
 use(primary:boolean){if(this.state!=='playing'||!this.match.me.alive||this.match.over)return;log('ability_pressed',{primary});const d=this.match.me;
  if(d.frozen|| (primary?d.cool||!d.charges:!d.item)){this.message=d.frozen?'Frozen':primary&&d.cool?'Cooling down':'Collect a power-up';this.messageEnd=this.clock+.8;this.sound.play('denied');return}
  this.match.ability(d,primary);this.refresh();
 }
 stick(x:number,z:number){
  if(!this.joy)log('steering_start',{input:'stick',view:'heading_up'});
  const length=Math.max(1,Math.hypot(x,z));
  const axis=(v:number)=>Math.sign(v)*Math.pow(clamp((Math.abs(v)/length-.10)/.9),1.25);
  this.joy={turn:axis(x),gas:axis(-z)};
 }
 release(){log('steering_end',{input:'stick'});this.joy=undefined}
 down=(e:KeyboardEvent)=>{
  if(e.repeat)return;
  if(e.key==='Escape'){this.back();return}
  if(this.state!=='playing'&&this.state!=='countdown')return;
  const k=e.key.toLowerCase();
  if(k!=='p'&&(this.match.over||!this.match.me.alive))return;if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','shift','p'].includes(k))return;
  e.preventDefault();this.keys.add(k);log('control_pressed',{key:k});
  if(k===' '||k==='shift')this.use(k===' ');if(k==='p')this.back();
 };
 up=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(this.keys.delete(k))log('control_released',{key:k})};
 blur=()=>{this.clearInput();if(this.state==='playing'||this.state==='countdown')this.screen('paused')};
 private result(){
  this.matches++;const m=this.match,win=m.winner===m.me;if(win)this.wins++;
  this.sound.play(win?'win':'loss');this.screen('results');step(6,'match_finished');
  const stats={mode:m.cfg.mode,kills:m.me.kills,pickups:m.me.picks,seconds:Math.floor(m.me.survived),place:m.me.place,win};
  log('game_over',stats);log(win?'level_complete':'level_failed',stats);if(this.matches===1)log('tutorial_complete');if(win&&this.wins===1)log('first_win');
  void RundotGameAPI.appStorage.setItem('frostline_stats',JSON.stringify({matches:this.matches,wins:this.wins})).catch(e=>trackError('stats_write',e));
 }
 private race(dt:number){
  const m=this.match;
  if(this.remain>0){const n=Math.ceil(this.remain);this.remain=Math.max(0,this.remain-dt);
   if(!this.remain){this.state='playing';this.sound.play('go');log('level_start',{mode:m.cfg.mode});step(5,'first_drive');this.refresh()}
   else if(Math.ceil(this.remain)!==n){this.sound.play('count');this.refresh()}
  }else if(!m.over){
   const input=this.controls();
   this.acc+=dt*(m.me.alive?1:this.fast?40:2.5);
   while(this.acc>=1/60&&!m.over){m.tick(1/60,input);this.acc-=1/60}
   if(m.over||!m.me.alive){
    this.sound.motor(0);
    this.clearInput();
   }else this.sound.motor(Math.abs(m.me.speed),m.holiday,Math.abs(m.me.steer),m.me.braking);
  }else if((this.finish+=dt)>(this.fast?.12:1.15)){this.result();return}
  this.arena!.render(dt,this.clock,this.aspect,m.over||this.remain>0?1:this.acc*60);this.renderer?.render(this.arena!.scene,this.arena!.cam);this.vector?.render(this.arena!);
  this.rivalHealth.update(this.arena!);
  if(this.test<2){this.test+=dt;this.frames++;if(this.test>=2&&this.frames<60){this.ratio=Math.min(this.ratio,.95);this.resize()}}
  if((this.hud+=dt)>.085){this.hud=0;this.refresh()}
 }
 update=(now:number)=>{
  this.frame=requestAnimationFrame(this.update);const dt=this.last?clamp((now-this.last)/1000,0,.12):.016;this.last=now;
  if(!boot){boot=true;log('load_finished');log('session_start');step(1,'home_loaded');trackScreenView('home')}
  if(this.state==='paused')return;
  this.clock+=dt;
  if(this.state==='garage'&&this.model){this.model.rotation.y=Math.PI+.68+.38*Math.sin(this.clock*.9);this.renderer?.render(this.stage,this.cam)}
  if(this.state==='playing'||this.state==='countdown')this.race(dt);
 };
 dispose(){cancelAnimationFrame(this.frame);this.observer.disconnect();window.removeEventListener('keydown',this.down);window.removeEventListener('keyup',this.up);window.removeEventListener('blur',this.blur);this.sound.dispose();this.arena?.dispose();this.envTarget?.dispose();clearWorld(this.stage);this.renderer?.dispose();this.renderer?.domElement.remove();this.vector?.dispose();this.events.removeAll();if(current===this)current=undefined}
}
