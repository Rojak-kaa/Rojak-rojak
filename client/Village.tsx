import { useLayoutEffect, useRef, useState } from 'react'
import { SHOPS } from '../shared/kitchen.mjs'
import type { Outfit } from '../shared/profile.mjs'
import { drawEcoWalk, portraitSource, walkHem, tintEcoPortrait } from './ecoPortrait'
import { t } from './i18n'
import { VillageGlobe } from './VillageGlobe'

import { advance, feet, market as farSide, pickRoad, village, type Gate, type Location } from './villageRoads'

type Props = {
  outfit: Outfit
  night: boolean
  paused: boolean
  openProfile: () => void
  enter: (shop: string) => void
}

const directions: Record<string, Gate> = {
  w:'top', a:'left', s:'bridge', d:'right',
  arrowup:'top', arrowleft:'left', arrowdown:'bridge', arrowright:'right'
}
const center: Location = {gate:'top', distance:0}
type Goal = Location & { action?: 'turn' | 'enter' }

// Rotate in the globe's 1600 × 900 coordinate system, including on tall screens.
function project([x,y]: [number,number], angle: number): [number,number] {
  const c = Math.cos(angle), s = Math.sin(angle)
  return [50+(x-50)*c-(y-100)*s*9/16,100+(x-50)*s*16/9+(y-100)*c]
}

