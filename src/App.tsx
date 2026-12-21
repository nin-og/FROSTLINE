import {memo,useCallback,useRef,useState,type PointerEvent} from 'react';
import {GameScene,modes,skills} from './GameScene';
import {cars,colors,labels,phases,powers,tint,type Power} from './Match';
import {symbols} from './Art';
import {Landscape,Coupe,Flurries} from './Poster';
import '@fontsource/russo-one/latin-400.css';
import '@fontsource/chakra-petch/latin-600.css';
import '@fontsource/chakra-petch/latin-700.css';
import './style.css';
import './winter.css';
import './driving.css';
import './pads.css';
import './health.css';
import type {Pad} from './GameScene';
import {maxHealth} from './Match';
import {Destinations,SleighArt} from './Destinations';
import {ORIGINAL_MAP,sleighs,times} from './Winter';
const time=(s:number)=>[Math.floor(s/60),Math.floor(s%60)].map(x=>String(x).padStart(2,'0')).join(':');
const icons={...symbols,sound:'M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16M19 5Q26 12 19 19',mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',book:'M12 6Q6 3 2 5V19Q6 17 12 20Q18 17 22 19V5Q18 3 12 6V20',next:'M4 4L11 12 4 20M13 4L20 12 13 20',back:'M15 5L8 12 15 19',right:'M9 5L16 12 9 19',pause:'M7 5H9V19H7ZM15 5H17V19H15Z',board:'M3 19H21M5 15V10H7V15ZM11 15V4H13V15ZM17 15V7H19V15Z',trophy:'M6 4H18V8Q18 15 12 15Q6 15 6 8ZM6 6H2Q2 12 7 12M18 6H22Q22 12 17 12M12 15V20M8 20H16',target:'M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12ZM12 1V6M1 12H6M12 18V23M18 12H23',tune:'M3 7H8M12 7H21M3 17H13M17 17H21M8 4H12V10H8ZM13 14H17V20H13Z'};
function Icon({name,size=22}:{name:keyof typeof icons,size?:number}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]}/></svg>}
function Logo(){return <div className="logo"><svg role="img" aria-label="FROSTLINE" viewBox="0 0 888 125">
 <defs><linearGradient id="metal" x2="0" y2="1"><stop stopColor="#fff"/><stop offset=".52" stopColor="#e2f9ff"/><stop offset=".53" stopColor="#bde9ff"/><stop offset="1" stopColor="#65c4fa"/></linearGradient>
 <path id="titleArt" fillRule="evenodd" d="M0 0H98V25H34V44H86V68H34V109H0Z M106 0H190L207 17V58L188 73 210 109H171L152 75H140V109H106Z M140 25V51H173V25Z M233 0H306L323 17V91L305 109H233L216 92V17Z M251 26V83H288V26Z M348 0H436V26H366V41H419L435 57V93L418 109H330V83H401V67H347L331 51V17Z M445 0H552V27H516V109H481V27H445Z M561 0H595V82H651V109H561Z M660 0H695V109H660Z M704 0H739L779 57V0H811V109H777L737 54V109H704Z M820 0H910V25H854V42H901V65H854V84H910V109H820Z"/></defs>
 <g transform="translate(32 3) skewX(-14) scale(.93 1)"><use href="#titleArt" y="8" fill="#0276b0" stroke="#001632" strokeWidth="6"/><use href="#titleArt" fill="url(#metal)" stroke="white" strokeWidth="1.5"/></g></svg><h1><i/>BETA VERSION<i/></h1></div>}
