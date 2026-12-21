import Phaser from 'phaser'
import { CHEFS, PALETTE } from '../shared/profile.mjs'
import { COLORS, HEIGHT, RECIPES, WIDTH } from '../shared/kitchen.mjs'
import type { Station } from '../shared/kitchen.mjs'
import type { Item, Player, StationState } from './model'

export const TILE = 56
export const WORLD_WIDTH = WIDTH * TILE
export const WORLD_HEIGHT = HEIGHT * TILE
const hex = (color: string) => Phaser.Display.Color.HexStringToColor(color).color

const interiors: Record<string, { wall: number; accent: number; tiles: number[] }> = {
  chickenRice: { wall: 0x802b21, accent: 0xe25432, tiles: [0xffe7c4, 0xfff2d9] },
  mamak: { wall: 0x074238, accent: 0x24816a, tiles: [0xffefcc, 0xf4dfab] },
  kopitiam: { wall: 0x493328, accent: 0x6db3a1, tiles: [0xfaf1dc, 0xdde9d8] },
  hawker: { wall: 0x1d3153, accent: 0xd85a35, tiles: [0xffedd6, 0xf3ddc4] }
}

export function floor(g: Phaser.GameObjects.Graphics, guests: Station, shop?: string | null) {
  const { wall, accent, tiles } = interiors[shop ?? 'hawker'] ?? interiors.hawker
  g.fillStyle(wall).fillRoundedRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT, 22)
  g.fillStyle(0xdabd94).fillRect(TILE, TILE, WORLD_WIDTH - TILE*2, WORLD_HEIGHT - TILE*2)
  for (let y = 1; y < HEIGHT - 1; y++) {
    for (let x = 1; x < WIDTH - 1; x++) {
      const px = x*TILE, py = y*TILE
      g.fillStyle(tiles[(x + y) % 2]).fillRoundedRect(px, py, TILE-1, TILE-1, 3)
      if (x === 1 || y === 1) continue
      if (shop === 'kopitiam') {
        for (const dx of [-5, 5]) for (const dy of [-5, 5]) {
          g.fillStyle(0x50917d, .4).fillCircle(px+dx, py+dy, 3)
        }
      } else if (shop === 'mamak') {
        g.fillStyle(0xbf9946, .6).fillTriangle(px-6,py,px,py-6,px+6,py).fillTriangle(px-6,py,px,py+6,px+6,py)
      }
    }
  }
  // The front of house has a timber floor and a woven rug.
  const left = (guests.x - 1) * TILE
  const top = (guests.y - 1) * TILE
  const size = 3 * TILE
  g.fillStyle(0xce9462).fillRect(left, top, size, size)
  for (let i = 1; i < 9; i++) {
    const y = top + i * size / 9
    g.lineStyle(1, 0xb47c52).lineBetween(left, y, left + size, y)
  }
  g.fillStyle(0x287569).fillRoundedRect(left + 10, top + 14, size - 20, size - 28, 16)
  g.lineStyle(2, 0xffce70).strokeRoundedRect(left + 17, top + 21, size - 34, size - 42, 12)
  for (const x of [left + 31, left + size - 31]) for (const y of [top + 35, top + size - 35]) {
    g.fillStyle(0xffce70).fillTriangle(x-6,y,x,y-7,x+6,y).fillTriangle(x-6,y,x,y+7,x+6,y)
  }
  // A scalloped canopy, with lanterns, brass trim or cafe tiles on the side walls.
  const stripe = (WORLD_WIDTH - 24) / 24
  for (let i = 0; i < 24; i++) {
    const x = 12 + i*stripe
    g.fillStyle(i % 2 ? 0xffdf96 : accent).fillRoundedRect(x, 9, stripe, 30, { tl: 2, tr: 2, bl: 12, br: 12 })
    g.fillStyle(0xffffff,.2).fillRect(x+2, 12, stripe-4, 4)
  }
  g.fillStyle(0x261506,.18).fillRect(56, 56, WORLD_WIDTH-112, 5)
  for (const x of [28, WORLD_WIDTH - 28]) {
    g.fillStyle(accent,.32).fillRoundedRect(x-14, 56, 28, WORLD_HEIGHT-112, 14)
    for (let y = 84; y < WORLD_HEIGHT-56; y += 84) {
      if (shop === 'chickenRice') {
        g.fillStyle(0xffc45b).fillRect(x-5,y-17,10,34).fillRect(x-1,y+16,2,8)
        g.fillStyle(0xed4223).fillEllipse(x,y,30,28)
        g.fillStyle(0xff9162).fillEllipse(x,y,12,26)
      } else if (shop === 'kopitiam') {
        g.fillStyle(0xb5e1ca).fillRoundedRect(x-10,y-10,20,20,4)
        g.fillStyle(0x247060).fillEllipse(x,y,8,18).fillEllipse(x,y,18,8)
      } else if (shop === 'mamak') {
        g.fillStyle(0xffc343).fillTriangle(x-10,y,x,y-16,x+10,y).fillTriangle(x-10,y,x,y+16,x+10,y)
        g.fillStyle(wall).fillCircle(x,y,4)
      } else {
        g.fillStyle(0xffad51,.22).fillCircle(x,y,21)
        g.fillStyle(0xffd36a).fillCircle(x,y,10)
        g.fillStyle(0xfff4bd).fillCircle(x,y,6)
      }
    }
  }
  g.fillStyle(accent,.55).fillRoundedRect(15,WORLD_HEIGHT-39,WORLD_WIDTH-30,23,10)
  for (let x = 35; x < WORLD_WIDTH-20; x += 35) {
    g.fillStyle(0xffe1a4,.8).fillCircle(x,WORLD_HEIGHT-28,3)
  }
}

