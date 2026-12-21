import type {Driver} from './Match';

// Illustrated overhead view for devices with no accelerated 3D support.
export function motorcar(d:Driver){
 const id='car'+d.id,c=d.color,truck=d.car===2,armor=d.car===0;
 const left=(s:number)=>`<g transform="scale(1 ${s})">
 <path d="M-154 67Q-138 96 -76 87L65 84Q134 99 154 73L127 47H-112Z" fill="#081521"/>
 <path d="M-159 61L-124 80 100 78 146 70 112 54H-83Z" fill="#173751"/>
 <path d="M-83 79L58 78 91 84 -98 86Z" fill="${c}"/>
 <path d="M-82 62L-48 46 23 45 76 68Z" fill="#0a1a29"/>
 <path d="M-65 60L-40 49 8 50 53 63Z" fill="#456683"/>
 <path d="M29 57L47 86Q63 94 65 78L50 61Z" fill="#132039"/>
 <path d="M49 72L62 84 63 77 53 71Z" fill="${c}"/>
 <path d="M75 53Q107 71 161 47L151 70 116 79 77 72Z" fill="${c}"/>
 <path d="M89 65Q130 67 164 44L157 50 140 64Z" fill="#ffffff" opacity=".83"/>
 <path d="M162 23L140 60 147 70Q173 60 177 25Z" fill="#072237"/>
 <path d="M170 27L150 62 154 64 172 50Z" fill="#eaffff"/>
 <path d="M-161 29L-171 32 -164 67 -146 65Z" fill="#4f0c2c"/>
 <path data-stop="" d="M-166 31L-160 60 -151 60 -161 31Z" fill="#ff4243"/>
 <path d="M-188 26Q-180 62 -167 68L-170 55 -177 28Z" fill="#6c7a80"/>
 </g>`;
 return `<g transform="scale(.0104 .0109)">
 <defs>
 <linearGradient id="${id}paint" x2="0" y2="1"><stop stop-color="#0c2940"/><stop offset=".08" stop-color="${c}"/><stop offset=".16" stop-color="#efffff"/><stop offset=".31" stop-color="${c}"/><stop offset=".7" stop-color="${c}"/><stop offset=".92" stop-color="#113454"/><stop offset="1" stop-color="${c}"/></linearGradient>
 <linearGradient id="${id}glass" x2="1" y2=".6"><stop stop-color="#020c19"/><stop offset=".36" stop-color="#174569"/><stop offset=".42" stop-color="#426b82"/><stop offset=".46" stop-color="#0c2944"/><stop offset="1" stop-color="#031122"/></linearGradient>
 </defs>
 <path d="M-163 -66Q-122 -92 -76 -76L65 -75Q125 -90 164 -61Q194 -21 175 47Q171 72 123 80L-107 80Q-161 84 -174 54L-176 -46Z" fill="url(#${id}paint)" stroke="#071124" stroke-width="8"/>
 ${left(1)}${left(-1)}
 <path d="M-124 -58L-68 -60 -62 60 -124 58Q-138 10 -124 -58Z" fill="url(#${id}glass)"/>
 <path d="M-68 -53Q-25 -44 19 -51L31 49Q-32 44 -69 51Z" fill="url(#${id}paint)"/>
 <path d="M-69 -16H161V16H-69Z" fill="#0c223b" opacity=".94"/><path d="M-69 -3H161V3H-69Z" fill="${c}"/>
 <path d="M18 -52L70 -61Q93 0 70 61L18 52Q33 0 18 -52Z" fill="url(#${id}glass)" stroke="#061326" stroke-width="5"/>
 <path d="M27 -47L67 -55 72 -36 31 -19Z" fill="#83b8d3" opacity=".5"/>
 <path d="M89 -48L141 -35 116 -28 95 -31ZM89 48L141 35 116 28 95 31Z" fill="#123247"/>
 <path d="M-178 -30L-180 30 -161 21 -161 -21Z" fill="#030c1d"/>
 ${truck?`<rect x="-159" y="-62" width="102" height="124" rx="7" fill="#2c455a" stroke="#cad9e0" stroke-width="6"/>${Array.from({length:7},(_,i)=>`<path d="M-151 ${i*16-48}h84" stroke="#142435" stroke-width="7"/>`).join('')}<path d="M-58 -61V61" stroke="#ccd7db" stroke-width="9"/>`:`<path stroke="#193347" stroke-width="12" d="M-116 -48H-146M-116 48H-146"/><path fill="#08172b" d="M-159 -85L-139 -86 -137 -63 -144 -55 -144 55 -137 63 -139 86 -159 85Z"/><path d="M-151 -80V80" stroke="${c}" stroke-width="4"/>`}
 ${armor?`<path d="M-74 -58L20 54M-74 58L20 -54M-83 -65V65M89 -65V65M-129 -68H69M-129 68H69" stroke="#324253" stroke-width="9"/><path d="M-74 -58L20 54M-74 58L20 -54" stroke="#97adba" stroke-width="3"/>`:''}
 </g>`;
}