function Sound({g}:{g:GameScene}){return <button className="square audio" aria-label="Toggle sound" onClick={()=>{g.sound.muted=!g.sound.muted;g.action('audio',String(!g.sound.muted));g.refresh()}}><Icon name={g.sound.muted?'mute':'sound'}/></button>}
function Home({g}:{g:GameScene}){return <>
 <Logo/><div className="keyart"><Coupe/></div><Flurries/><Sound g={g}/>
 <div className="homeButtons">
  <div className="homeStats">{g.matches>0?<><span>Matches <b>{g.matches}</b></span><span>Wins <b>{g.wins}</b></span></>:<span><b>3</b> Maps &bull; <b>6</b> Vehicles</span>}</div>
  <button className="cta play" onClick={()=>g.originalPractice(true)}><span>Play Now</span><Icon name="next" size={27}/></button>
  <div className="homeLinks">
   <button onClick={()=>{g.action('modes');g.screen('maps')}}><Icon name="tune" size={18}/>Modes</button>
   <button onClick={()=>{g.action('guide');g.screen('guide')}}><Icon name="book" size={18}/>How to play</button>
  </div>
 </div>
</>}
const details:Record<Power,string>={Extend:'Auto • Adds 2 seconds to your trail or gift chain. Up to 12 seconds. Resets each match.',Frost:'Space / snowflake: drop a permanent trap. Freeze a rival for 3s. Ramming costs each driver 20 HP. Max 3 charges.',Shield:'Auto • Blocks one enemy trail hit only. Max 1.',Boost:'Shift / lightning: 85% more top speed for 3.5s. Store one boost.'};
function Guide({g}:{g:GameScene}){return <section className="panel guide"><h2>How to play</h2><div className="scroll"><h3>Last driver alive wins</h3><p>Follow the white ring. Christmas sleighs leave colored gifts instead of neon trails. The same collision rules apply. Cut off AI rivals with your trail. Enemy trails kill. Your own trail and gifts are harmless. You start with 200 HP and cannot heal. A collision costs both drivers 20 HP, even when frozen. Hitting a solid prop, snow bank or wall costs 5 HP. At zero HP you’re out. A nearby rival’s health appears for 3 seconds after a hit. Shields only stop enemy trails. If both drivers cross enemy trails together, both hits count. Trails start at 6 seconds and disappear immediately when their driver is out.</p><h3>Stay in control</h3><p>Auto-cruise is on. A / D or ← / → steer. W / ↑ accelerates. Hold S / ↓ to brake, stop and reverse. Steer while backing away, then release to drive forward. Your car always faces up. The arena and minimap rotate with your turns. On phones and tablets, use the joystick or hold the left or right half of the road to keep turning. Hold GAS to accelerate. Hold BACK to brake, then reverse. You can use a pedal, steer and fire a power at the same time.</p><p>Driving clears snow. Reuse tracks for less drag, especially on deep snow by day or night. Noon is fastest. In the blizzard, get inside the red circle within 2.5 seconds.</p><h3>Practice</h3><p>Play Now takes you straight to the Original Ice Arena with three easy rivals and a starting shield. Choose Modes to pick your map, vehicle and trail color. All three winter maps also have a Practice mode.</p><h3>Power-ups</h3><p>Drive through a glowing icon to collect it. Use Space for Frost Bites and Shift for Boost, or tap their buttons. Your shield activates automatically.</p>{powers.map(k=><div className="power" key={k} style={{color:tint[k]}}><Icon name={k}/><div>{labels[k]}<p>{details[k]}</p></div></div>)}</div><button className="cta" onClick={()=>g.back()}>Got it</button></section>}
function Garage({g}:{g:GameScene}){const {car,color,map}=g.cfg;const count=map?cars.length:sleighs.length,cur=car%count;const carStats=([[75,78,88],[92,72,64],[70,94,80],[98,76,58],[86,88,76],[64,66,98]] as const),sleighStats=([[75,78,85],[95,70,70],[68,94,82]] as const);const stats=(map?carStats:sleighStats)[cur]!;return <div className="garage"><h2>{map?'Select vehicle':'Select sleigh'}</h2>{g.vector&&<div className="garageArt">{map?<Coupe color={colors[color]} variant={cur%3}/>:<SleighArt color={colors[color]!} index={cur}/>}</div>}<section className="panel"><div className="pick"><button aria-label="Previous vehicle" className="square" onClick={()=>g.choose('car',(cur+count-1)%count)}><Icon name="back"/></button><div><h2>{(map?cars:sleighs)[cur]}</h2><small>{(map?['Armored sport','Sport coupe','4×4 pickup','Future racer','Interceptor','Heavy armored']:['Balanced','Top speed','Agility'])[cur]}</small></div><button aria-label="Next vehicle" className="square" onClick={()=>g.choose('car',(cur+1)%count)}><Icon name="right"/></button></div>
 <div className="statBars">{(['Speed','Handling','Armor'] as const).map((label,i)=><div key={label} className="statRow"><span>{label}</span><div><i style={{width:stats[i]+'%'}}/></div></div>)}</div>
 <div className="carDots">{Array.from({length:count},(_,i)=><button key={i} aria-label={(map?cars:sleighs)[i]} className={cur===i?'on':''} onClick={()=>g.choose('car',i)}/>)}</div>
 <h3>{map?'Trail':'Gift'} color</h3><div className="swatches">{colors.slice(0,6).map((c,i)=><button key={c} aria-label={['Cyan','Red','Lime','Orange','Purple','Yellow'][i]} className={color===i?'selected':''} onClick={()=>g.choose('color',i)}><i style={{background:c,color:c}}/></button>)}</div>
 <button className="cta" onClick={()=>{g.action('confirm_car');if(map===ORIGINAL_MAP){g.action('start_practice');g.start()}else g.screen('modes')}}>{map===ORIGINAL_MAP?'Start practice':'Continue'} <Icon name="next"/></button></section></div>}
