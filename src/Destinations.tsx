import {memo} from 'react';
import {maps,times,random} from './Winter';
import {pineIcon,cabinIcon,landmarkIcon} from './WinterIcons';
import {skies} from './SnowArt';
import type {GameScene} from './GameScene';

const View=memo(function View({village,day}:{village:number,day:number}){
 const p=skies[day]!,id='palette'+village,r=random(461),night=day===2;
 return <svg aria-hidden="true" viewBox="0 0 440 124" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor={p.top}/><stop offset=".77" stopColor={p.low}/></linearGradient><linearGradient id={id+'fade'}><stop stopColor="#021434"/><stop offset=".37" stopColor="#061735e8"/><stop offset=".78" stopColor="#071c3900"/></linearGradient></defs>
  <rect width="440" height="124" fill={`url(#${id})`}/>
  {night&&<path d="M0 -22Q229 114 451 -12Q322 72 187 51T0 -22" fill="#6bffff" opacity=".5"/>}
  <circle cx={village?285:338} cy={day===1?17:31} r="14" fill={night?'#dfffff':'#fff9c0'}/>
  {[0,1,2,3,4,5].map(i=><g key={i} transform={`translate(${i*91} ${35+r()*25})`}><path fill={p.shade} d="M-98 68L-30 19 -21 19 0 -19 27 9 42 12 108 73Z"/><path fill={p.light} d="M-69 52L-30 19 -21 19 0 -19 27 9 42 12 55 32 10 3 19 25 -1 9 -30 36 -21 25Z"/></g>)}
  <path d="M0 89 Q90 56 244 84T440 68V124H0Z" fill={p.snow}/>
  {Array.from({length:15},(_,i)=><g key={i} transform={`translate(${185+i*20} ${91+r()*5}) scale(${.25+r()*.34})`} dangerouslySetInnerHTML={{__html:pineIcon(day,false)}}/>)}
  <path d="M0 107Q201 72 268 94T440 88V124H0Z" fill={p.light}/>
  <g transform={village===2?'translate(350 112) scale(.95)':village?'translate(348 110) scale(.95)':'translate(288 99) scale(.59)'} dangerouslySetInnerHTML={{__html:village===2?landmarkIcon('mountain',day):cabinIcon(day,!village)}}/>
  <g transform={village?'translate(257 119) scale(.77)':'translate(357 118) scale(1.18)'} dangerouslySetInnerHTML={{__html:pineIcon(day,!village)}}/>
  <g transform="translate(411 115) scale(.66)" dangerouslySetInnerHTML={{__html:landmarkIcon(village===2?'pine':village?'pine':'snowman',day)}}/>
  {Array.from({length:120},(_,i)=><circle key={i} cx={r()*440} cy={r()*124} r={r()*1.45} fill="#fff" opacity=".78"/>)}
  <rect width="440" height="124" fill={`url(#${id}fade)`}/>
 </svg>
});
export function Destinations({g}:{g:GameScene}){
 const {day,map}=g.cfg;
 return <section className="panel destination"><h2>Select map</h2><div className="scroll">
 {maps.map((title,i)=><button key={title} className={'destinationCard '+(map===i?'on':'')} aria-pressed={map===i} onClick={()=>g.choose('map',i)}><View village={i} day={day}/><div><small>{i===0?'Holiday event':i===2?'Mountain pass':'Alpine race'}</small><strong>{title}</strong><span>{i===0?'Sleighs • Gift trails':i===2?'Cars • Peak ridges':'Cars • Neon trails'}</span></div></button>)}
 <button className="practiceLink" onClick={()=>g.originalPractice()}>
  <svg viewBox="0 0 64 44" width="60" height="44" fill="none" aria-hidden="true">
   <ellipse cx="32" cy="23" rx="28" ry="15.5" fill="#123e69" stroke="#45eeff" strokeWidth="2"/>
   <ellipse cx="32" cy="23" rx="22" ry="11.7" stroke="#60a4ce" strokeDasharray="4 2"/>
   <path d="M7 24Q14 15 23 18T36 32" stroke="#ff497d" strokeWidth="3"/>
   <path d="M56 22Q47 32 40 21T24 13" stroke="#82ffff" strokeWidth="3"/>
  </svg><div>Original Ice Arena<small>Practice • 3 easy rivals</small></div><span>›</span>
 </button>
 <h3>Time of day</h3><div className="options">{times.map((t,i)=><button key={t} aria-pressed={day===i} onClick={()=>g.choose('day',i)} className={i===day?'selected':''}>{t}</button>)}</div>
 <p>{['Deep powder • Slower driving','Thin snow • Faster driving','Deepest snow • Slowest driving'][day]}</p></div>
 <button className="cta" onClick={()=>{g.action('map_confirm',maps[map]);g.screen('garage')}}>Continue <span>»</span></button></section>
}
export const SleighArt=memo(function SleighArt({color,index}:{color:string,index:number}){
 return <svg className="coupe" viewBox="0 0 540 249" aria-label="Reindeer sleigh">
  <defs><linearGradient id="golden" x2="0" y2="1"><stop stopColor="#fff1a0"/><stop offset=".5" stopColor="#ffb536"/><stop offset="1" stopColor="#c65018"/></linearGradient></defs>
  <ellipse cx="268" cy="223" rx="244" ry="13" fill="#70f8ff" opacity=".26"/>
  <path d="M311 141Q188 164 102 95M310 161Q173 202 88 102" stroke="#eeaf50" strokeWidth="4" fill="none"/>
  {[1,0].map((i)=><g key={i} transform={`translate(${i*69} ${i*-19})`} strokeLinejoin="round">
   <path d="M112 143L82 165 51 164M168 137L202 169 222 199" stroke="#613142" fill="none" strokeWidth="14"/>
   <path d="M92 74Q107 106 155 107Q185 100 196 120Q201 159 161 158L122 157Q78 158 65 88Z" fill="#ba663b" stroke="#542338" strokeWidth="5"/>
   <path d="M106 134Q137 158 174 144L160 158 115 157Z" fill="#ffe1ad"/>
   <path d="M111 143L94 171 64 206M174 146L207 160 237 166" stroke="#9b4b2b" fill="none" strokeWidth="16"/>
   <path d="M54 205L69 188 78 198 69 213ZM231 158L245 160 251 178 230 174Z" fill="#391e31"/>
   <path d="M74 68L57 43 59 21M57 42L38 31 35 20M85 67L106 34 132 23M108 34L105 9M96 48L135 50 144 38" stroke="url(#golden)" strokeWidth="8" fill="none" strokeLinecap="round"/>
   <path d="M58 60Q79 43 94 68Q110 54 125 64Q118 83 96 81Q100 103 72 105L34 97Q14 76 44 77Z" fill="#c77843" stroke="#582638" strokeWidth="4"/>
   <ellipse cx="48" cy="93" rx="24" ry="13" fill="#ffdfb2"/><circle cx="29" cy="83" r="11" fill="#ec153e"/><circle cx="26" cy="80" r="4" fill="white"/>
   <circle cx="65" cy="73" r="6.5" fill="#201832"/><circle cx="63" cy="71" r="2.2" fill="white"/><path d="M73 116L108 93" stroke={color} strokeWidth="11"/><circle cx="81" cy="119" r="8" fill="#ffd243"/>
  </g>)}
  <path d="M323 148L337 207M450 149L430 205M503 209H313Q267 212 270 182Q278 161 290 180" stroke="url(#golden)" strokeWidth="11" fill="none"/>
  {[0,1,2].map(j=><g key={j} transform={`translate(${333+42*j},${83-j%2*30}) rotate(${j*9-7})`}><rect width="56" height="62" fill={['#e93852','#069764',color][j]}/><path d="M0 13H56M29 0V62" stroke="#ffdd83" strokeWidth="9"/><path d="M29 0Q14 -32 7 -16Q0 0 29 0Q56 -31 51 -9Z" fill="none" stroke="#ffc33b" strokeWidth="6"/></g>)}
  <path d="M310 95Q325 144 415 124Q461 125 464 76Q513 65 494 101L473 171Q469 186 440 186H344Q306 177 293 137L282 104Q278 86 310 95Z" fill="#ba143c" stroke="url(#golden)" strokeWidth="9"/>
  <path d="M318 132L344 150H426L468 119 451 171H345Z" fill={color}/><text x="390" y="171" fontSize="40" fontFamily="Russo One" fill="#0a1e42" textAnchor="middle">{['07','31','86'][index]}</text>
 </svg>
});
