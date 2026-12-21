import type { townTime } from '../shared/townTime.mjs'
import { TILE, WORLD_HEIGHT, WORLD_WIDTH } from './art'

export type Period = ReturnType<typeof townTime>

// This transparent layer sits over the architecture, below every playable object.
export function paintLighting(ctx: CanvasRenderingContext2D, period: Period, shop?: string | null) {
  const day = period === 'day'
  const night = period === 'night'
  const windows = shop === 'mamak' ? [212, 628] : shop === 'kopitiam' ? [146, 420, 694] : [180, 660]
  const lamps = [70, 325, 515, 770]
  const w = WORLD_WIDTH, h = WORLD_HEIGHT
  ctx.clearRect(0, 0, w, h)
  function glow(x: number, y: number, radius: number, color: string) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
    gradient.addColorStop(0, color)
    gradient.addColorStop(1, '#ffb43300')
    ctx.fillStyle = gradient
    ctx.fillRect(x-radius, y-radius, radius*2, radius*2)
  }
  function box(x: number, y: number, width: number, height: number, radius: number, fill: string | CanvasGradient) {
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, radius)
    ctx.fillStyle = fill
    ctx.fill()
  }
  box(0, 0, w, h, 22, night ? '#10194178' : day ? '#94532815' : '#84394838')
  ctx.save()
  ctx.beginPath()
  ctx.rect(TILE, TILE, w-2*TILE, h-2*TILE)
  ctx.clip()
  if (!night) {
    for (const x of windows) {
      ctx.save()
      ctx.translate(x, TILE)
      ctx.transform(1, 0, day ? .46 : -.62, 1, 0, 0)
      const length = day ? 258 : 349
      const beam = ctx.createLinearGradient(0, 0, 0, length)
      beam.addColorStop(0, day ? '#fffdeacc' : '#ffb64eaa')
      beam.addColorStop(.6, day ? '#fff7b577' : '#ffce6966')
      beam.addColorStop(1, '#fff7bf00')
      ctx.fillStyle = beam
      // Leave a gap between panes for the shadow of the window frame.
      for (const direction of [-1, 1]) {
        ctx.save()
        ctx.scale(direction, 1)
        ctx.beginPath()
        ctx.moveTo(3, 0)
        ctx.lineTo(42, 0)
        ctx.lineTo(84, length)
        ctx.lineTo(4, length)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      }
      ctx.restore()
    }
  }
  if (!day) {
    for (const x of lamps) {
      glow(x, 175, 209, night ? '#ffdd84ed' : '#ffcb6577')
      glow(x, h-98, 144, night ? '#ffcf70b0' : '#ffd18455')
    }
  }
  ctx.restore()

  for (const x of windows) {
    box(x-49, 2, 98, 51, 7, '#472b29')
    box(x-46, 4, 92, 47, 5, '#db9958')
    const sky = ctx.createLinearGradient(0, 7, 0, 46)
    sky.addColorStop(0, night ? '#0a174f' : day ? '#37aeff' : '#894d99')
    sky.addColorStop(1, night ? '#566eba' : day ? '#fffcdd' : '#ffb445')
    box(x-43, 7, 86, 39, 3, sky)
    if (night) {
      for (const [dx,y] of [[-33,16],[-18,22],[10,13],[37,27],[-9,12]]) box(x+dx,y,2,2,1,'#ffffff')
    } else {
      box(x-35, 18, 23, 6, 3, '#fffcde')
      box(x-30, 14, 12, 9, 5, '#fffcde')
    }
    if (x === windows[0]) {
      glow(x+20, 19, 18, night ? '#e6faffaa' : '#ffed8e')
      box(x+13, 12, 14, 14, 7, night ? '#f3fcff' : '#fff494')
    }
    const skyline = night ? '#172454' : day ? '#35948e' : '#6c4272'
    for (const [dx,height] of [[-43,8],[-32,12],[-19,7],[-7,11],[6,8],[18,14],[31,6]]) {
      box(x+dx, 46-height, 12, height, 1, skyline)
      if (night) box(x+dx+4, 49-height, 3, 2, 0, '#ffdd8a')
    }
    box(x-2, 6, 4, 41, 0, '#623628')
    box(x-43, 28, 86, 3, 0, '#623628')
    box(x-51, 48, 102, 6, 3, '#f5bb78')
  }
  for (const x of lamps) {
    box(x-2, 0, 4, 26, 2, '#482b2a')
    if (!day) glow(x, 40, 49, '#ffcf51')
    box(x-9, 31, 18, 17, 9, day ? '#d2b99c' : '#fff9cf')
    box(x-14, 20, 28, 17, 8, '#522c23')
    box(x-11, 22, 22, 14, 7, '#ce7537')
    box(x-18, 33, 36, 6, 3, day ? '#783e2e' : '#ffdb78')
    if (!day) {
      glow(x, 45, 30, '#fff6abbb')
      glow(x, h-28, 42, '#ffb43d')
      box(x-11, h-33, 22, 10, 5, '#fff6bf')
    }
  }
}
