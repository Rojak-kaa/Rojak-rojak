import { useRef } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import { furniture, paints } from '../shared/home.mjs'
import type { Home, Point } from '../shared/home.mjs'
import { t } from './i18n'

const art: Record<string, ReactNode> = {
 wardrobe: <g transform="translate(-174 -557)" stroke="#56241c" strokeWidth="7" strokeLinejoin="round">
 <path fill="#763522" d="M40 195H307V557H40Z"/>
 <path fill="url(#wood)" d="M22 199V173Q91 179 174 144Q257 179 326 173V199Z"/>
 <use href="#panel" x="48" y="207"/><use href="#panel" x="178" y="207"/>
 <path fill="url(#wood)" d="M32 510H315V546H32Z"/>
 <circle cx="159" cy="370" r="8" fill="#ffc963"/><circle cx="189" cy="370" r="8" fill="#ffc963"/>
 </g>,
 desk: <g transform="translate(-736 -573)" stroke="#56241c" strokeWidth="7" strokeLinejoin="round"><ellipse cx="736" cy="303" rx="105" ry="134" fill="#e79849"/>
 <ellipse cx="736" cy="303" rx="92" ry="122" fill="url(#glass)"/>
 <path stroke="#fff" opacity=".55" strokeWidth="12" d="M675 295 754 216M674 333 786 221"/>
 <path fill="#9f4e2b" d="M611 433H864V557H835L824 462H651L640 557H611Z"/>
 <rect x="598" y="408" width="277" height="38" rx="10" fill="url(#wood)"/>
 <path fill="#ff8c93" d="M634 366H674V407H634ZM645 345H663V366H645Z"/>
 <path fill="#f7bf69" d="M689 383H714V407H689ZM804 374H832V407H804Z"/>
 <path fill="#df4a56" d="M810 372V345L826 336V372Z"/>
 <path fill="#96462b" d="M690 520H775V573H760L753 535H711L705 573H690Z"/>
 <rect x="671" y="489" width="122" height="38" rx="18" fill="#d34b48"/>
</g>
,
 palm: <g stroke="#114837" strokeWidth="5">
   {[-58,-31,0,31,58].map(angle => <path key={angle} transform={'translate(0 -56) rotate('+angle+')'} fill={angle%2 ? '#60aa4f':'#a7ce58'} d="M0 0Q-41-48 0-104Q41-48 0 0Z"/>)}
   <path fill="#dd6a32" stroke="#713222" d="M-44-68H44L30 0H-30Z"/><path stroke="#ffe499" d="M-40-50H40M-35-35H35"/>
 </g>,
 seat: <g stroke="#532119" strokeWidth="7"><path fill="#924425" d="M-57-60H57V0H43L35-34H-35L-43 0H-57Z"/><rect x="-73" y="-86" width="146" height="53" rx="23" fill="#c63f53"/><path stroke="#ffdb70" fill="none" d="M-61-53l20-16 20 16 20-16 20 16 20-16 20 16"/></g>,
 lantern: <g stroke="#7e311c" strokeWidth="6"><path d="M0-700V0" stroke="#fab849"/><ellipse cy="-72" rx="53" ry="59" fill="#c73430"/><ellipse cy="-72" rx="26" ry="59" fill="#ff6844"/><path d="M-24-128H24M-24-17H24M0-111V-31" stroke="#ffdb70" strokeWidth="10"/></g>,
 radio: <g stroke="#532119" strokeWidth="6"><path fill="none" d="M-40-80V-109H40V-80"/><rect x="-72" y="-85" width="144" height="85" rx="14" fill="#eeaa60"/><circle cx="-28" cy="-43" r="31" fill="#134942"/><path d="M16-63H56" strokeWidth="13"/><circle cx="35" cy="-30" r="12" fill="#fff2b7"/></g>
}