function cup(g: Phaser.GameObjects.Graphics, x: number, y: number, drink?: string) {
  g.lineStyle(2, 0xb0c6c8).strokeEllipse(x + 8, y, 8, 8)
  g.fillStyle(0xe8f6f2).fillRoundedRect(x - 9, y - 7, 17, 17, 4)
  g.fillStyle(drink ? hex(drink) : 0xbcd2d5).fillEllipse(x - 1, y - 6, 15, 6)
}

function plate(g: Phaser.GameObjects.Graphics, x: number, y: number, dirty = false) {
  g.fillStyle(0xa6c4c8).fillEllipse(x, y + 3, 32, 23)
  g.fillStyle(0xf8ffff).fillEllipse(x, y, 32, 23)
  g.lineStyle(2, 0xbdd9d8).strokeEllipse(x, y, 22, 14)
  if (dirty) g.fillStyle(0xab6a44).fillCircle(x - 3, y, 4).fillCircle(x + 4, y + 2, 2)
}

export const drawnIngredients = new Set(['bread', 'kaya', 'butter', 'egg', 'coffee', 'water', 'condensedMilk'])

function ingredient(g: Phaser.GameObjects.Graphics, x: number, y: number, name: string) {
  if (name === 'kaya') {
    g.fillStyle(0x507742).fillRoundedRect(x - 8, y - 7, 16, 18, 4)
    g.fillStyle(0xf1cb83).fillRoundedRect(x - 9, y - 10, 18, 5, 2)
    g.fillStyle(0xf6e8aa).fillRoundedRect(x - 6, y - 1, 12, 7, 2)
    g.fillStyle(0x527c45).fillEllipse(x, y + 2, 8, 4)
  } else if (name === 'butter') {
    g.fillStyle(0xe2a746).fillRoundedRect(x - 11, y - 3, 22, 12, 3)
    g.fillStyle(0xffdf71).fillRoundedRect(x - 11, y - 7, 22, 9, 3)
    g.fillStyle(0xffedab).fillRoundedRect(x - 8, y - 5, 13, 2, 1)
  } else if (name === 'egg') {
    g.fillStyle(0xc38f68).fillEllipse(x, y + 2, 17, 21)
    g.fillStyle(0xffead0).fillEllipse(x - 1, y, 15, 20)
    g.fillStyle(0xfff8e6).fillEllipse(x - 4, y - 4, 4, 7)
  } else if (name === 'coffee') {
    g.fillStyle(0x603729).fillEllipse(x - 5, y - 2, 11, 16).fillEllipse(x + 6, y + 3, 11, 15)
    g.lineStyle(2, 0xc28e63).lineBetween(x - 6, y - 7, x - 4, y + 3).lineBetween(x + 5, y - 2, x + 7, y + 7)
  } else if (name === 'water') {
    g.fillStyle(0x79cde9).fillTriangle(x, y - 11, x - 8, y + 2, x + 8, y + 2).fillCircle(x, y + 3, 8)
    g.fillStyle(0xd4f4fa).fillEllipse(x - 3, y + 2, 4, 7)
  } else if (name === 'condensedMilk') {
    g.fillStyle(0xe8e2ca).fillRoundedRect(x - 8, y - 9, 16, 19, 3)
    g.fillStyle(0xfff5c8).fillEllipse(x, y - 8, 16, 5)
    g.fillStyle(0x7ea0b1).fillRect(x - 8, y - 1, 16, 7)
  }
}