export default function Village({outfit, night, paused, openProfile, enter}: Props) {
  const [market, setMarket] = useState(false)
  const wheel = useRef<SVGGElement>(null)
  const bank = useRef<SVGGElement>(null)
  const doors = useRef<HTMLDivElement>(null)
  const camera = useRef(0)
  const rotation = useRef(0)
  const swipe = useRef<{x:number; y:number} | null>(null)
  const suppressTap = useRef(false)
  const chef = useRef<HTMLButtonElement>(null)
  const sprite = useRef<HTMLCanvasElement>(null)
  const position = useRef<Location>(center)
  const roads = useRef(village)
  const goal = useRef<Goal | undefined>(undefined)
  const roll = useRef<{gate: Gate; progress: number; automatic: boolean} | null>(null)
  const drag = useRef((delta: number) => {})
  const startWalk = useRef(() => {})
  const shops = market ? {top:'hawker', left:'mamak', right:'kopitiam'}
    : {top:'chickenRice', left:'kopitiam', right:'mamak'}
  const destinations = useRef({shops, enter})
  destinations.current = {shops, enter}


  function visit(gate: Gate) {
    if (roll.current || paused) return
    goal.current = {gate, distance:roads.current[gate].length, action:gate === 'bridge' ? 'turn' : 'enter'}
  }

  useLayoutEffect(() => {
    const globe = wheel.current!
    const entrances = doors.current!
    const crossing = bank.current!
    const context = sprite.current!.getContext('2d')!
    const actor = chef.current!
    const image = new Image()
    const hem = walkHem(outfit)
    const keys = new Set<string>()
    let portrait: HTMLCanvasElement | undefined
    let frame = 0, last = 0, phase = 0
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    function follow(location: Location, map = roads.current) {
      if (reduced || location.gate === 'bridge') return 0
      const [x,y] = feet(map,location)
      return -.81*Math.atan2((x-50)*16/9,100-y)
    }
    function draw(walking: boolean, point?: [number,number]) {
      const location = position.current
      const offset = follow(location)
      if (!point) setAngle(rotation.current + offset*180/Math.PI,offset)
      const [x,y] = point ?? project(feet(roads.current,location),offset)
      actor.style.left = x + '%'
      actor.style.top = y + '%'
      actor.style.height = (15 + y * .11) + '%'
      if (portrait) drawEcoWalk(context, portrait, phase, walking && !reduced ? 1 : 0, hem)
    }
    function setAngle(angle: number, offset: number) {
      camera.current = offset
      globe.style.transform = 'rotate('+angle+'deg)'
      const ratio = world.clientWidth / world.clientHeight
      const c = Math.cos(offset), s = Math.sin(offset)
      entrances.style.transform = 'matrix('+[c,s*16/9/ratio,-s*ratio*9/16,c,0,0]+')'
      crossing.setAttribute('transform','rotate('+(offset*180/Math.PI)+' 800 900)')
    }
    let doorTime = 0
    const world = actor.parentElement!
    function paintTurn(walking: boolean) {
      const motion = roll.current!
      const {gate,progress:t} = motion
      const next = roads.current === village ? farSide : village
      const entry = gate === 'left' ? 'right' : gate === 'right' ? 'left' : 'bridge'
      const target: Location = {gate:entry,distance:next[entry].length}
      const a = follow(position.current)
      const b = follow(target,next)
      const [x,y] = project(feet(roads.current,position.current),a)
      const [endX,endY] = project(feet(next,target),b)
      const offset = a+(b-a)*t
      setAngle(rotation.current + (gate === 'right' ? -90 : 90)*t + offset*180/Math.PI,offset)
      const radius = Math.hypot((x-50)*16/9,100-y)
      const endRadius = Math.hypot((endX-50)*16/9,100-endY)
      const startAngle = Math.atan2((x-50)*16/9,100-y)
      const endAngle = Math.atan2((endX-50)*16/9,100-endY)
      const angle = startAngle+(endAngle-startAngle)*t
      const r = radius+(endRadius-radius)*t
      if (gate === 'bridge') draw(walking,[x,y-4*Math.sin(Math.PI*t)])
      else draw(walking,[50+Math.sin(angle)*r*9/16,100-Math.cos(angle)*r])
    }
    function beginTurn(gate: Gate, automatic = false) {
      roll.current = {gate,progress:0,automatic}
      world.classList.add('rolling')
      goal.current = undefined
    }
    function rotateBy(amount: number) {
      const motion = roll.current!
      const {gate,automatic} = motion
      motion.progress = Math.max(0,Math.min(1,motion.progress+amount))
      paintTurn(true)
      if (motion.progress > 0 && motion.progress < 1) return
      if (motion.progress === 1) {
        rotation.current = (rotation.current+(gate === 'right' ? -90 : 90))%360
        roads.current = roads.current === village ? farSide : village
        setMarket(roads.current === farSide)
        const entry = gate === 'left' ? 'right' : gate === 'right' ? 'left' : 'bridge'
        position.current = {gate:entry,distance:roads.current[entry].length}
        if (automatic && gate === 'bridge') goal.current = {gate:'top',distance:roads.current.top.length,action:'enter'}
        if (gate === 'bridge') keys.clear()
      }
      roll.current = null
      world.classList.remove('rolling')
      doorTime = 0
      draw(false)
    }
    // Drag distance pays for the road to the rim first, then turns the wheel.
    drag.current = delta => {
      if (paused || !delta) return
      keys.clear()
      goal.current = undefined
      const gate = delta < 0 ? 'right' : 'left'
      context.canvas.style.transform = delta > 0 ? 'scaleX(-1)' : ''
      phase += Math.abs(delta)*.38
      if (!roll.current) {
        const target = {gate,distance:roads.current[gate].length} as Location
        const from = position.current
        const remaining = target.distance + (from.gate === gate ? -from.distance : from.distance)
        const extra = Math.abs(delta)-remaining
        position.current = extra >= 0 ? target : from.gate !== gate && Math.abs(delta) > from.distance
          ? {gate,distance:Math.abs(delta)-from.distance}
          : advance(from,target,Math.abs(delta))
        draw(true)
        if (extra > 0) {
          beginTurn(gate)
          rotateBy(extra/85)
        }
      } else {
        roll.current.automatic = false
        rotateBy(delta*(roll.current.gate === 'right' ? -1 : 1)/85)
      }
      start()
    }
    let ramp = 0
    function tick(now: number) {
      frame = 0
      const elapsed = Math.min(50,now-last)
      const step = elapsed * .031
      last = now
      const key = Array.from(keys).pop()
      const gate = key && directions[key]
      if (swipe.current && suppressTap.current && !gate) return
      if (roll.current) {
        const motion = roll.current
        if (!gate && !motion.automatic) {
          ramp = 0
          return paintTurn(false)
        }
        const forward = !gate || gate === motion.gate || (gate === 'bridge' && motion.gate !== 'bridge')
        ramp = Math.min(1,ramp+elapsed/320)
        phase += elapsed*.013
        rotateBy(reduced && motion.automatic ? 1 : (forward ? 1 : -1)*elapsed*ramp/2450)
        if (keys.size || goal.current || roll.current?.automatic) frame = requestAnimationFrame(tick)
        return
      }
      const target: Goal | undefined = gate
        ? {gate,distance:roads.current[gate].length,action:gate === 'bridge' ? 'turn' : 'enter'}
        : goal.current
      if (!target) {
        draw(false)
        const here = position.current
        if (!suppressTap.current && here.gate !== 'bridge' && here.distance >= roads.current[here.gate].length-2) {
          destinations.current.enter(destinations.current.shops[here.gate])
        }
        return
      }
      const [x] = feet(roads.current,position.current)
      position.current = advance(position.current,target,reduced && !key ? Infinity : step)
      const dx = feet(roads.current,position.current)[0]-x
      if (dx) context.canvas.style.transform = dx < 0 ? 'scaleX(-1)' : ''
      phase += step * .48
      const reached = position.current === target
      draw(!reached)
      if (!reached) {
        doorTime = 0
        frame = requestAnimationFrame(tick)
        return
      }
      goal.current = undefined
      if (target.action === 'turn') {
        beginTurn(target.gate,!key)
        return start()
      }
      if (key && (gate === 'left' || gate === 'right')) {
        // Stop at the door to order, or keep walking past it to roll the globe.
        doorTime ||= now
        if (now-doorTime >= 180) beginTurn(gate)
        frame = requestAnimationFrame(tick)
      } else if (target.gate !== 'bridge' && target.distance >= roads.current[target.gate].length-2) {
        destinations.current.enter(destinations.current.shops[target.gate])
      }
    }
    function start() {
      if (!frame && !paused) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    function keyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase()
      if (paused || event.ctrlKey || event.metaKey || event.altKey || !Object.hasOwn(directions,key)) return
      event.preventDefault()
      if (event.repeat) return
      suppressTap.current = false
      if (roll.current) roll.current.automatic = false
      ramp = 0
      doorTime = 0
      goal.current = undefined
      keys.add(key)
      start()
    }
    function keyUp(event: KeyboardEvent) { keys.delete(event.key.toLowerCase()) }
    function blur() { keys.clear(); if (roll.current) roll.current.automatic=false }
    image.onload = () => { portrait = tintEcoPortrait(image, outfit); if (roll.current) paintTurn(false); else draw(false) }
    image.src = portraitSource(outfit)
    const resize = new ResizeObserver(() => roll.current ? paintTurn(false) : draw(false))
    resize.observe(world)
    startWalk.current = start
    window.addEventListener('keydown',keyDown)
    window.addEventListener('keyup',keyUp)
    window.addEventListener('blur',blur)
    return () => {
      image.onload = null
      resize.disconnect()
      cancelAnimationFrame(frame)
      if (roll.current) roll.current.automatic = false
      goal.current = undefined
      window.removeEventListener('keydown',keyDown)
      window.removeEventListener('keyup',keyUp)
      window.removeEventListener('blur',blur)
    }
  }, [outfit, paused])

  return <>
    <div className="landing-scene">
      <div className="village-sky" aria-hidden="true" />
      <div onPointerDown={event => {
        suppressTap.current = false
        swipe.current = {x:event.clientX,y:event.clientY}
      }} onPointerMove={event => {
        const from = swipe.current
        if (!from || paused || !event.buttons) return
        const dx = event.clientX-from.x
        if (!suppressTap.current && Math.abs(dx)<7) return
        event.currentTarget.setPointerCapture(event.pointerId)
        suppressTap.current = true
        swipe.current = {x:event.clientX,y:event.clientY}
        drag.current(dx*180/event.currentTarget.clientWidth)
      }} onPointerCancel={() => { swipe.current=null; startWalk.current() }} onPointerUp={() => {
        swipe.current = null
        if (suppressTap.current) startWalk.current()
      }} onClickCapture={event => {
        if (suppressTap.current && event.detail) event.stopPropagation()
      }} className={'village-world' + (market ? ' village-market' : '')} onClick={() => startWalk.current()}>
        <VillageGlobe wheel={wheel} bank={bank} />
        <div className="village-art" aria-hidden="true" onClick={event => {
          const rect = event.currentTarget.getBoundingClientRect()
          const [x,y] = project([(event.clientX - rect.left)*100/rect.width,
            (event.clientY - rect.top)*100/rect.height],-camera.current)
          if (paused) return
          if (roll.current) {
            roll.current.automatic = true
            return
          }
          const target = pickRoad(roads.current,x,y)
          if (target?.gate === 'bridge' && y >= 87) return visit('bridge')
          if (target) goal.current = target
        }} />
        {!night && <div className="village-sun" aria-hidden="true" />}
        <div className="village-doors" ref={doors}>
        {(['top','left','right','bridge'] as const).map(gate => {
          const id = gate === 'bridge' ? (market ? 'chickenRice' : 'hawker') : shops[gate]
          const label = id === 'chickenRice' ? 'Nasi Ayam' : SHOPS[id].name
          return <button key={gate} type="button" className={'town-building gate-'+gate}
            aria-label={t(SHOPS[id].name)} disabled={paused} onClick={() => visit(gate)}>
            <span>{label}</span>
          </button>
        })}
        </div>
        <button ref={chef} type="button" className="village-chef" aria-label={t('Your profile')} onClick={openProfile}>
          <canvas width="303" height="480" ref={sprite}/>
        </button>
      </div>
    </div>
    <p className="village-hint">{t('Tap a path to walk · Swipe to turn the globe')}</p>
  </>
}
