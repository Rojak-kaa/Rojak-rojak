import { useEffect, useRef, useState } from 'react'
import { SHOPS } from '../shared/kitchen.mjs'
import type { Outfit } from '../shared/profile.mjs'
import { drawEcoWalk, ecoPortrait, garmentHem, tintEcoPortrait } from './ecoPortrait'
import { t } from './i18n'
import marketArt from './assets/village-market.png'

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
  const scene = useRef<HTMLDivElement>(null)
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
  useEffect(() => {
    const preload = new Image()
    preload.src = marketArt
  }, [])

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
    function draw(walking: boolean) {
      const [x,y] = feet(roads.current, position.current)
      actor.style.left = x + '%'
      actor.style.top = y + '%'
      actor.style.height = (13 + y * .11) + '%'
      if (portrait) drawEcoWalk(context, portrait, phase, walking && !reduced ? 1 : 0, hem)
    }
    let animation: Animation | undefined
    function turn(gate: Gate) {
      keys.clear()
      turning.current = true
      const world = scene.current!
      const sign = gate === 'right' ? -1 : 1
      const rotate = (angle: number) => ({transform:'rotate('+angle*sign+'deg)',opacity:angle ? 0 : 1})
      function swap() {
        const next = roads.current === village ? farSide : village
        const entry = gate === 'left' ? 'right' : gate === 'right' ? 'left' : 'bridge'
        roads.current = next
        setMarket(next === farSide)
        position.current = {gate:entry,distance:next[entry].length}
        goal.current = center
        draw(false)
        function resume() {
          turning.current = false
          start()
        }
        if (reduced) return resume()
        animation = world.animate([rotate(-42),rotate(0)],{duration:370,easing:'ease-out'})
        animation.onfinish = resume
      }
      if (reduced) return swap()
      animation = world.animate([rotate(0),rotate(42)],{duration:340,easing:'ease-in'})
      animation.onfinish = swap
    }
    function tick(now: number) {
      frame = 0
      const step = Math.min(50, now-last) * .031
      last = now
      const key = Array.from(keys).pop()
      const gate = key && directions[key]
      const target: Goal | undefined = gate
        ? {gate,distance:roads.current[gate].length,action:gate === 'top' ? undefined : 'turn'}
        : goal.current
      if (!target) return draw(false)
      const [x] = feet(roads.current,position.current)
      position.current = advance(position.current,target,reduced && !key ? Infinity : step)
      const dx = feet(roads.current,position.current)[0]-x
      if (dx) context.canvas.style.transform = dx < 0 ? 'scaleX(-1)' : ''
      phase += step * .48
      const reached = position.current === target
      draw(!reached)
      if (!reached) {
        frame = requestAnimationFrame(tick)
        return
      }
      goal.current = undefined
      if (target.action === 'turn') turn(target.gate)
      else if (target.action === 'enter' && target.gate !== 'bridge') {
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
      animation?.cancel()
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
      <div ref={scene} className={'village-world' + (market ? ' village-market' : '')} onClick={() => startWalk.current()}>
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
            <span>{gate === 'bridge' && '↙ '}{label}</span>
          </button>
        })}
        {(['left','right'] as const).map(side =>
          <button key={side} className={'village-edge edge-'+side} disabled={paused}
            aria-label={t('Turn globe') + (side === 'left' ? ' ←' : ' →')}
            onClick={() => visit(side,true)}>{side === 'left' ? '‹' : '›'}</button>)}
        <button ref={chef} type="button" className="village-chef" aria-label={t('Your profile')} onClick={openProfile}>
          <canvas width="303" height="480" ref={sprite}/>
        </button>
      </div>
    </div>
    <p className="village-hint">{t('Walk on the paths · Reach an edge to turn the globe')}</p>
  </>
}
