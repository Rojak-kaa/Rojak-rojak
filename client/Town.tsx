import type { Period } from './kitchenLighting'
import './town.css'

const ink = '#533242'
const cream = '#fff2bf'
const repeat = (count:number) => Array.from({length:count}, (_,i)=>i)

function Tree({x,y,s}:{x:number;y:number;s:number}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#295455" strokeWidth="5"><g className="town-tree">
    <ellipse cy="3" rx="54" ry="13" stroke="none" fill="#12424c" opacity=".2"/>
    <path d="M-10 0L-7 -65H7L10 0Z" fill="#bd7556"/>
    <path fill="var(--leaf)" d="M-27 -38C-88 -38 -78 -109 -48 -113C-46 -170 45 -178 49 -112C91 -102 76 -31 29 -39Q0 -20 -27 -38Z"/>
    <path d="M-49 -79Q-46 -95 -32 -96Q-25 -133 2 -131" fill="none" stroke="#efffa3" opacity=".45" strokeWidth="11" strokeLinecap="round"/>
    <circle cx="-11" cy="-62" r="8" fill="#ff8370" stroke="none"/><circle cx="32" cy="-96" r="10" fill="#ffbf55" stroke="none"/>
  </g></g>
}

export function Town({period}:{period:Period}) {
  const night = period === 'night'
  return <>
    <svg className="town-sky" aria-hidden="true" viewBox="0 0 600 160">
      {night && repeat(23).map(i=><path key={i} transform={`translate(${i*26} ${10+i*37%94})`} d="M0 -6L2 -2L6 0L2 2L0 6L-2 2L-6 0L-2 -2Z" fill={cream}/>)}
      <g transform="translate(158 57)">
        <circle r="49" fill="#ffed9d" opacity=".22"/>
        <circle r="37" fill={night?'#fff5be':'#ffda58'} stroke="#fff2b9" strokeWidth="4"/>
        <Smile x={0} y={1}/>
      </g>
      <g fill="#fffbec" opacity={night?.36:.85}>
        <path d="M24 96Q10 64 52 68Q77 14 110 64Q149 56 155 96Z"/>
        <path d="M397 84Q392 58 429 60Q447 10 485 51Q514 37 528 67Q557 65 560 84Z"/>
      </g>
      <g fill="var(--city)" stroke="var(--city)" strokeWidth="4" strokeLinejoin="round">
        {repeat(18).map(i=><rect key={i} x={63+i*27} width="24" y={85+i*17%40} height="74" rx="4"/>)}
        <path d="M272 89H340" strokeWidth="10"/>
        {[275,338].map(x=><g key={x} transform={`translate(${x} 0)`}>
          <path d="M-22 155V83H-18V62H-14V47H-8V36L0 18L8 36V47H14V62H18V83H22V155ZM0 23V6"/>
          {repeat(8).map(i=><path key={i} d={`M-${10+Math.min(i,3)*3} ${48+i*10}h${20+Math.min(i,3)*6}`} stroke="#ffe5a8" strokeWidth="3"/>)}
        </g>)}
      </g>
    </svg>
    <svg className="town-land" aria-hidden="true" viewBox="0 0 1200 700" preserveAspectRatio="none">
      <path fill="var(--leaf)" d="M0 140Q100 75 280 148Q405 54 601 145Q742 81 865 141Q1000 56 1200 126V700H0Z"/>
      <defs><linearGradient id="meadow" x2="0" y2="1">
        <stop stopColor="var(--grass)"/><stop offset="1" stopColor="var(--leaf)"/>
      </linearGradient></defs>
      <path fill="url(#meadow)" d="M0 223Q295 128 537 169Q860 117 1200 214V700H0Z"/>
      {repeat(140).map(i=><path key={i} transform={`translate(${(i*113)%1200} ${185+(i*73)%448})`} fill="none" stroke="#edffb4" strokeWidth="5" strokeLinecap="round" opacity=".43" d="M-4 -3l3 4m6 -5l-1 5"/>)}
      {[64,53].map(w=><g key={w} stroke={w===64?'#c98556':'var(--sand)'} strokeWidth={w} strokeLinecap="round" fill="none">
        <path className="wide-path" d="M228 274C250 426 538 358 600 530C655 356 950 406 965 267M170 560C350 708 498 479 600 530C729 479 877 687 1040 554M600 360V697"/>
        <path className="tall-path" d="M290 166Q227 254 600 294Q970 254 898 166M268 455Q274 544 600 536Q916 544 915 455M600 290V697"/>
      </g>)}
      <path d="M0 626Q151 666 314 639T610 643T900 644T1200 630V700H0Z" fill="var(--water)" stroke="#fff1be" strokeWidth="6"/>
      <g className="town-bridge">
      <path d="M520 697Q600 653 680 697V634Q600 579 520 634Z" fill="#ea995d" stroke={ink} strokeWidth="6"/>
      {[521,679].map(x=><g key={x}><path d={`M${x} 606v73`} stroke={ink} strokeWidth="12"/><circle cx={x} cy="610" r="14" fill="#ffe078" stroke={ink} strokeWidth="5"/></g>)}
      {repeat(3).map(i=><path key={i} transform={`translate(0 ${i*16})`} d="M530 650Q600 605 670 650" stroke="#b86143" fill="none" strokeWidth="4"/>)}
      </g>
      {repeat(21).filter(i=>i<9||i>11).map(i=><path key={i} d={`M${i*59} ${657+i*17%39}q14 6 30 0`} stroke="#aeffec" fill="none" strokeWidth="5" strokeLinecap="round"/>)}
      {[[0,227,1.35],[412,230,.68],[780,223,.65],[1190,220,1.3],[4,430,1],[1188,433,1],[410,543,.68],[789,540,.72],[39,704,1.35],[164,725,1],[1050,736,1],[1190,720,1.6]].map(([x,y,s])=><Tree key={x} x={x} y={y} s={s}/>)}
      {[[94,642],[196,670],[331,615],[473,505],[725,489],[914,625],[1100,640],[420,332],[775,324],[60,366],[1130,370]].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y}) scale(${i%3===0?1.5:1})`}>
        <g className="town-flower">
          {repeat(5).map(n=><circle key={n} transform={`rotate(${72*n})`} cy="-10" r="9" fill={i%2?'#ff817c':'#fff3bb'}/>)}
          <circle r="7" fill="#ffbd32"/>
        </g>
      </g>)}
    </svg>
  </>
}

function Smile({x,y}:{x:number;y:number}) {
  return <g transform={`translate(${x} ${y})`} stroke="none" fill={ink}>
    {[-1,1].map(s=><g key={s}>
      <ellipse cx={s*14} rx="3.3" ry="4.5"/>
      <ellipse cx={s*23} cy="6" rx="5" ry="3" fill="#ff937f"/>
    </g>)}
    <path d="M-5 4Q0 11 5 4" stroke={ink} strokeWidth="3" fill="none"/>
  </g>
}

function Sign({id}:{id:string}) {
  return <g className="food-sign" strokeWidth="4">
    {id==='chickenRice' ? <>
      <path fill="#ff6350" d="M133 25Q117 4 141 13Q153 -5 159 13Q184 7 168 28Z"/>
      <path fill="#fff8dd" d="M104 61Q100 19 149 19Q195 19 195 61Q195 84 150 84Q104 84 104 61Z"/>
      <Smile x={150} y={48}/><path fill="#ffa733" strokeWidth="2.5" d="M140 53Q150 43 160 53L150 61Z"/>
    </> : id==='hawker' ? <>
      <path d="M150 46L198 8M156 48L207 19" strokeWidth="7"/>
      <path fill="#ffc649" d="M102 47Q103 20 135 26Q155 4 167 29Q193 24 198 48Z"/>
      <circle cx="130" cy="32" r="17" fill="#fff9de"/><circle cx="130" cy="32" r="8" fill="#ffad30" stroke="none"/>
      <path fill="#e7ffed" d="M99 44H201Q191 85 150 85Q109 85 99 44Z"/>
      <path d="M104 49H196" stroke="#3ca59f"/><Smile x={150} y={62}/>
    </> : <>
      <path d="M174 35H189Q216 38 197 56L175 63" fill="none" strokeWidth="13"/>
      <path d="M174 35H189Q216 38 197 56L175 63" fill="none" stroke={cream} strokeWidth="6"/>
      <path fill={id==='mamak'?'#ffac48':'#fff7dc'} d="M108 28Q108 87 150 82Q192 86 192 28Z"/>
      <ellipse cx="150" cy="28" rx="42" ry="12" fill={id==='mamak'?'#bf6633':'#754334'}/>
      {id==='mamak' ? <path fill="#fff7d7" d="M109 30Q97 9 128 14Q136 -1 154 11Q186 3 190 28Q161 45 109 30Z"/> :
        <path d="M147 31C112 16 150 17 150 24C157 14 181 20 147 31" fill="#f7cc8e" stroke="none"/>}
      <Smile x={150} y={54}/>
    </>}
  </g>
}

function Pot({x}:{x:number}) {
  return <g transform={`translate(${x} 171)`} strokeWidth="3">
    <path fill="#62bd77" d="M0 8Q-44 -19 -13 -13Q-5 -48 8 -17Q47 -26 6 8Z"/>
    <path fill="#ef8352" d="M-15 0H15L11 20H-10Z"/><path d="M-15 5H15"/>
  </g>
}

const colors:Record<string,string[]> = {
  chickenRice:['#ff7961','#c34244','#ffce88'], mamak:['#35bfaa','#167780','#ffd25a'],
  hawker:['#ffba48','#de6540','#ff9660'], kopitiam:['#79d4bf','#2b9499','#ffe7b4'],
  profile:['#fb7964','#b8404a','#dc8b52']
}

export function Building({id}:{id:string}) {
  const [roof,shade,wall] = colors[id]
  const home = id==='profile'
  return <svg aria-hidden="true" viewBox="0 0 300 215" fill={cream} stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="150" cy="190" rx="142" ry="20" fill="#173c51" opacity=".27" stroke="none"/>
    <rect x="15" y="169" width="270" height="27" rx="14" fill="#c37b55"/>
    <rect x="15" y="164" width="270" height="24" rx="12"/>
    <rect x="44" y="73" width="212" height="102" rx="8" fill={wall}/>
    <path fill={shade} d="M34 87L57 44H243L266 87V101H34Z"/>
    {home ? <>
      <g transform="translate(212 8)" strokeWidth="3">
        <path d="M0 55V0" strokeWidth="5"/>
        <rect width="54" height="32" rx="3" fill="#fff8e2"/>
        {repeat(7).map(i=><rect key={i} y={i*4.5+1} x="1" width="52" height="2.3" fill="#ed4850" stroke="none"/>)}
        <path fill="#314888" stroke="none" d="M1 1H28V19H1Z"/>
        <path fill="#ffe573" stroke="none" d="M14 4a6 6 0 1 0 0 12a6.5 6.5 0 0 1 0 -12M20 4l2 4 4 2-4 1-2 5-2-5-4-1 4-2Z"/>
      </g>
      <path fill={wall} d="M73 96L150 29L227 96Z"/>
      <path fill={roof} d="M25 99L54 56H95L150 8L205 56H246L275 99H217L150 38L83 99Z"/>
      <path d="M83 99L150 38L217 99" fill="none" stroke={shade} strokeWidth="8"/>
      <path fill="#ffeb9a" d="M150 81C113 60 148 51 150 65C155 50 187 60 150 81Z"/>
      <rect x="125" y="100" width="50" height="71" rx="18" fill="#954f39"/>
      <circle cx="162" cy="137" r="4" fill="#ffce5d" strokeWidth="2"/>
      {[65,186].map(x=><g key={x}><rect x={x} y="107" width="48" height="42" rx="8" fill="var(--glass)"/>
        <path d={`M${x+24} 109v38M${x} 128h48`}/></g>)}
      {[0,1,2].map(i=><rect key={i} x={115-i*5} width={70+i*10} y={163+i*10} height="11" rx="3" fill="#ffce87" strokeWidth="3"/>)}
    </> : <>
      <rect x="60" y="99" width="180" height="65" rx="6" fill="var(--glass)"/>
      {[96,203].map(x=><path key={x} d={`M${x} 105v54`}/>)}
      <path d="M72 112l-6 9m20 -8l-17 24m158 -23l-12 19" stroke="#fff9dc" opacity=".6"/>
      <path fill={roof} d={id==='hawker'?'M22 88L68 49L150 22L232 49L278 88Z':id==='mamak'?'M27 88Q37 30 120 36H180Q263 30 273 88Z':'M24 88L49 39Q150 29 251 39L276 88Z'}/>
      <path d="M59 54L50 79M83 53L77 78M217 53L223 78M241 54L250 79" stroke={shade} strokeWidth="7"/>
      <rect x="24" y="77" width="252" height="15" rx="7" fill={shade}/>
      {id==='hawker' ? <g>
        <path d="M31 89Q150 130 269 89" fill="none"/>
        {repeat(10).map(i=><circle key={i} cx={42+i*24} cy={113-((i-4.5)**2)*.8} r="6" strokeWidth="2" fill={i%2?'#ff745d':'#fff59a'}/>)}
      </g> : repeat(9).map(i=><path key={i} d={`M${24+i*28} 85h28v10a14 14 0 0 1 -28 0Z`} fill={i%2?cream:roof} strokeWidth="3"/>)}
      <Sign id={id}/>
      <rect x="100" y="138" width="100" height="38" rx="6" fill={shade}/>
      <rect x="92" y="134" width="116" height="11" rx="5"/>
      <path d="M122 153v15m28 -15v15m28 -15v15" stroke={roof} strokeWidth="8"/>
      <g transform="translate(152 131)" strokeWidth="3">
        <path fill="#ffdfa1" d="M-23 3V-21L-10 -15Q0 -19 10 -15L23 -21V3Z"/>
        <g transform="translate(0 -8) scale(.56)"><Smile x={0} y={0}/></g>
      </g>
      {[54,246].map(x=><g key={x} strokeWidth="3">
        <path d={`M${x} 97v44`}/><ellipse cx={x} cy="120" rx="11" ry="14" fill={id==='chickenRice'?'#ff5743':'#ffd354'}/>
        <path d={`M${x-3} 114v8`} stroke="#fff6b0"/>
      </g>)}
      {[78,222].map(x=><g key={x} strokeWidth="3"><path d={`M${x-7} 169l-2 12m16 -12l2 12`}/><rect x={x-16} y="160" width="32" height="10" rx="5" fill={roof}/></g>)}
    </>}
    <Pot x={34}/><Pot x={266}/>
  </svg>
}
