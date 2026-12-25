import { memo, type RefObject } from 'react'
import villageArt from './assets/village.png'
import marketArt from './assets/village-market.png'

// Four connected districts on a single wheel. The market quadrants include
// both shared roadside shops, so each shop rolls continuously across the rim.
export const VillageGlobe = memo(function VillageGlobe({wheel,bank}: {
  wheel: RefObject<SVGGElement | null>
  bank: RefObject<SVGGElement | null>
}) {
  return <svg className="village-globe" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <radialGradient id="horizon">
        <stop offset=".88" stopColor="white"/>
        <stop offset="1" stopColor="black"/>
      </radialGradient>
      <mask id="planet" maskUnits="userSpaceOnUse" x="-100" y="0" width="1800" height="1800">
        <circle cx="800" cy="900" r="862" fill="url(#horizon)"/>
      </mask>
      <radialGradient id="foreground">
        <stop offset=".78" stopColor="white"/>
        <stop offset="1" stopColor="black"/>
      </radialGradient>
      <mask id="bridge-bank" maskUnits="userSpaceOnUse" x="280" y="380" width="1040" height="1040">
        <circle cx="800" cy="900" r="510" fill="url(#foreground)"/>
      </mask>
      <linearGradient id="west" gradientUnits="userSpaceOnUse" x1="800" y1="900" x2="500" y2="1080">
        <stop offset="0" stopColor="white"/><stop offset=".12" stopColor="black"/>
      </linearGradient>
      <linearGradient id="east" href="#west" x2="1100"/>
      <mask id="district">
        <path d="M0 0H800V900H0Z" fill="url(#west)"/>
        <path d="M800 0H1600V900H800Z" fill="url(#east)"/>
      </mask>
    </defs>
    <g mask="url(#planet)">
      <g ref={wheel} style={{transformOrigin:'800px 900px'}}>
        {[0,180].map(angle => <g key={angle} transform={'rotate('+angle+' 800 900)'}>
          <image href={marketArt} width="1600" height="900" transform="rotate(90 800 900)" preserveAspectRatio="none"/>
        </g>)}
        {[0,180].map(angle => <image key={angle} href={villageArt} width="1600" height="900"
          transform={'rotate('+angle+' 800 900)'} mask="url(#district)" preserveAspectRatio="none"/>)}
      </g>
    </g>
    <g ref={bank} mask="url(#bridge-bank)">
      <image href={marketArt} width="1600" height="900" preserveAspectRatio="none"/>
      <image href={marketArt} width="1600" height="900" transform="translate(0 1798) scale(1 -1)" preserveAspectRatio="none"/>
    </g>
  </svg>
})
