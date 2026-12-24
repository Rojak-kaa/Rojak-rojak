import { useEffect, useRef, useState } from 'react'
import { SHOPS } from '../shared/kitchen.mjs'
import type { Outfit } from '../shared/profile.mjs'
import { drawEcoWalk, ecoPortrait, garmentHem, tintEcoPortrait } from './ecoPortrait'
import { t } from './i18n'
import marketArt from './assets/village-market.png'

type Point = [number, number]
type Gate = 'top' | 'left' | 'right' | 'bridge'
type Props = {
  outfit: Outfit
  night: boolean
  paused: boolean
  openProfile: () => void
  enter: (shop: string) => void
}

// Feet are anchored in percentages of the illustration, independent of the viewport.
const center: Point = [50, 60]
const paths: Record<Gate, Point[]> = {
  top: [[57, 50], [58, 45], [54, 39]],
  left: [[42, 53], [33, 54], [32, 48]],
  right: [[56, 64], [64, 67], [72, 60]],
  bridge: [[42, 69], [38, 74], [33, 84]]
}
const directions: Record<string, Point> = {
  w:[0,-1], a:[-1,0], s:[0,1], d:[1,0],
  arrowup:[0,-1], arrowleft:[-1,0], arrowdown:[0,1], arrowright:[1,0]
}
const distance = (a: Point, b: Point) => Math.hypot((a[0]-b[0])*1.78, a[1]-b[1])
function ground(x: number, y: number): Point {
  y = Math.max(40, Math.min(89, y))
  const radius = 27 * Math.sqrt(1 - ((y-76)/42)**2)
  return [Math.max(50-radius, Math.min(50+radius, x)), y]
}

export default function Village({outfit, night, paused, openProfile, enter}: Props) {
  const [market, setMarket] = useState(false)
  const scene = useRef<HTMLDivElement>(null)
  const chef = useRef<HTMLButtonElement>(null)
  const sprite = useRef<HTMLCanvasElement>(null)
  const position = useRef<Point>(center)
  const route = useRef<Point[]>([])
  const arrival = useRef<Gate | undefined>(undefined)
  const startWalk = useRef(() => {})
  const shops = market ? {top:'hawker', left:'mamak', right:'kopitiam'}
    : {top:'chickenRice', left:'kopitiam', right:'mamak'}
  const destinations = useRef({shops, enter})
  destinations.current = {shops, enter}
  useEffect(() => {
    const preload = new Image()
    preload.src = marketArt
  }, [])

  function visit(gate: Gate) {
    const path = paths[gate]
    const from = position.current
    const nearest = path.reduce((best, p, i) => distance(from,p) < distance(from,path[best]) ? i : best, 0)
    route.current = distance(from,path[nearest]) < distance(from,center)
      ? path.slice(nearest) : [center, ...path]
    arrival.current = gate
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
      const [x,y] = position.current
      actor.style.left = x + '%'
      actor.style.top = y + '%'
      actor.style.height = (13 + y * .11) + '%'
      if (portrait) drawEcoWalk(context, portrait, phase, walking && !reduced ? 1 : 0, hem)
    }
    function turn() {
      setMarket(value => !value)
      if (!reduced) scene.current!.animate([
        {transform:'translateX(-4%) rotate(-5deg)', opacity:.4},
        {transform:'translateX(0) rotate(0)', opacity:1}
      ], {duration:520, easing:'ease-out'})
      route.current = [[38,74],[42,69],center]
    }
    function tick(now: number) {
      const step = Math.min(50, now-last) * .031
      last = now
      const [x,y] = position.current
      let dx = 0, dy = 0
      for (const key of keys) {
        dx += directions[key][0]
        dy += directions[key][1]
      }
      const target = route.current[0]
      if (dx || dy) {
        const speed = step / Math.hypot(dx,dy)
        position.current = ground(x+dx*speed/1.78,y+dy*speed)
        if (position.current[1] >= 83 && y < 83 && Math.abs(x-33)<4) {
          keys.clear()
          turn()
        }
      } else if (target) {
        const length = distance(position.current,target)
        dx = target[0]-x
        if (length <= step || reduced) {
          position.current = route.current.shift()!
          if (!route.current.length && arrival.current) {
            const gate = arrival.current
            arrival.current = undefined
            if (gate === 'bridge') turn()
            else destinations.current.enter(destinations.current.shops[gate])
          }
        } else position.current = [x+dx*step/length,y+(target[1]-y)*step/length]
      }
      if (dx) context.canvas.style.transform = dx < 0 ? 'scaleX(-1)' : ''
      phase += step * .48
      frame = keys.size || route.current.length ? requestAnimationFrame(tick) : 0
      draw(Boolean(frame))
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
      route.current = []
      arrival.current = undefined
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
      route.current = []
      arrival.current = undefined
      window.removeEventListener('keydown',keyDown)
      window.removeEventListener('keyup',keyUp)
      window.removeEventListener('blur',blur)
    }
  }, [outfit, paused])

  return <>
    <div className="landing-scene">
      <div ref={scene} className={'village-world' + (market ? ' village-market' : '')} onClick={() => startWalk.current()}>
        <div className="village-art" aria-hidden="true" onClick={event => {
          const rect = event.currentTarget.getBoundingClientRect()
          const x = (event.clientX - rect.left)*100/rect.width
          const y = (event.clientY - rect.top)*100/rect.height
          if (y > 78 && Math.abs(x-33)<4) return visit('bridge')
          arrival.current = undefined
          route.current = [ground(x,y)]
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
        <button ref={chef} type="button" className="village-chef" aria-label={t('Your profile')} onClick={openProfile}>
          <canvas width="303" height="480" ref={sprite}/>
        </button>
      </div>
    </div>
    <p className="village-hint">{t('Tap to walk · Cross the bridge to explore')}</p>
  </>
}