function Modes({g}:{g:GameScene}){const {mode,count,radius,skill}=g.cfg;return <section className="panel modes"><h2>Game mode</h2><div className="scroll">{modes.map((label,i)=><button key={label} className={'mode '+(mode===i?'selected':'')} onClick={()=>g.choose('mode',i)}><Icon size={27} name={(['trophy','target','tune'] as const)[i]!}/><div>{label}<small>{['6 AI rivals  •  Normal','3 easy AI rivals  •  Start shielded','Choose rivals, arena & difficulty'][i]}</small></div><i/></button>)}
 {mode===2&&<div className="custom"><div className="pick"><button aria-label="Fewer drivers" onClick={()=>g.choose('count',count===2?10:count-1)}><Icon name="back"/></button>{count} drivers • {count-1} AI<button aria-label="More drivers" onClick={()=>g.choose('count',count===10?2:count+1)}><Icon name="right"/></button></div>
 {(['radius','skill'] as const).map((key,i)=><div key={key} className="options">{(i?skills:['Small','Medium','Large']).map((n,j)=><button className={(i?skill:radius)=== (i?j:150+j*45)?'selected':''} key={n} onClick={()=>g.choose(key,i?j:150+j*45)}>{n}</button>)}</div>)}</div>}</div>
 <button className="cta" onClick={()=>{g.action('start');g.start()}}>Start match <Icon name="next"/></button></section>}
