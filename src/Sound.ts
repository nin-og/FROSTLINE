const recordings={
  steel:'assets/kenney-impact-sounds/Audio/impactMetal_medium_000.ogg',
  smash:'assets/kenney-impact-sounds/Audio/impactMetal_heavy_000.ogg',
  ice:'assets/kenney-impact-sounds/Audio/impactGlass_heavy_000.ogg',
  crystal:'assets/kenney-impact-sounds/Audio/impactGlass_light_000.ogg',
  bell:'assets/kenney-impact-sounds/Audio/impactBell_heavy_000.ogg',
  snow:'assets/kenney-impact-sounds/Audio/footstep_snow_000.ogg',
  wood:'assets/kenney-impact-sounds/Audio/impactWood_medium_000.ogg',
};
type Clip=keyof typeof recordings;
export class Sound {
 private ctx?:AudioContext;private master!:GainNode;private engine!:OscillatorNode;
 private bass!:OscillatorNode;private rumble!:GainNode;private rush!:GainNode;private hiss!:BiquadFilterNode;
 private noise!:AudioBuffer;private clips=new Map<Clip,AudioBuffer>();private silent=false;
 private nextCrash=0;
 get muted(){return this.silent}
 set muted(state:boolean){this.silent=state;if(this.ctx)this.master.gain.setTargetAtTime(state?0:.8,this.ctx.currentTime,.012)}
 unlock(){
  if(!window.AudioContext)return;
  if(!this.ctx){
   const c=this.ctx=new AudioContext();
   const limiter=c.createDynamicsCompressor();limiter.threshold.value=-14;limiter.ratio.value=6;limiter.attack.value=.004;limiter.release.value=.18;
   this.master=c.createGain();this.master.gain.value=this.muted?0:.8;this.master.connect(limiter).connect(c.destination);
   this.rumble=c.createGain();this.rumble.gain.value=0;
   const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=355;filter.Q.value=.52;
   this.engine=c.createOscillator();this.engine.type='sawtooth';this.bass=c.createOscillator();this.bass.type='triangle';
   this.engine.connect(filter);this.bass.connect(filter);filter.connect(this.rumble).connect(this.master);this.engine.start();this.bass.start();
   this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const samples=this.noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   const wind=c.createBufferSource();wind.buffer=this.noise;wind.loop=true;
   this.hiss=c.createBiquadFilter();this.hiss.type='bandpass';this.hiss.Q.value=.65;
   this.rush=c.createGain();this.rush.gain.value=0;wind.connect(this.hiss).connect(this.rush).connect(this.master);wind.start();
   if(document.createElement('audio').canPlayType('audio/ogg; codecs=vorbis')){
    for(const key of Object.keys(recordings) as Clip[])void this.load(key,c);
   }
  }
  if(this.ctx.state==='suspended')void this.ctx.resume().catch(()=>{});
 }
 private async load(key:Clip,c:AudioContext){
  try{const response=await fetch(recordings[key]);if(response.ok)this.clips.set(key,await c.decodeAudioData(await response.arrayBuffer()))}
  catch{ /* Each cue also has an independent synthesized layer. */ }
 }
 motor(speed:number,sleigh=false,turn=0,braking=false){
  const c=this.ctx;if(!c)return;const t=c.currentTime;
  const rpm=47+speed*6.3+Math.sin(t*23)*1.4;
  this.engine.frequency.setTargetAtTime(rpm,t,.075);this.bass.frequency.setTargetAtTime(rpm*.504,t,.083);
  this.rumble.gain.setTargetAtTime(sleigh||!speed?0:.038+speed*.0019,t,.045);
  this.hiss.frequency.setTargetAtTime(430+speed*39+turn*1120+(braking?880:0),t,.063);
  this.rush.gain.setTargetAtTime(Math.min(1,speed/8)*(.054+turn*.072+(braking?.1:0)),t,.055);
 }
 play(id:string,vol=1){
  const c=this.ctx;if(!c||this.muted)return;
  const now=c.currentTime;
  const sample=(key:Clip,rate:number,level:number,delay=0)=>{
   const buffer=this.clips.get(key);if(!buffer)return;
   const src=c.createBufferSource(),gain=c.createGain();src.buffer=buffer;src.playbackRate.value=rate;
   gain.gain.value=vol*level;src.connect(gain).connect(this.master);src.start(now+delay);
  };
  const note=(from:number,to:number,dur:number,delay=0,kind:OscillatorType='sine',level=.1)=>{
   const o=c.createOscillator(),g=c.createGain(),t=now+delay;o.type=kind;o.connect(g).connect(this.master);
   o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol*level,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.start(t);o.stop(t+dur+.01);
  };
  const sweep=(from:number,to:number,dur:number,level:number)=>{
   const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=this.noise;f.type='bandpass';f.Q.value=1.3;
   f.frequency.setValueAtTime(from,now);f.frequency.exponentialRampToValueAtTime(to,now+dur);
   g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(vol*level,now+.02);g.gain.exponentialRampToValueAtTime(.0001,now+dur);
   src.connect(f).connect(g).connect(this.master);src.start(now,Math.random()*.7);src.stop(now+dur);
  };
  const chime=(f:number,t:number,level:number)=>{note(f,f*.998,.63,t,'sine',level);note(f*2.013,f*2,.33,t,'sine',level*.32)};
  switch(id){
   case 'jingle':sample('bell',2.5,.2);[1480,1480,1760,2217].forEach((f,i)=>chime(f,[0,.085,.19,.34][i]!,.087));break;
   case 'win': [392,494,587,784,988,1175].forEach((f,i)=>{chime(f,i*.108,.17);note(f/2,f/2,.48,i*.108,'triangle',.1)});break;
   case 'loss': [330,277,220,110].forEach((f,i)=>note(f,f*.86,.65,i*.15,'triangle',.23));break;
   case 'freeze':sample('ice',.91,.42);sweep(6000,400,.88,.34);[2100,1610,1090,820].forEach((f,i)=>chime(f,i*.077,.1));break;
   case 'block':sample('crystal',.79,.45);note(730,76,.38,0,'triangle',.22);sweep(3200,190,.54,.39);break;
   case 'impact':case 'sledHit':
    sample(id==='impact'?'steel':'wood',.86+Math.random()*.18,.44);sample('snow',.68,.45,.04);note(139,38,.29,0,'triangle',.36);sweep(1090,160,.27,.5);break;
   case 'out':case 'double':{
    if(now<this.nextCrash&&vol<1)return;this.nextCrash=now+.13;
    sample('smash',.73,.58);sample('ice',.8,.36,.07);sweep(1860,75,.98,.85);note(156,27,.79,0,'triangle',.48);
    if(id==='double'){note(96,29,.8,.13,'triangle',.39);sample('ice',1.23,.45,.12)}break;
   }
   case 'storm':case 'danger':sweep(450,3900,1.18,.22);note(369,277,.32);note(369,246,.39,.23);break;
   case 'denied':note(235,180,.17);note(186,143,.18,.095);break;
   case 'boost':sweep(310,5400,1.12,.63);note(76,586,.72,0,'triangle',.23);note(418,1740,.69,.065,'sine',.075);break;
   case 'frost':sample('snow',.89,.64);sample('crystal',1.45,.42,.048);chime(1245,.042,.093);chime(1864,.112,.072);break;
   case 'extend': [554,830,1108,1661].forEach((f,i)=>chime(f,.065*i,.1));break;
   case 'pickup':chime(740,0,.105);chime(1109,.082,.115);break;
   case 'score':note(155,440,.25,0,'triangle',.18);[784,1175,1568].forEach((f,i)=>chime(f,.084*i,.11));break;
   case 'count':note(519,519,.25);note(259,259,.13,0,'triangle',.1);break;
   case 'go':chime(1038,0,.14);sweep(650,3340,.58,.2);break;
   default:note(524,900,.12);note(1200,900,.08,.045,'sine',.055);
  }
 }
 dispose(){void this.ctx?.close().catch(()=>{})}
}