function drawMop(g: Phaser.GameObjects.Graphics, x: number, y: number) {
  // Tilted wooden handle, blue collar and separated cotton strands.
  g.lineStyle(6, 0x76402b).lineBetween(x-4, y+5, x+10, y-19)
  g.lineStyle(3, 0xffb44a).lineBetween(x-4, y+5, x+10, y-19)
  for (let i=-2; i<=2; i++) {
    g.lineStyle(5, 0x155978).lineBetween(x-4+i*2, y+4, x-4+i*5, y+13)
    g.lineStyle(3, i%2 ? 0x92def6 : 0xffffff).lineBetween(x-4+i*2, y+4, x-4+i*5, y+13)
  }
  g.fillStyle(0x125b83).fillRoundedRect(x-11,y,15,6,2)
  g.fillStyle(0x5bdfee).fillRoundedRect(x-9,y+1,11,2,1)
}

export function drawItem(g: Phaser.GameObjects.Graphics, x: number, y: number, item: Item) {
  if (item.kind === 'mop') return drawMop(g, x-5, y-7)
  if (item.name === 'bread') return
  if (item.name) {
    if (drawnIngredients.has(item.name)) ingredient(g, x, y, item.name)
  } else if (item.kind === 'cup' || item.kind === 'dirtyCup') {
    cup(g, x, y, item.kind === 'dirtyCup' ? '#936e53' : undefined)
  } else plate(g, x, y, item.kind === 'dirty')
}

