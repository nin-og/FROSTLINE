import {memo} from 'react';
function random(seed:number){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const seq=(n:number)=>Array.from({length:n},(_,i)=>i);
export const Landscape=memo(function Landscape(){
 const rng=random(22);
 return <div className="land"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none" width="100%" height="100%">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#030a24"/><stop offset=".27" stopColor="#103b72"/><stop offset=".41" stopColor="#1aa5c7"/><stop offset=".5" stopColor="#d0faff"/><stop offset=".55" stopColor="#266297"/><stop offset=".89" stopColor="#040e24"/><stop offset="1" stopColor="#020715"/></linearGradient>
 <linearGradient id="aur" x2="0" y2="1"><stop stopColor="#03fdde" stopOpacity="0"/><stop offset=".77" stopColor="#02ffe1" stopOpacity=".1"/><stop offset="1" stopColor="#6dffdd" stopOpacity=".66"/></linearGradient>
 <linearGradient id="cliff" x2="0.3" y2="1"><stop stopColor="#a1e7ff"/><stop offset=".45" stopColor="#3e8bbb"/><stop offset="1" stopColor="#112951"/></linearGradient>
 <radialGradient id="flare"><stop stopColor="#cbffff"/><stop offset="1" stopColor="#30dcff" stopOpacity="0"/></radialGradient>
 <g id="pine"><path d="M0 0L-6 27 -3 25 -10 44 -5 41 -14 62 -7 58 -19 82 -9 79 -22 100H20L10 79 17 82 8 59 13 63 6 40 9 43 3 24 6 26Z"/><path fill="#70c8ff" opacity=".4" d="M0 0L-6 27 -3 25 -10 44 -5 41 -14 62 -7 58 -19 82 -9 79 -22 100 -5 84 -10 86 -2 66 -8 69 -1 46 -4 49 0 29 -2 32Z"/></g>
 </defs>
 <path fill="url(#sky)" d="M0 0H1000V1000H0Z"/>
 {seq(320).map(i=><circle key={i} cx={rng()*1000} cy={rng()*420} r={rng()*1.35} fill="white" opacity={rng()}/>) }
 <g fill="url(#aur)"><path d="M-100 -140H1090V85Q825 240 685 233T300 289Q122 340 -100 62Z"/><path d="M-100 -102H1100V10 Q844 283 760 242T524 299Q267 440 -100 122Z" opacity=".5"/></g>
 {seq(150).map(i=>{const x=i*7;return <path key={i} d={`M${x} ${300-190*Math.pow(Math.abs(x-450)/540,2)+20*Math.sin(x*.015)} l${rng()*55} -${rng()*360}h${rng()*12}Z`} fill="url(#aur)" opacity={rng()*.25}/>})}
 <ellipse cx="549" cy="443" rx="470" ry="167" fill="url(#flare)"/>
 {[0,1].map(layer=><g key={layer} opacity={layer?.99:.52}>{seq(10).map(i=>{
 const x=i*115-35+rng()*55,h=(layer?60:100)+Math.abs(x-500)*.19+rng()*100;
 return <g key={i} transform={`translate(${x} ${543-h}) scale(${.75+rng()*.67} ${h/205})`}>
 <path fill="url(#cliff)" d="M-238 205L-153 134 -136 130 -72 65 -56 59 -36 29 -28 28 0 0 37 37 49 39 87 84 100 81 173 154 187 150 234 205Z"/>
 <path fill="#174272" d="M0 0L37 37 49 39 87 84 100 81 173 154 187 150 234 205H-33L-9 152 -16 157 10 89 3 93 16 55Z"/>
 <path fill="#baeaff" d="M-153 134L-136 130 -72 65 -56 59 -36 29 -28 28 0 0 -14 38 -26 45 -24 56 -37 61 -95 130 -49 62 -78 82 -98 116 -101 110 -171 183 -125 129Z M0 0L37 37 49 39 87 84 46 57 57 73 33 58 27 40Z"/>
 {seq(23).map(k=>{const u=rng()*170-86,v=Math.abs(u)+rng()*84+15;return <path key={k} fill={k%2?'#92ccf0':'#0c3468'} opacity={rng()*.55} d={`M${u} ${v}l${u*.3-12} ${rng()*78}l15 -27 4 3Z`}/>})}</g>})}</g>)}
 {[0,1,2].map(j=><g key={j} fill={['#215783','#0a2c55','#071931'][j]}>{seq(98).map(i=>{const x=i*10.8-20,h=(.2+Math.abs(x-500)/440)*(.18+rng()*.7)*(1+j*.46);return <use href="#pine" key={i} transform={`translate(${x} ${527+j*15-h*100}) scale(${h*.65} ${h})`}/>})}</g>)}
 <path fill="#78defe" d="M0 553Q402 570 1000 550V565H0Z"/>
 {seq(295).map(i=>{const x=rng()*1200-100,y=555+rng()*450;return <path key={i} fill={i%2?'#81ceff':'#0b1a44'} opacity={rng()*.27} d={`M${x} ${y}l${(x-570)*rng()*.86-120} ${(y-535)*rng()*.38}h${rng()*64}Z`}/>})}
 <path d="M-100 602Q-18 581 530 560 Q165 579 -100 684" fill="#fb2d72"/><path d="M-100 620Q37 577 500 562 Q65 587 -100 643" fill="#fff3ed"/>
 <path d="M586 562Q846 539 1111 416L1067 577Q911 575 586 588Z" fill="#00cdff"/><path d="M569 569Q869 536 1088 474L1061 512Q820 550 569 572" fill="#daffff"/>
 </svg></div>
});
function Wheel({x,y,r}:{x:number,y:number,r:number}){
 return <g transform={`translate(${x} ${y}) skewX(-7) scale(${r*.76} ${r})`}>
 <ellipse rx="115" ry="100" cx="-19" fill="#040a17"/><circle r="97" fill="#101e34" stroke="#05101e" strokeWidth="5"/>
 <circle r="91" fill="none" stroke="#293953" strokeWidth="7" strokeDasharray="2 7"/>
 <circle r="77" fill="#040915" stroke="#557498" strokeWidth="4"/><circle r="69" fill="#121e39" stroke="currentColor" strokeWidth="3"/><circle r="55" fill="#24334b" stroke="#101729" strokeWidth="12" strokeDasharray="1 5"/>
 <path fill="#ff4925" d="M28 -49 Q61 -28 52 22L35 14 16 -22Z"/>
 {seq(10).map(i=><g key={i} transform={`rotate(${i*36})`}><path d="M-11 -67L0 -70 8 -50 3 -7 -7 -7 -2 -49Z" fill="#020612"/><path d="M-11 -67L-6 -68 2 -49 -6 -9 -8 -9 -3 -49Z" fill="#6f8fa8"/></g>)}
 <circle r="19" fill="#081528" stroke="#6d9fb4" strokeWidth="4"/><circle r="9" fill="currentColor"/></g>
}
export const Coupe=memo(function Coupe({color='#00efff',variant=0}:{color?:string,variant?:number}){
 const rng=random(90);
 return <svg className="coupe" viewBox="0 0 1000 460" style={{color}} aria-hidden="true">
 <defs>
 <linearGradient id="pearl" x2=".2" y2="1"><stop stopColor="#f6ffff"/><stop offset=".4" stopColor="#b6eaff"/><stop offset=".41" stopColor="#6ca8d2"/><stop offset="1" stopColor="#164578"/></linearGradient>
 <linearGradient id="paint" x2=".28" y2="1"><stop stopColor="#efffff"/><stop offset=".24" stopColor="currentColor"/><stop offset=".64" stopColor="currentColor"/><stop offset="1" stopColor="#03274c"/></linearGradient>
 <linearGradient id="glass" x2=".4" y2="1"><stop stopColor="#02081a"/><stop offset=".57" stopColor="#163967"/><stop offset=".59" stopColor="#225581"/><stop offset="1" stopColor="#06132d"/></linearGradient>
 <radialGradient id="beam"><stop stopColor="#fff"/><stop offset=".22" stopColor="currentColor"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></radialGradient>
 <pattern id="mesh" width="7" height="5" patternUnits="userSpaceOnUse"><path d="M0 0L3.5 3 7 0" fill="none" stroke="#2d4054"/></pattern>
 </defs>
 <ellipse cx="497" cy="340" rx="560" ry="85" fill="url(#beam)" opacity=".68" transform="rotate(-8 497 340)"/>
 <g transform="rotate(-5 500 250)">
 {seq(90).map(i=>{const y=60+rng()*230;return <path key={i} fill={i%2?color:'white'} opacity={rng()*.9} d={`M766 242L${940+rng()*360} ${y}l0 ${rng()*6}Z`}/>})}
 <path fill="#040917" d="M99 281L423 416 858 325 913 267 905 161 428 135Z"/>
 <Wheel x={851} y={267} r={.811}/><Wheel x={509} y={324} r={1.023}/>
 <path fill="#07122a" d="M788 151L794 88 734 65 937 61 946 100 894 104 874 155Z"/><path fill="currentColor" d="M735 65L937 61 946 71 763 78Z"/><path fill="#366395" d="M812 91L876 91 861 123 820 120Z"/>
 <path d="M97 246L130 202 188 176 292 145 419 72Q459 51 531 52L659 63Q696 69 761 122L864 130 909 167 920 236 912 269 901 223Q885 175 850 178Q787 180 777 289L777 322 589 375 584 289Q567 182 486 213Q425 238 417 343L394 393 87 344 75 275Z" fill="url(#paint)" stroke="#051933" strokeWidth="5"/>
 <path fill="url(#pearl)" d="M97 246L130 202 188 176 292 145 467 151 539 181 481 207 391 302 75 275Z"/>
 <path d="M292 145L424 76Q460 60 573 76L617 84 490 165Z" fill="url(#glass)" stroke="#05254d" strokeWidth="5"/>
 <path fill="#7ec4fa" opacity=".64" d="M307 142L435 76 499 71 398 107 446 98 353 144Z M477 160L564 108 517 154Z"/>
 <path fill="#061126" d="M525 166L628 86Q647 73 674 84L755 135 734 156Z"/><path fill="url(#glass)" d="M553 154L630 94 657 91 668 149Z M674 94L742 137 682 147Z"/>
 <path fill="#defbff" d="M405 78Q457 43 601 59L688 74 630 72 516 66Z M304 151L204 180 329 169 481 176Z M598 177L761 151 884 150 833 157Z"/>
 <path fill="#071731" d="M297 150L371 158 209 230 143 216Z M414 162L442 166 303 242 284 241Z M194 180L227 176 187 198 151 198Z M363 199L459 188 405 219 335 224Z"/>
 <path fill="currentColor" d="M305 148L327 151 176 223 155 215Z M380 159L400 162 253 235 235 232Z"/>
 <path fill="#0c3463" d="M593 220L896 157 877 175Q789 159 768 285L760 319 590 370Z"/>
 <path fill="url(#paint)" d="M594 213L779 173 734 267 591 346Z"/>
 <path fill="#0a152c" d="M729 225L784 195 748 295 677 323Z M592 345L772 286 773 323 589 375Z"/>
 <path fill="currentColor" d="M582 366L778 307 778 314 582 375Z M889 172L908 175 913 194 897 191Z"/>
 <path fill="none" stroke="#93edff" strokeWidth="3" d="M415 306Q440 197 519 204Q581 202 590 292 M779 251Q801 161 861 175"/>
 <text fontSize="64" fontFamily="Russo One" fill="#051734" transform="translate(617 297) skewY(-15) skewX(-13)">{['07','31','86'][variant]}</text>
 <path d="M551 169L595 144 632 146 626 166 564 183Z" fill="#07162c"/><path fill="#d6f6ff" d="M576 155L595 144 632 146 626 155Z"/>
 <path fill="#07132a" d="M83 233L159 243 194 269 279 275 314 243 457 222 399 285 341 300 284 302 86 278Z"/>
 <path fill="#3678ab" d="M90 274L286 296 405 276 413 340 381 389 77 340Z"/>
 <path fill="#040c20" d="M66 340L86 319 104 286 295 310 323 361 334 307 410 292 395 368 417 377 407 399 74 362Z"/>
 <path fill="url(#mesh)" d="M104 334L125 295 275 312 302 361Z"/>
 <path fill="currentColor" d="M76 342L311 371 402 364 396 375 311 384 71 354Z M349 320L394 311 389 319 349 327Z M349 337L388 329 384 336 349 345Z"/>
 <path fill="#fff" stroke="currentColor" strokeWidth="5" d="M93 242L152 251 166 264 98 256Z M306 267L420 240 393 265 289 284Z"/>
 <path fill="#eaffff" d="M198 273L231 277 218 284 207 283Z"/>
 {[118,356].map((x,i)=><g key={x}><ellipse cx={x} cy={250+i*13} rx="114" ry="39" fill="url(#beam)" opacity=".74"/><ellipse cx={x} cy={250+i*13} rx="190" ry="3" fill="url(#beam)"/></g>)}
 {seq(245).map(i=>{const x=490+rng()*560,y=443-(x-490)*.17-rng()**3*(x-440)*.49;return <path key={i} d={`M${x} ${y}l${rng()*35} -${rng()*12} -${rng()*26} ${rng()*19}Z`} fill={i%3?'#e6fbff':color} opacity={rng()*.85}/>})}
 </g></svg>
});
export const Flurries=memo(function Flurries(){const rng=random(72);return <div className="flakes">{seq(88).map(i=><i key={i} style={{left:`${rng()*110}%`,top:`${rng()*124-24}%`,width:rng()*3+1,animationDelay:`-${rng()*6}s`,animationDuration:`${rng()*4+2}s`}}/>)}</div>});
