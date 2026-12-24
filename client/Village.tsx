import { useEffect, useRef, useState } from 'react'
import { SHOPS } from '../shared/kitchen.mjs'
import type { Outfit } from '../shared/profile.mjs'
import { drawEcoWalk, ecoPortrait, garmentHem, tintEcoPortrait } from './ecoPortrait'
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

export default function Village({outfit, night, paused, openProfile, enter}: Props) {
  const [market, setMarket] = useState(false)
  const wheel = useRef<SVGGElement>(null)
  const rotation = useRef(0)
  const swipe = useRef<{x:number; y:number} | null>(null)
  const suppressTap = useRef(false)
  const chef = useRef<HTMLButtonElement>(null)
  const sprite = useRef<HTMLCanvasElement>(null)
  const position = useRef<Location>(center)
  const roads = useRef(village)
  const goal = useRef<Goal | undefined>(undefined)
  const turning = useRef(false)
  const startWalk = useRef(() => {})
  const shops = market ? {top:'hawker', left:'mamak', right:'kopitiam'}
    : {top:'chickenRice', left:'kopitiam', right:'mamak'}
  const destinations = useRef({shops, enter})
  destinations.current = {shops, enter}


  function visit(gate: Gate, cross = false) {
    if (turning.current || paused) return
    goal.current = {gate, distance:roads.current[gate].length, action:cross || gate === 'bridge' ? 'turn' : 'enter'}
  }

  useEffect(() => {
    const context = sprite.current!.getContext('2d')!
    const actor = chef.current!
    const image = new Image()
    const hem = garmentHem(outfit.garment)
    const keys = new Set<string>()
    let portrait: HTMLCanvasElement | undefined
    let frame = 0, last = 0, phase = 0
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    function draw(walking: boolean, [x,y] = feet(roads.current, position.current)) {
      actor.style.left = x + '%'
      actor.style.top = y + '%'
      actor.style.height = (13 + y * .11) + '%'
      if (portrait) drawEcoWalk(context, portrait, phase, walking && !reduced ? 1 : 0, hem)
    }
    function setAngle(angle: number) {
      wheel.current!.style.transform = 'rotate('+angle+'deg)'
    }
    let doorTime = 0
    function turn(gate: Gate) {
      keys.clear()
      turning.current = true
      const delta = gate === 'right' ? -90 : 90
      const next = roads.current === village ? farSide : village
      const entry = gate === 'left' ? 'right' : gate === 'right' ? 'left' : 'bridge'
      const landing: Location = {gate:entry,distance:next[entry].length}
      const [x,y] = feet(roads.current,position.current)
      const [endX,endY] = feet(next,landing)
      const begin = performance.now()
      const world = actor.parentElement!
      world.classList.add('rolling')
      function roll(now: number) {
        const progress = reduced ? 1 : Math.min(1,Math.max(0,(now-begin)/1450))
        const t = progress*progress*(3-2*progress)
        setAngle(rotation.current + delta*t)
        // Follow the arc of the road around the axle. Keep the chef upright.
        const radius = Math.hypot((x-50)*16/9,100-y)
        const endRadius = Math.hypot((endX-50)*16/9,100-endY)
        const startAngle = Math.atan2((x-50)*16/9,100-y)
        const endAngle = Math.atan2((endX-50)*16/9,100-endY)
        const angle = startAngle+(endAngle-startAngle)*t
        const r = radius+(endRadius-radius)*t
        phase += Math.min(50,now-last)*.014
        last = now
        if (gate === 'bridge') {
          draw(true,[x,y+35*Math.sin(Math.PI*t)])
        } else draw(true,[50+Math.sin(angle)*r*9/16,100-Math.cos(angle)*r])
        if (progress < 1) {
          frame = requestAnimationFrame(roll)
          return
        }
        rotation.current = (rotation.current+delta)%360
        roads.current = next
        setMarket(next === farSide)
        position.current = landing
        goal.current = gate === 'bridge' ? {gate:'top',distance:next.top.length,action:'enter'} : center
        turning.current = false
        world.classList.remove('rolling')
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(roll)
    }
    function tick(now: number) {
      frame = 0
      const step = Math.min(50, now-last) * .031
      last = now
      const key = Array.from(keys).pop()
      const gate = key && directions[key]
      const target: Goal | undefined = gate
        ? {gate,distance:roads.current[gate].length,action:gate === 'bridge' ? 'turn' : 'enter'}
        : goal.current
      if (!target) {
        draw(false)
        const here = position.current
        if (here.gate !== 'bridge' && here.distance >= roads.current[here.gate].length-2) {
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
      if (target.action === 'turn') return turn(target.gate)
      if (key && (gate === 'left' || gate === 'right')) {
        // Stop at the door to order, or keep walking past it to roll the globe.
        doorTime ||= now
        if (now-doorTime < 400) frame = requestAnimationFrame(tick)
        else turn(gate)
      } else if (target.gate !== 'bridge' && target.distance >= roads.current[target.gate].length-2) {
        destinations.current.enter(destinations.current.shops[target.gate])
      }
    }
    function start() {
      if (!frame && !paused && !turning.current) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    function keyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase()
      if (paused || event.ctrlKey || event.metaKey || event.altKey || !Object.hasOwn(directions,key)) return
      event.preventDefault()
      if (turning.current || event.repeat) return
      doorTime = 0
      goal.current = undefined
      keys.add(key)
      start()
    }
    function keyUp(event: KeyboardEvent) { keys.delete(event.key.toLowerCase()) }
    function blur() { keys.clear() }
    image.onload = () => { portrait = tintEcoPortrait(image, outfit); draw(false) }
    image.src = ecoPortrait
    startWalk.current = start
    window.addEventListener('keydown',keyDown)
    window.addEventListener('keyup',keyUp)
    window.addEventListener('blur',blur)
    return () => {
      image.onload = null
      cancelAnimationFrame(frame)
      actor.parentElement?.classList.remove('rolling')
      if (wheel.current) setAngle(rotation.current)
      turning.current = false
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
      }} onPointerUp={event => {
        const from = swipe.current
        swipe.current = null
        if (!from || paused || turning.current) return
        const dx = event.clientX-from.x
        if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(event.clientY-from.y)*1.4) return
        suppressTap.current = true
        visit(dx < 0 ? 'right' : 'left',true)
        startWalk.current()
      }} onClickCapture={event => {
        if (suppressTap.current && event.detail) event.stopPropagation()
      }} className={'village-world' + (market ? ' village-market' : '')} onClick={() => startWalk.current()}>
        <VillageGlobe wheel={wheel} />
        <div className="village-art" aria-hidden="true" onClick={event => {
          const rect = event.currentTarget.getBoundingClientRect()
          const x = (event.clientX - rect.left)*100/rect.width
          const y = (event.clientY - rect.top)*100/rect.height
          if (turning.current || paused) return
          const target = pickRoad(roads.current,x,y)
          if (target?.gate === 'bridge' && y >= 87) return visit('bridge')
          if (target) goal.current = target
        }} />
        {!night && <div className="village-sun" aria-hidden="true" />}
        {(['top','left','right','bridge'] as const).map(gate => {
          const id = gate === 'bridge' ? (market ? 'chickenRice' : 'hawker') : shops[gate]
          const label = id === 'chickenRice' ? 'Nasi Ayam' : SHOPS[id].name
          return <button key={gate} type="button" className={'town-building gate-'+gate}
            aria-label={t(SHOPS[id].name)} disabled={paused} onClick={() => visit(gate)}>
            <span>{label}</span>
          </button>
        })}
        <button ref={chef} type="button" className="village-chef" aria-label={t('Your profile')} onClick={openProfile}>
          <canvas width="303" height="480" ref={sprite}/>
        </button>
      </div>
    </div>
    <p className="village-hint">{t('Tap a path to walk · Swipe to turn the globe')}</p>
  </>
}