export function drawStation(g: Phaser.GameObjects.Graphics, station: Station, state: StationState | undefined, now: number, active: boolean) {
  const x = station.x * TILE
  const y = station.y * TILE
  const width = (station.kind === 'serve' ? 2 : 1) * TILE
  const cx = x + width / 2
  const cy = y + 26
  g.fillStyle(0x442a30, 0.22).fillRoundedRect(x + 3, y + 8, width - 4, 49, 8)
  g.fillStyle(0x916052).fillRoundedRect(x + 2, y + 7, width - 4, 45, 7)
  const top = ({ pot: 0x8d8494, grill: 0xb37a66, mix: 0xb8c486, shave: 0x87c8de, sink: 0x8ac3b7, mop: 0x7fcddb, serve: 0xf3a589, crate: 0xca8857, plates: 0x84b6ac, dirty: 0xc6a095, board: 0xf6c48c, bin: 0xa59cab } as Record<string, number>)[station.kind] ?? 0xf0bf99
  g.fillStyle(top).fillRoundedRect(x + 2, y + 3, width - 4, 42, 7)
  g.fillStyle(0xffffff, 0.22).fillRoundedRect(x + 7, y + 7, width - 14, 3, 2)
  switch (station.kind) {
    case 'mop':
      g.fillStyle(0x317b96).fillEllipse(cx-3, cy+12, 34, 8)
      drawMop(g, cx, cy)
      break
    case 'guests':
      g.fillStyle(0x753735).fillRoundedRect(cx-22,cy-20,44,33,7)
      g.fillStyle(0xdd6243).fillRoundedRect(cx-20,cy-17,40,27,5)
      g.fillStyle(0x874327).fillRoundedRect(cx-25,cy+5,50,12,4)
      g.fillStyle(0xffcb7a).fillRoundedRect(cx-25,cy+3,50,8,3)
      g.fillStyle(0xfff6d0).fillRect(cx+7,cy+2,11,12)
      break
    case 'crusher':
      g.fillStyle(0x25506a).fillRoundedRect(cx-17,cy-18,34,35,5)
      g.fillStyle(0x9ee5ee).fillRoundedRect(cx-12,cy-11,24,23,4)
      g.lineStyle(4,0x4b6479).lineBetween(cx+15,cy,cx+22,cy-10)
      g.fillStyle(0xd34724).fillCircle(cx+22,cy-10,4)
      for(let i=-1;i<=1;i++) g.fillStyle(0xffffff).fillTriangle(cx+i*7-3,cy-11,cx+i*7+3,cy-11,cx+i*7,cy-4)
      break
    case 'crate':
      g.fillStyle(0xa46a4c).fillRoundedRect(x + 7, y + 11, 42, 27, 5)
      if (station.id !== 'bread' && drawnIngredients.has(station.id)) ingredient(g, cx, cy, station.id)
      break
    case 'oven':
      g.fillStyle(0x635360).fillRoundedRect(cx - 21, cy - 16, 42, 32, 4)
      g.fillStyle(state?.status === 'roasting' ? 0xffb15a : 0x382e3e).fillRoundedRect(cx - 16, cy - 10, 32, 21, 4)
      g.fillStyle(0xffe4bb).fillRoundedRect(cx - 10, cy - 13, 20, 3, 1)
      break
    case 'board':
      g.fillStyle(0xc48c54).fillRoundedRect(cx - 19, cy - 12, 38, 26, 5)
      g.fillStyle(0xfce0aa).fillRoundedRect(cx - 18, cy - 14, 36, 25, 5)
      if (!state?.item) {
        g.fillStyle(0xa0a5ab).fillRoundedRect(cx - 10, cy - 3, 16, 8, 2)
        g.fillStyle(0x775244).fillRoundedRect(cx + 5, cy - 2, 9, 5, 2)
      }
      break
    case 'mix':
    case 'shave':
    case 'grill':
    case 'fryer':
    case 'pot': {
      if (station.kind === 'grill') {
        g.fillStyle(0x584150).fillRoundedRect(cx - 21, cy - 13, 42, 30, 5)
        for (let i = -14; i <= 14; i += 7) g.fillStyle(0x9f8790).fillRoundedRect(cx + i, cy - 10, 2, 24, 1)
      } else if (station.kind === 'mix' || station.kind === 'shave') {
        g.fillStyle(station.kind === 'mix' ? 0x5f8055 : 0x387f9a).fillEllipse(cx, cy + 2, 40, 30)
        g.fillStyle(station.kind === 'mix' ? 0xdfeeb3 : 0xe5faff).fillEllipse(cx, cy - 2, 34, 21)
      } else {
        g.fillStyle(0x4d4251).fillRoundedRect(cx - 23, cy - 5, 46, 9, 4)
        g.fillStyle(0x525867).fillEllipse(cx, cy + 4, 36, 29)
        g.fillStyle(0xb5b4c1).fillEllipse(cx, cy - 2, 37, 27)
        let filling = 0x544957
        if (state?.status === 'burned') filling = 0x332628
        else if (state?.recipe) filling = hex(RECIPES[state.recipe].color)
        g.fillStyle(filling).fillEllipse(cx, cy - 2, 29, 19)
      }
      if ((station.kind === 'pot' || station.kind === 'grill') && (state?.status === 'cooking' || state?.status === 'cooked')) {
        for (let i = 0; i < 3; i++) {
          const rise = (now / 90 + i * 5) % 14
          g.fillStyle(0xfffaf0, (14 - rise) / 18).fillCircle(cx - 11 + i * 10, cy - 8 - rise, 3 + rise / 5)
        }
      }
      break
    }
    case 'plates':
    case 'dirty':
      plate(g, cx, cy + 4, station.kind === 'dirty')
      plate(g, cx, cy - 2, station.kind === 'dirty')
      break
    case 'cups':
    case 'cupReturn':
      cup(g, cx - 8, cy + 1, station.kind === 'cupReturn' ? '#936e53' : undefined)
      cup(g, cx + 8, cy - 3, station.kind === 'cupReturn' ? '#936e53' : undefined)
      break
    case 'sink':
      g.fillStyle(0x497f7d).fillRoundedRect(cx - 18, cy - 12, 36, 25, 6)
      g.fillStyle(0x75c7cf).fillRoundedRect(cx - 14, cy - 7, 28, 16, 5)
      g.fillStyle(0xe7fbfa).fillRoundedRect(cx - 3, cy - 17, 6, 15, 3)
      if (state?.status === 'washing') {
        g.fillStyle(0xe6ffff, 0.8).fillCircle(cx - 8, cy + Math.sin(now / 110) * 4, 5).fillCircle(cx + 10, cy - 5, 4)
      }
      break
    case 'serve':
      for (const offset of [-34, 34]) {
        g.fillStyle(0xbc6249).fillEllipse(cx + offset, cy + 3, 24, 15)
        g.fillStyle(0xfff8df).fillEllipse(cx + offset, cy, 24, 15)
        g.fillStyle(0xf8d49e).fillEllipse(cx + offset, cy, 16, 9)
      }
      g.fillStyle(0xffefc9).fillRoundedRect(cx - 17, cy - 10, 34, 22, 4)
      g.fillStyle(0xc36c57).fillCircle(cx, cy, 7)
      g.lineStyle(2, 0xffefc9).beginPath().moveTo(cx - 4, cy).lineTo(cx - 1, cy + 3).lineTo(cx + 5, cy - 4).strokePath()
      break
    case 'bin':
      g.fillStyle(0x5c5367).fillRoundedRect(cx - 14, cy - 10, 28, 24, 4)
      g.fillStyle(0xd2c7d5).fillRoundedRect(cx - 16, cy - 12, 32, 5, 3)
      break
  }
  if (state?.item) drawItem(g, cx, cy, state.item)
  if (state && ['chopping', 'cooking', 'frying', 'roasting', 'cooked', 'washing', 'burned'].includes(state.status)) {
    const tint = state.status === 'cooked' ? 0x52b985 : state.status === 'burned' ? 0xfa7155 : 0xffc95e
    g.fillStyle(tint).fillCircle(x + 45, y + 10, 5)
  }
  if (active) g.lineStyle(3, 0xff801f).strokeRoundedRect(x + 2, y + 2, width - 4, 45, 8)
}