type Props = { home: Home; owned: string[]; area: string; brush: number | null; change: (home: Home) => void; open: (area: string) => void; children: ReactNode }
export function RoomScene({home, owned, area, brush, change, open, children}: Props) {
 const drag = useRef<{id:string; dx:number; dy:number; pointer:number} | null>(null)
 const editing = area === 'Decorate'
 const painting = editing && brush !== null
 const pos = (id: string) => home.positions[id] ?? furniture[id]
 const clamp = (x:number, lo:number, hi:number) => Math.min(hi, Math.max(lo, Math.round(x)))
 function point(e: PointerEvent<SVGSVGElement>): Point {
   const rect = e.currentTarget.getBoundingClientRect()
   return {x:clamp((e.clientX-rect.left)*900/rect.width,0,900),y:clamp((e.clientY-rect.top)*700/rect.height,0,700)}
 }
 function begin(e: PointerEvent<SVGSVGElement>) {
   if (!editing || drag.current) return
   const p = point(e)
   const id = (e.target as Element).closest('[data-piece]')?.getAttribute('data-piece')
   if (painting) {
     if (p.y>475 || home.strokes.length>=60) return
     change({...home, strokes:[...home.strokes,{color:brush,points:[p]}]})
     drag.current={id:'', dx:0,dy:0,pointer:e.pointerId}
   } else if (id) {
     drag.current={id,dx:p.x-pos(id).x,dy:p.y-pos(id).y,pointer:e.pointerId}
   } else return
   e.currentTarget.setPointerCapture(e.pointerId)
 }
 function move(e: PointerEvent<SVGSVGElement>) {
   if (!drag.current || drag.current.pointer !== e.pointerId) return
   const {id,dx,dy} = drag.current
   const p = point(e)
   if (!id) {
     const stroke = home.strokes.at(-1)
     if (!stroke || stroke.points.length>=160 || p.y>475) return
     change({...home, strokes:[...home.strokes.slice(0,-1),{...stroke,points:[...stroke.points,p]}]})
   } else {
     const margin = id==='wardrobe'?160:id==='desk'?145:80
     const position = {x:clamp(p.x-dx,margin,900-margin),y:clamp(p.y-dy,id==='lantern'?140:490,id==='lantern'?460:665)}
     change({...home, positions:{...home.positions,[id]:position}})
   }
 }
 return <div className="kampung"><div className="interior">
 <svg onPointerDown={begin} onPointerMove={move} onLostPointerCapture={e => { if (drag.current?.pointer === e.pointerId) drag.current=null }} style={{touchAction:editing?'none':'auto',cursor:painting?'crosshair':'auto'}} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700">
<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#223568"/><stop offset=".48" stopColor="#b06893"/><stop offset=".8" stopColor="#ffa865"/></linearGradient>
 <linearGradient id="wood" x2="0" y2="1"><stop stopColor="#dc884c"/><stop offset="1" stopColor="#833720"/></linearGradient>
 <linearGradient id="glass" x2=".7" y2="1"><stop stopColor="#8ac6ce"/><stop offset=".55" stopColor="#fff8de"/><stop offset="1" stopColor="#daa7a0"/></linearGradient>
 <pattern id="wall" width="45" height="80" patternUnits="userSpaceOnUse"><path fill={paints[home.wall]} d="M0 0H45V80H0Z"/><path stroke="#114639" strokeWidth="4" d="M0 0V80"/><path stroke="#367368" strokeWidth="3" d="M5 0V80"/></pattern>
 <pattern id="tiles" width="48" height="42" patternUnits="userSpaceOnUse"><path fill="#783122" d="M0 0H48V42H0Z"/><path fill="#e49252" d="M0 21 24 2 48 21 24 40Z"/><path fill="#ffda8b" d="M10 21 24 12 38 21 24 30Z"/></pattern>
 <g id="panel" stroke="#652e22" strokeWidth="6">
  <rect width="121" height="296" rx="8" fill="url(#wood)"/>
  <rect x="14" y="14" width="93" height="266" rx="44" fill="#135046" stroke="#f7b45e"/>
  <path d="M60 50V240M33 108 60 76 87 108 60 141ZM33 182 60 150 87 182 60 215Z" fill="#269180" stroke="#ecc37b" strokeWidth="3"/>
  <circle cx="60" cy="146" r="12" fill="#ffc76a"/>
 </g>
 <g id="light"><path stroke="#49241f" strokeWidth="5" d="M0 0V90"/><circle cy="113" r="75" fill="#ffbd5a" opacity=".12"/><path d="M-30 94Q0 70 30 94L24 142H-24Z" fill="#ffb54a" stroke="#8a3820" strokeWidth="6"/><path d="M-12 94H12L9 137H-9Z" fill="#fff7ae"/></g>
</defs>
<path fill="url(#wall)" d="M0 0H900V700H0Z"/>
<path fill="url(#wood)" d="M0 479H900V700H0Z"/>
<path stroke="#793622" strokeWidth="5" opacity=".55" d="M0 520H900M0 577H900M0 650H900M200 479 0 700M350 479 270 700M550 479 630 700M700 479 900 700"/>
<path stroke="#55251c" strokeWidth="16" d="M0 475H900M0 51H900"/>
<path fill="url(#tiles)" d="M0 0H900V42H0Z"/>
<path fill="url(#sky)" stroke="#5b2a20" strokeWidth="24" d="M312 395V195a138 130 0 0 1 276 0V395Z"/>
<circle cx="494" cy="185" r="37" fill="#ffedac"/>
<path fill="#384469" d="M312 330Q380 240 455 328Q520 258 588 310V395H312Z"/>
<path fill="#153f42" d="M312 365Q345 320 390 346L407 268H422V325H440V284H468V352H500L511 248 522 352 537 248 550 348 588 320V395H312Z"/>
<path stroke="#78371e" strokeWidth="12" d="M450 70V399M309 225H591M293 399H607"/>
<path stroke="#ffc97a" strokeWidth="4" d="M293 390H607M315 218H585"/>
{home.strokes.map((s,i)=><polyline key={i} points={(s.points.length === 1 ? [s.points[0],s.points[0]] : s.points).map(p=>p.x+','+p.y).join(' ')} fill="none" stroke={paints[s.color]} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/>)}
<use href="#light" x="174"/><use href="#light" x="737"/>
<ellipse cx="450" cy="589" rx="278" ry="89" fill="#763523"/>
<ellipse cx="450" cy="581" rx="273" ry="85" fill="#a43532" stroke="#ffcf77" strokeWidth="7"/>
<ellipse cx="450" cy="581" rx="241" ry="68" fill="#177268" stroke="#ffcf77" strokeWidth="10" strokeDasharray="8 8"/>
<ellipse cx="450" cy="580" rx="215" ry="56" fill="#16574c" stroke="#f9ba6a" strokeWidth="3"/>

 {!painting && ['wardrobe','desk',...owned].sort((a,b)=>pos(a).y-pos(b).y).map(id =>
   <g key={id} data-piece={id} transform={'translate('+pos(id).x+' '+pos(id).y+')'} style={{cursor:editing?'grab':'inherit'}}>{art[id]}</g>)}
 </svg>
 {!editing && <>{children}
 {['wardrobe','desk'].map(id => <button type="button" key={id} style={{left:(pos(id).x/9-16)+'%',top:(pos(id).y-410)/7+'%'}} aria-pressed={area === furniture[id].name} onClick={() => open(furniture[id].name)}><span>{t(furniture[id].name)}</span></button>)}</>}
 </div></div>
}
