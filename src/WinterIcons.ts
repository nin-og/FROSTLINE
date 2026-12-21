import type {Landmark} from './Winter';
import {skies} from './SnowArt';
const repeat=(n:number,fn:(i:number)=>string)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export function pineIcon(day:number,lit:boolean){
 const night=day===2,p=skies[day]!;
 return `<g stroke-linejoin="round"><path d="M-5 0L-4 -24H5L6 0Z" fill="#623440"/>
 ${repeat(4,i=>`<g transform="translate(0 ${-7-i*15}) scale(${1-i*.146})">
 <path fill="${p.forest}" stroke="#092f43" stroke-width="1.4" d="M0 -44Q-14 -16 -32 -6L-24 -6 -31 0 -16 -2 -10 3 0 0 13 4 18 -2 31 0 24 -8 30 -6Q13 -23 0 -44Z"/>
 <path fill="${night?'#70a9d4':'#e4f4ff'}" d="M0 -45L-30 -7 -22 -9Q-18 -4 -12 -12Q-1 1 6 -10Q17 -6 16 -12L28 -8Z"/>
 <path fill="${night?'#c4ebff':'white'}" d="M0 -45L-30 -7 -18 -14 -12 -13 -1 -23 3 -14 11 -17Z"/>
 ${lit?`<path fill="none" stroke="#ffba36" stroke-width="1.55" d="M-22 -16Q-9 0 22 -12"/>
 ${repeat(6,j=>`<circle cx="${-20+8*j}" cy="${-7-(j-2.6)**2*.9}" r="3.1" fill="${['#ffd047','#f32e54','#42fff0'][(j+i)%3]}"/><circle cx="${-21+8*j}" cy="${-8-(j-2.6)**2*.9}" r="1" fill="white"/>`)}`:''}</g>`)}
 ${lit?'<path fill="#ffd443" stroke="#fff6bb" stroke-width="1.25" d="M0 -91L3 -84 10 -83 5 -78 6 -71 0 -74 -6 -71 -5 -78 -10 -83 -3 -84Z"/>':''}</g>`;
}
export function cabinIcon(day:number,candy:boolean){
 const p=skies[day]!,snow=day===2?'#bde3ff':'#f6ffff';
 return `<g stroke-linejoin="round"><path fill="#48233a" d="M-45 -3V-47L5 -78 47 -43V-8L-5 3Z"/>
 <path fill="${candy?'#b64b2e':'#83503b'}" d="M-45 -3V-47L-17 -70 12 -34V2Z"/>
 <path fill="#663044" d="M-2 -45L-25 -72 20 -79 48 -40Z"/>
 <path fill="#50749f" d="M-55 -35L-19 -82 21 -87 54 -42 10 -32 -18 -69Z"/>
 <path fill="${snow}" d="M-55 -41L-22 -85 19 -89 55 -46Q48 -39 42 -44Q34 -34 27 -41L12 -35 -19 -74 -48 -36Z"/>
 <path fill="#bd563a" d="M18 -68V-93L28 -94V-65Z"/><path fill="${snow}" d="M15 -89V-96L31 -97V-91Z"/>
 <path d="M-27 -1V-28Q-19 -35 -11 -28V0Z" fill="#331c38"/><circle cx="-19" cy="-44" r="7" fill="${p.windows}" stroke="#392030" stroke-width="2"/>
 ${repeat(3,i=>`<rect x="${i*11+15}" y="${-28-i*2}" width="7" height="14" fill="${p.windows}"/><path stroke="${snow}" stroke-width="2.3" d="M${i*11+14} ${-13-i*2}h9"/>`)}
 ${candy?`<path stroke="#fff3db" stroke-width="5" fill="none" d="M-41 -3V-43M6 0V-41M-53 -36L-19 -78 12 -36"/><path stroke="#ec2842" stroke-width="5" stroke-dasharray="5 5" fill="none" d="M-41 -3V-43M6 0V-41M-53 -36L-19 -78 12 -36"/>`:''}</g>`;
}
export function landmarkIcon(kind:Landmark['kind'],day:number){
 if(kind==='pine'||kind==='tree')return pineIcon(day,kind==='tree');
 if(kind==='chalet'||kind==='house')return cabinIcon(day,kind==='house');
 if(kind==='mountain'||kind==='hill'||kind==='plateau'){
  const p=skies[day]!;
  return `<path fill="${p.shade}" d="M-48 0L-14 -56 4 -34 24 -64 50 0Z"/><path fill="${p.light}" d="M-14 -56L-26 -24 -10 -28 4 -34 -2 -44ZM24 -64L12 -32 28 -36 38 -20Z"/>`;
 }
 if(kind==='cane')return '<path d="M-10 0V-54C-10 -83 22 -77 21 -56" fill="none" stroke="#fff" stroke-width="12"/><path d="M-10 0V-54C-10 -83 22 -77 21 -56" fill="none" stroke="#f52446" stroke-width="12" stroke-dasharray="10 10"/>';
 return '<path stroke="#683739" stroke-width="4" d="M-32 -36L0 -21 32 -36"/><circle cy="-17" r="21" fill="#cbe6ff"/><circle cx="-3" cy="-20" r="17" fill="white"/><path d="M-17 -32H16" stroke="#dc2445" stroke-width="8"/><circle cy="-49" r="16" fill="#fff"/><path fill="#201835" d="M-19 -57V-62H-11V-79H11V-62H19V-57Z"/><circle cy="-49" cx="-7" r="2.5"/><circle cy="-49" cx="7" r="2.5"/><path fill="#fb5922" d="M0 -48L14 -42 -1 -42Z"/>';
}
export function holidayDriver(color:string){return `<g transform="scale(.01)" stroke-linejoin="round">
 ${[-1,1].map(s=>`<g transform="translate(0 ${s*49})"><path d="M-20 -28L104 -29M-20 28H104" stroke="#743345" stroke-width="6"/>
 <ellipse cx="69" rx="58" ry="31" fill="#773421" stroke="#401c22" stroke-width="5"/><ellipse cx="71" cy="-4" rx="49" ry="23" fill="#b76533"/>
 <path d="M74 -31V31" stroke="#dc1644" stroke-width="14"/><circle cx="74" r="9" fill="#ffc328"/>
 <path d="M105 0L130 -45 118 -63 136 -51 160 -66M105 0L131 44 118 64 135 52 160 65M140 -51L144 -70M140 51L144 70" stroke="#582d20" stroke-width="8" fill="none"/>
 <ellipse cx="131" rx="41" ry="28" fill="#a8592c" stroke="#63271b" stroke-width="3"/><ellipse cx="160" rx="19" ry="20" fill="#f5c78c"/><circle cx="177" r="10" fill="#ff133b"/></g>`).join('')}
 <path d="M-182 -91H-22Q15 -91 11 -69M-182 91H-22Q15 91 11 69" fill="none" stroke="#ffc536" stroke-width="13"/>
 <rect x="-178" y="-80" width="167" height="160" rx="18" fill="#881331" stroke="#441634" stroke-width="7"/>
 <rect x="-178" y="-80" width="167" height="160" rx="18" fill="none" stroke="${color}" stroke-width="18"/>
 <path d="M-154 -56H-91V52H-154Z" fill="${color}"/><path d="M-154 -3H-91M-122 -56V52" stroke="#ffcd58" stroke-width="11"/>
 <circle cx="-62" r="43" fill="white"/><circle cx="-68" r="35" fill="#e81a40"/><circle cx="-91" cy="-18" r="15" fill="white"/></g>`}
export function giftIcon(color:string){return `<rect x="-.49" y="-.49" width=".98" height=".98" fill="${color}" stroke="#2b2046" stroke-width=".07"/><path stroke="#ffe584" stroke-width=".17" d="M-.48 0H.48M0 -.48V.48"/><circle r=".17" fill="#ffb82d"/>`}