export function drawChef(g: Phaser.GameObjects.Graphics, player: Player, x: number, y: number, time: number, moving: boolean) {
  const bounce = moving ? Math.sin(time / 65) * 2 : 0
  const color = hex(COLORS[player.color])
  const alpha = player.connected ? 1 : 0.38
  const character = player.outfit && CHEFS[player.outfit.chef]
  const skin = character?.skin ?? [0xf9c59e, 0xc78761, 0xe4a276, 0xad6a4d][player.color]
  g.fillStyle(0x3b2637, 0.19).fillEllipse(x, y + 17, 38, 11)
  g.fillStyle(0x423044, alpha).fillRoundedRect(x - 12, y + 10, 10, 9, 4).fillRoundedRect(x + 2, y + 10, 10, 9, 4)
  y += bounce
  const outfit = player.outfit
  const fabric = outfit ? hex(PALETTE[outfit.fabric]) : color
  const trim = outfit ? hex(PALETTE[outfit.trim]) : 0xffead5
  g.fillStyle(fabric, alpha).fillRoundedRect(x - 17, y - 7, 34, 23, 8)
  g.fillStyle(trim, alpha)
  switch (outfit?.garment) {
    case 'bajuMelayu':
      g.fillRoundedRect(x - 14, y + 5, 28, 9, 2).fillRect(x - 1, y - 5, 2, 10)
      break
    case 'bajuKurung':
      g.fillRoundedRect(x - 13, y + 11, 26, 3, 1).fillEllipse(x, y - 2, 9, 5)
      break
    case 'samfu':
    case 'cheongsam':
      g.fillRect(x - 6, y - 4, 12, 3).fillRect(x + 3, y - 1, 8, 2).fillRect(x + 5, y + 4, 8, 2)
      if (outfit.garment === 'cheongsam') g.fillRect(x - 10, y + 11, 20, 2)
      break
    case 'kurta':
      g.fillRoundedRect(x - 4, y - 4, 8, 14, 2).fillRect(x - 12, y + 11, 24, 2)
      break
    case 'saree':
      g.fillTriangle(x - 14, y - 6, x - 6, y - 6, x + 15, y + 15).fillTriangle(x - 14, y - 6, x + 6, y + 15, x + 15, y + 15)
      break
    case 'striped':
      for (const stripe of [-3, 2, 7]) g.fillRoundedRect(x - 14, y + stripe, 28, 2.5, 1)
      g.fillStyle(0x334520, alpha).fillRoundedRect(x - 12, y + 9, 24, 7, 2)
      g.fillStyle(0xed9b84, alpha).fillCircle(x - 8, y + 2, 2)
      break
    default:
      g.fillRoundedRect(x - 9, y + 3, 18, 11, 4)
  }
  g.fillStyle(color, alpha).fillCircle(x + 12, y + 10, 3)
  g.fillStyle(skin, alpha).fillCircle(x - 16, y + 3, 5).fillCircle(x + 16, y + 3, 5).fillRoundedRect(x - 12, y - 22, 24, 23, 9)
  if (outfit?.chef === 'eco' && character) {
    g.fillStyle(character.hair, alpha).fillEllipse(x, y - 20, 30, 16).fillRoundedRect(x - 11, y - 20, 22, 7, 2)
    for (const side of [-1, 1]) {
      for (let braid = 0; braid < 4; braid++) g.fillEllipse(x + side * (14 + braid * 0.4), y - 16 + braid * 4, 7, 8)
    }
    g.fillStyle(0xe99d52, alpha).fillCircle(x - 8, y - 20, 3)
      .fillTriangle(x - 11, y - 21, x - 11, y - 25, x - 8, y - 22)
      .fillTriangle(x - 8, y - 22, x - 5, y - 25, x - 5, y - 21)
    g.fillStyle(0xffe5ba, alpha).fillCircle(x - 8, y - 19, 1.5)
  }
  const look = player.facing * 2
  g.fillStyle(0x3e292e, alpha).fillCircle(x - 5 + look, y - 9, 1.7).fillCircle(x + 5 + look, y - 9, 1.7)
  g.fillStyle(0xca7867, alpha).fillEllipse(x - 8, y - 5, 4, 2.5).fillEllipse(x + 8, y - 5, 4, 2.5)
  if (!outfit || outfit.accessory === 'chef') {
    g.fillStyle(0xe4cbc1, alpha).fillRoundedRect(x - 13, y - 26, 26, 10, 4)
    g.fillStyle(0xfffbf2, alpha).fillCircle(x - 9, y - 25, 8).fillCircle(x + 8, y - 26, 8).fillCircle(x, y - 30, 10)
  } else if (outfit.accessory === 'songkok') {
    g.fillStyle(0x312735, alpha).fillRoundedRect(x - 13, y - 30, 26, 13, 3)
  } else if (outfit.accessory === 'sprout') {
    g.lineStyle(2, 0x608b3d, alpha).lineBetween(x, y - 26, x, y - 34)
    g.fillStyle(0x88ad55, alpha).fillEllipse(x - 4, y - 33, 10, 5).fillEllipse(x + 5, y - 36, 11, 5)
  } else {
    if (outfit.chef !== 'eco') g.fillStyle(character?.hair ?? 0x493031, alpha).fillEllipse(x, y - 21, 24, 9)
    if (outfit.accessory === 'flower') g.fillStyle(0xffe4a3, alpha).fillCircle(x + 9, y - 22, 4)
  }
  if (player.item) drawItem(g, x + 20, y + 10, player.item)
}