function Board({g}:{g:GameScene}){return <div className="board"><div className="row"><small>Driver</small><small>HP / KOs</small></div>{[...g.match.drivers].sort((a,b)=>+b.alive-+a.alive||b.kills-a.kills).map(d=><div className={'row'+(d.id===0?' me':'')+(d.alive?'':' out')} key={d.id}><span style={{color:d.color}}>{d.name} {d.id?'· AI':''}{!d.alive?' ×':''}</span><span>{d.alive?d.hp:'—'} / {d.kills}</span></div>)}</div>}
function Stick({g}:{g:GameScene}){
 const id=useRef(-1);
 function drag(e:PointerEvent<HTMLDivElement>){if(id.current!==e.pointerId)return;const el=e.currentTarget,box=el.getBoundingClientRect(),r=box.width*.34,x=e.clientX-box.left-box.width/2,z=e.clientY-box.top-box.height/2,s=Math.max(1,Math.hypot(x,z)/r);g.stick(x/r,z/r);el.style.setProperty('--x',x/s+'px');el.style.setProperty('--z',z/s+'px')}
 function release(e:PointerEvent<HTMLDivElement>){if(id.current!==e.pointerId)return;id.current=-1;g.release();e.currentTarget.removeAttribute('style')}
 return <div className="stick" onPointerDown={e=>{if(id.current!==-1||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);id.current=e.pointerId;drag(e)}} onPointerMove={drag} onLostPointerCapture={release} onPointerCancel={release} onPointerUp={release}><i/></div>
}
function HoldPad({g,pad}:{g:GameScene,pad:Pad}){
 const active=useRef(new Set<number>());
 const steer=pad==='left'||pad==='right';
 function press(e:PointerEvent<HTMLButtonElement>){
  if(e.button!==0)return;
  e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
  active.current.add(e.pointerId);e.currentTarget.dataset['pressed']='true';g.press(e.pointerId,pad);
 }
 function lift(e:PointerEvent<HTMLButtonElement>){
  if(!active.current.delete(e.pointerId))return;
  if(!active.current.size)delete e.currentTarget.dataset['pressed'];
  g.lift(e.pointerId,e.type!=='pointerup');
 }
 return <button className={(steer?'turnZone ':'pedal ')+pad} tabIndex={-1}
  aria-label={steer?'Hold to turn '+pad:pad==='gas'?'Hold to accelerate':'Hold to brake and reverse'}
  onPointerDown={press} onPointerUp={lift} onPointerCancel={lift} onLostPointerCapture={lift} onContextMenu={e=>e.preventDefault()}>
  {steer?<i><Icon name={pad==='left'?'back':'right'} size={27}/></i>:<><svg viewBox="0 0 30 28" width="30" height="28" aria-hidden="true"><path d="M4 15L15 5 26 15M4 24L15 14 26 24" stroke="currentColor" fill="none" strokeWidth="3.5" strokeLinejoin="round"/></svg><span>{pad==='gas'?'Gas':'Back'}</span><i/></>}
 </button>
}
function Radar({g}:{g:GameScene}){
 const m=g.match,me=m.me;
 const x=me.alive?me.x:0,z=me.alive?me.z:0;
 // Fit even the farthest rim, keeping the driver's arrow pinned at center.
 const scale=45/(m.r+Math.hypot(x,z));
 return <svg className="radar" viewBox="-52 -52 104 104" aria-label="Arena map • forward is up">
 <circle r="49" fill="#02132dee" stroke="#6496bc" strokeWidth="1.2"/>
 <path d="M-4 -49L0 -44 4 -49Z" fill="white"/>
 <g transform={`rotate(${g.arena!.rotationDegrees}) translate(${-x*scale} ${-z*scale})`}>
  <circle r={m.r*scale} fill="#103653" stroke="#60abcf" strokeWidth="1.1"/>
  {m.cfg.map===1?Array.from({length:Math.floor(m.r/32)*2+1},(_,i)=>{const v=(i-Math.floor(m.r/32))*32*scale,span=Math.sqrt(Math.max(0,(m.r*scale)**2-v*v));return <g key={i} stroke="#2a5778" strokeWidth=".7"><line x1={-span} y1={v} x2={span} y2={v}/><line x1={v} y1={-span} x2={v} y2={span}/></g>}):m.cfg.map===2?Array.from({length:Math.floor(m.r/42)},(_,i)=><circle key={i} r={(21+i*42)*scale} fill="none" stroke="#2c5d80" strokeDasharray="3 2" strokeWidth=".8"/>):<path transform={`scale(${m.r*scale/46})`} d="M0 -46V46M-46 0H46" stroke="#376282"/>}
  <circle r="1.6" fill="#8ddfff"/>
  {m.phase===3&&<circle r={m.safe*scale} fill="#25caff22" stroke="#ff654a" strokeWidth="1.8"/>}
  {m.drivers.filter(d=>d.alive&&d.id!==0).map(d=><circle key={d.id} cx={d.x*scale} cy={d.z*scale} r="2.8" fill={d.color} stroke="#02132d"/>)}
 </g>
 {me.alive&&<path d="M0 -7L-4.5 5 0 3 4.5 5Z" stroke="white" strokeWidth="1.7" fill={me.color}/>}
 </svg>
}
const RivalMeters=memo(function RivalMeters({g}:{g:GameScene}){
 return <div className="rivalLayer" aria-hidden="true">{g.match.drivers.slice(1).map(d=>
  <div key={d.id} ref={node=>g.rivalHealth.bind(d.id,node)} className="rivalMeter" hidden><i/></div>
 )}</div>;
});
function HUD({g}:{g:GameScene}){
 const m=g.match,d=m.me,touch=g.touch,held=d.item;
 const active=d.frozen?`Frozen ${d.frozen.toFixed(1)}s`:d.exposure?`Return to center • ${Math.max(0,2.5-d.exposure).toFixed(1)}s`:d.blocked&&!d.reverse?(touch?'Hold BACK to reverse':'Hold S / ↓ to reverse'):g.messageEnd>g.clock?g.message:d.boost?`Boost ${d.boost.toFixed(1)}s`:'';
 return <div className={'hud '+(touch?'touch':'')}>
 {d.boost>0&&<div className="boostLines" aria-hidden="true"/>}
 {d.alive&&d.hp<=50&&<div className="lowHpAlert" aria-hidden="true"/>}
 {d.alive&&!m.over&&<><HoldPad g={g} pad="left"/><HoldPad g={g} pad="right"/></>}
 <header><div className="alive"><strong key={m.alive}>{m.alive}<em>/{m.drivers.length}</em></strong><small>Alive</small></div><div><strong>{d.kills}</strong><small>Elims</small></div><div><strong>{time(d.survived)}</strong><small>Time</small></div><button className="square" aria-label="Leaderboard" onClick={()=>{g.action('board');g.board=!g.board;g.refresh()}}><Icon name="board"/></button><button aria-label="Pause" className="square" onClick={()=>g.back()}><Icon name="pause"/></button></header>
 {d.alive&&<div className={'health '+(d.hp<=50?'critical':d.hp<=100?'low':'')} role="meter" aria-label="Vehicle health" aria-valuemin={0} aria-valuemax={maxHealth} aria-valuenow={d.hp}>
 <strong>HP</strong><div className="hpTrack"><i style={{transform:'scaleX('+d.hp/maxHealth+')'}}/></div><b>{d.hp}<em>/{maxHealth}</em></b>
 {d.damageTime>=0&&m.time-d.damageTime<.85&&<span key={d.damageTime}>−{d.lastDamage}</span>}
 </div>}
 <div className="weather"><Icon name="Frost" size={16}/> {m.original?'Practice':times[m.cfg.day]} · {m.phase+1}/4 &nbsp;{phases[m.phase]} {m.phase<3&&<small> • {Math.ceil((m.phase+1)*m.stepTime-m.time)}s</small>}</div>
 {g.feedItems.filter(f=>f.until>g.clock).length>0&&<div className="feedStack">{g.feedItems.filter(f=>f.until>g.clock).map(f=><div key={f.id} className="feedItem" style={{borderLeftColor:f.color}}>{f.text}</div>)}</div>}
 <Radar g={g}/>{g.board&&<Board g={g}/>}
 {g.remain>0?<div className="count"><b key={Math.ceil(g.remain)}>{Math.ceil(g.remain)}</b><small>{touch?'Hold either side to turn • Back to reverse':'A / D steer • Hold S to reverse'}</small></div>:m.time<.7?<div className="count"><b>GO!</b></div>:null}
 {m.over?null:!d.alive?<div className="spectate">Eliminated · #{d.place}<small>{d.cause} • Watching AI</small><button className="cta" disabled={g.fast} onClick={()=>{g.action('skip');g.fast=true;g.refresh()}}>{g.fast?'Finishing…':'Skip to results'}</button></div>:<>
 {active&&<div className={'notice '+(d.exposure?'danger':'')}>{active}</div>}
 <div className="driveStats"><div className={d.shield?'ward armed':'ward'}><Icon name="Shield" size={23}/><div>Shield<small>{d.shield?'Armed • 1':'Empty'}</small></div></div><div className="velocity"><b className={d.speed<0||d.reverse?'gear reverse':'gear'}>{d.speed<0||d.reverse?'R':d.braking||d.blocked?'B':'D'}</b> {Math.round(Math.abs(d.speed)*9)} <small>km/h</small><div className={'speedBar'+(d.boost?' boosting':'')}><i style={{width:Math.min(100,Math.abs(d.speed)/24*100)+'%'}}/></div></div><div className="duration" key={d.trailLife}><Icon name="Extend" size={20}/><div>{d.trailLife}s<small>{d.trailLife===12?'Max':m.holiday?'Gifts':'Trail'}</small></div></div></div>
 {touch&&<><Stick g={g}/><div className="pedals"><HoldPad g={g} pad="reverse"/><HoldPad g={g} pad="gas"/></div></>}
 <div className="powerDock"><button className={d.charges&&!d.cool?'':'spent'} onPointerDown={()=>g.use(true)}><Icon name="Frost" size={26}/><span>Frost Bites</span><b>{d.cool?d.cool.toFixed(1)+'s':'×'+d.charges}</b>{!touch&&<kbd>Space</kbd>}</button><button className={held||d.boost?'':'spent'} onPointerDown={()=>g.use(false)}><Icon name="Boost" size={26}/><span>Boost</span><b>{d.boost?d.boost.toFixed(1)+'s':held?'Ready':'Empty'}</b>{!touch&&<kbd>Shift</kbd>}</button></div></>}
 </div>
}
function Results({g}:{g:GameScene}){const m=g.match,d=m.me;return <section className="panel results"><h2>{m.winner===d?'Victory':m.winner?'Defeat':'Draw'}</h2><h3>{m.winner?`Winner • ${m.winner.name}${m.winner.id?' (AI)':''}`:'No survivors'}</h3><div className="scroll">{['Eliminations','Survival time','Power-ups collected','Frost traps triggered','Matches played'].map((n,i)=><div key={n} className="row">{n}<b>{[d.kills,time(d.survived),d.picks,d.trapped,g.matches][i]}</b></div>)}</div><button className="cta" onClick={()=>{g.action('replay');g.start()}}>Play again <Icon name="next"/></button><button className="help" onClick={()=>{g.action('home');g.screen('home')}}>Main menu</button></section>}
function App(){
 const game=useRef<GameScene|null>(null);const [,refresh]=useState(0);
 const sceneRef=useCallback((el:HTMLDivElement|null)=>{if(!el){game.current?.dispose();game.current=null;return}const g=game.current=new GameScene(el);g.events.on('refresh',refresh);g.refresh()},[]);
 const g=game.current,state=g?.state??'home';
 return <main className={state}>{!g?.arena&&<Landscape/>}<div className="scene" ref={sceneRef}/>
 {g&&(state==='playing'||state==='countdown')&&<RivalMeters g={g}/>}
 {g&&<div className="safe">
 {state==='home'&&<Home g={g}/>}
 {state==='maps'&&<Destinations g={g}/>}
 {(state==='garage'||state==='modes'||state==='maps')&&<button className="square back" aria-label="Back" onClick={()=>g.back()}><Icon name="back"/></button>}
 {state==='garage'&&<Garage g={g}/>}{state==='modes'&&<Modes g={g}/>}{state==='guide'&&<Guide g={g}/>}
 {(state==='playing'||state==='countdown')&&<HUD g={g}/>}
 {state==='paused'&&<><Sound g={g}/><section className="panel pause"><h2>Paused</h2><button className="touchToggle" onClick={()=>{g.touch=!g.touch;g.action('touch_controls',String(g.touch));g.refresh()}}><Icon name="tune" size={17}/>Touch controls: {g.touch?'On':'Off'}</button><div className="scroll"><Board g={g}/></div><button className="cta" onClick={()=>g.back()}>Resume</button><button className="help" onClick={()=>{g.action('quit');g.screen('home')}}>Main menu</button></section></>}
 {state==='results'&&<Results g={g}/>}
 </div>}</main>
}
export default App;
