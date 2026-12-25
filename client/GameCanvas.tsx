import atlas from './assets/kitchen-atlas.png'
import hawkerAtlas from './assets/hawker-atlas.png'
import { paintInterior } from './kitchenInterior'
import { names } from './stationNames'
import { customers } from './model'
import { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { drawPuddle, sit, dizzy, mop } from './floorEffects'
import { paintLighting, type Period } from './kitchenLighting'
import { dishArt } from './dishArt'
import { FINISH, INGREDIENTS, isSpill, nearestStation, SPAWNS, stationsFor, WIDTH } from '../shared/kitchen.mjs'
import { LocalMotion, RemoteMotion } from './chefMotion'
import { drawChef, drawnIngredients, drawItem, drawStation, TILE, WORLD_HEIGHT, WORLD_WIDTH } from './art'
import { t } from './i18n'
import { choppedIcons, ingredientIcon } from './ingredientIcons'
import breadIcon from './assets/bread-icon.png'
import { drawEcoWalk, ecoPortrait, walkHem, tintEcoPortrait, usesEcoPortrait } from './ecoPortrait'
import { illustration } from './illustrations'
import type { Item, Player, Room } from './model'
import type { Direction } from './TouchControls'

type Props = {
  period: Period
  room?: Room
  me?: string
  onMove?: (x: number, y: number, stamp: number) => void
  touchDirection?: () => Direction
  trainingPrompt?: string
  targetStation?: string
  onAct?: (action: 'use' | 'work') => void
}



const demo: Player[] = SPAWNS.map(([x, y], color) => ({
  id: String(color), name: ['Pip', 'Miso', 'Bean', 'Sunny'][color],
  x, y, color, connected: true, facing: color % 2 ? -1 : 1,
  ready: true, served: 0, item: color === 1 ? { kind: 'raw', name: 'pineapple' } : color === 2 ? { kind: 'dish', name: 'nasiLemak' } : null
}))

class KitchenScene extends Phaser.Scene {
  constructor(private readonly current: () => Props, private readonly preview: boolean) { super('kitchen') }
  private effects!: Phaser.Textures.CanvasTexture
  private effectsImage!: Phaser.GameObjects.Image
  private lighting!: Phaser.Textures.CanvasTexture
  private period?: Period

  private updateLighting() {
    const { period, room } = this.current()
    if (this.period === period) return
    paintLighting(this.lighting.getContext(), period, room?.shop)
    this.lighting.refresh()
    this.period = period
  }

  private layer!: Phaser.GameObjects.Graphics
  private keys?: Record<string, Phaser.Input.Keyboard.Key>
  private labels = new Map<string, Phaser.GameObjects.Text>()
  private stationTimers = new Map<string, Phaser.GameObjects.Text>()
  private positions = new Map<string, { x: number; y: number }>()
  private lastSent = 0
  private lastDirection = {dx:0,dy:0}
  private localMotion = new LocalMotion()
  private remoteMotion = new Map<string, RemoteMotion>()
  private blocked = new Set<number>()
  private layout!: ReturnType<typeof stationsFor>
  private breadSprites: Phaser.GameObjects.Image[] = []
  private breadCount = 0
  private guideBubble?: Phaser.GameObjects.Graphics
  private guideText?: Phaser.GameObjects.Text
  private chefPortraits = new Map<string, {
    image: Phaser.GameObjects.Image; texture: Phaser.Textures.CanvasTexture
    tinted: HTMLCanvasElement; stride: number; phase: number
  }>()

  private removePortrait(id: string) {
    const portrait = this.chefPortraits.get(id)
    if (!portrait) return
    portrait.image.destroy()
    this.textures.remove(portrait.texture.key)
    this.chefPortraits.delete(id)
  }

  private illustrated = new Set<string>()

  preload() {
    this.load.image('interior-art', atlas)
    this.load.image('market-art', hawkerAtlas)
    for (const [id, src] of Object.entries(dishArt)) this.load.image('dish-' + id, src)
    this.load.image('bread-source', breadIcon)
    for (const [id, src] of Object.entries(choppedIcons)) this.load.image('chopped-' + id, src)
    this.load.image('eco-chef', ecoPortrait)
    const portraits = new Set<string>()
    for (const player of this.current().room?.players ?? []) {
      const src = player.outfit && illustration(player.outfit)
      if (src) portraits.add(src)
    }
    for (const src of portraits) this.load.image(src, src)
  }

  private icons: Phaser.GameObjects.Text[] = []
  private iconCount = 0
  private icon(x: number, y: number, text: string, size: number) {
    const i = this.iconCount++
    const icon = this.icons[i] ??= this.add.text(0, 0, '', {
      fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif', fontSize: '30px'
    }).setOrigin(0.5).setDepth(2)
    icon.setPosition(x, y).setText(text).setScale(size / 30).setVisible(true)
  }

  private food(x: number, y: number, item: Item, size: number) {
    if (!item.name) return
    if (item.kind === 'dish') this.sprite(x, y, size * 1.3, 'dish-' + item.name)
    else if (item.kind === 'chopped' && choppedIcons[item.name]) this.sprite(x, y, size, 'chopped-' + item.name)
    else if (item.name === 'bread') this.sprite(x, y, size)
    else if (!drawnIngredients.has(item.name)) {
      this.icon(x, y, ingredientIcon(item.name), size * .82)
      if (item.kind === 'chopped') this.icon(x + 9, y + 7, '🔪', 12)
    }
  }

  private sprite(x: number, y: number, size: number, key = 'bread-icon') {
    const index = this.breadCount++
    const sprite = this.breadSprites[index] ?? this.add.image(x, y, key).setDepth(2)
    this.breadSprites[index] = sprite
    sprite.setTexture(key).setPosition(x, y).setDisplaySize(size, key === 'bread-icon' ? size * 0.625 : size).setVisible(true)
  }

  private drawGuide(prompt: string, chef: { x: number; y: number }) {
    const bubble = this.guideBubble ??= this.add.graphics().setDepth(4)
    const label = this.guideText ??= this.add.text(0, 0, '', {
      fontFamily: 'system-ui', fontSize: '22px', fontStyle: 'bold', color: '#3d2635',
      align: 'center', wordWrap: { width: 290 }
    }).setDepth(5).setOrigin(0.5)
    if (label.text !== prompt) label.setText(prompt)
    const width = label.width + 24
    const height = label.height + 14
    // Keep guidance inside the game even when touch mode crops the outer wall.
    const x = Phaser.Math.Clamp(chef.x * TILE, width / 2 + 36, WORLD_WIDTH - width / 2 - 36)
    const bottom = Math.max(height + 24, chef.y * TILE - 52)
    const tip = Phaser.Math.Clamp(chef.x * TILE, x - width / 2 + 18, x + width / 2 - 18)
    bubble.clear().fillStyle(0x4a3043, 0.24).fillRoundedRect(x - width / 2, bottom - height + 3, width, height, 12)
    bubble.fillStyle(0xfff4df).fillRoundedRect(x - width / 2, bottom - height, width, height, 12)
    bubble.fillTriangle(tip - 8, bottom - 1, tip + 8, bottom - 1, chef.x * TILE, bottom + 10)
    label.setPosition(x, bottom - height / 2).setVisible(true)
  }

  create() {
    const bread = this.textures.createCanvas('bread-icon', 128, 80)
    if (bread) {
      const context = bread.getContext()
      const source = this.textures.get('bread-source').getSourceImage() as HTMLImageElement
      context.drawImage(source, 170, 290, 640, 400, 0, 0, 128, 80)
      const pixels = context.getImageData(0, 0, 128, 80)
      for (let offset = 0; offset < pixels.data.length; offset += 4) {
        if (Math.min(pixels.data[offset], pixels.data[offset + 1], pixels.data[offset + 2]) > 240) pixels.data[offset + 3] = 0
      }
      context.putImageData(pixels, 0, 0)
      bread.refresh()
    }
    const room = this.current().room
    const layout = stationsFor(room?.difficulty ?? 'Hard', room?.training, room?.shop, room?.plan)
    this.layout = layout
    for (const station of layout) this.blocked.add(station.y * WIDTH + station.x)
    const interior = this.textures.createCanvas('interior', WORLD_WIDTH*2, WORLD_HEIGHT*2)!
    const ctx = interior.getContext()
    ctx.scale(2,2)
    this.illustrated = paintInterior(ctx, this.textures.get('interior-art').getSourceImage() as HTMLImageElement,
      this.textures.get('market-art').getSourceImage() as HTMLImageElement, layout, room?.shop)
    interior.refresh()
    this.add.image(0,0,'interior').setOrigin(0).setScale(.5)
    this.lighting = this.textures.createCanvas('kitchen-light', WORLD_WIDTH, WORLD_HEIGHT)!
    this.updateLighting()
    this.add.image(0, 0, 'kitchen-light').setOrigin(0)
    this.effects = this.textures.createCanvas('floor-effects', WORLD_WIDTH, WORLD_HEIGHT)!
    this.effectsImage = this.add.image(0, 0, 'floor-effects').setOrigin(0).setDepth(6).setVisible(false)
    this.layer = this.add.graphics()
    for (const station of layout) {
      if (station.id === 'serveRight') continue
      const caption = station.kind === 'crate' ? INGREDIENTS[station.id].label : names[station.kind]
      if (station.kind === 'crate' && !this.illustrated.has(station.id) && !drawnIngredients.has(station.id)) this.add.text((station.x + 0.5) * TILE, station.y * TILE + 25, ingredientIcon(station.id), {
        fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif', fontSize: '21px'
      }).setOrigin(0.5)
      if (caption) {
        const tag = this.add.text((station.x + (station.kind === 'serve' ? 1 : 0.5)) * TILE, station.y * TILE + 48, t(caption), {
        fontFamily: 'system-ui', fontSize: '8px', fontStyle: 'bold', color: '#4d2818',
        backgroundColor: '#fff2d8', padding: { x: 3, y: 1 }
      }).setOrigin(0.5)
        if (tag.width > TILE - 2) tag.setScale((TILE - 2) / tag.width)
      }
      if (!this.preview && station.kind === 'crate' && INGREDIENTS[station.id].chop) {
        const canRoast = station.id === 'chicken' && layout.some(s => s.kind === 'oven')
        const tip = this.add.text((station.x + 0.5) * TILE, station.y * TILE + 2, t(canRoast ? 'Chop or roast' : 'Chop first'), {
          fontFamily: 'system-ui', fontSize: '9px', fontStyle: 'bold', color: '#763014',
          backgroundColor: '#ffe1a9', padding: { x: 3, y: 1 }
        }).setOrigin(0.5).setDepth(3)
        if (tip.width > TILE) tip.setScale(TILE / tip.width)
      }
      if (!this.preview && !['mop', 'crate', 'counter', 'serve', 'plates', 'dirty', 'cups', 'cupReturn', 'bin'].includes(station.kind)) {
        this.stationTimers.set(station.id, this.add.text((station.x + 0.5) * TILE, station.y * TILE + 3, '', {
          fontFamily: 'system-ui', fontSize: '12px', fontStyle: 'bold', color: '#fff8ee',
          backgroundColor: '#392633', padding: { x: 4, y: 2 }
        }).setOrigin(0.5).setDepth(3).setVisible(false))
      }
    }
    if (!this.preview && this.input.keyboard) {
      this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,E,SPACE') as typeof this.keys
      this.input.keyboard.on('keydown-E', (event: KeyboardEvent) => {
        if (!event.repeat) this.current().onAct?.('use')
      })
      this.input.keyboard.on('keydown-SPACE', (event: KeyboardEvent) => {
        if (!event.repeat && !(event.target instanceof HTMLButtonElement)) this.current().onAct?.('work')
      })
    }
  }

  update(time: number, delta: number) {
    this.updateLighting()
    const { room, me, onMove, touchDirection, targetStation } = this.current()
    const input = {dx:0,dy:0,stamp:performance.now()}
    if (onMove) {
      const down = (a: string, b: string) => Number(Boolean(this.keys?.[a].isDown || this.keys?.[b].isDown))
      const touch = touchDirection?.()
      const analog = touch && (touch.x || touch.y)
      input.dx = analog ? touch.x : down('D', 'RIGHT') - down('A', 'LEFT')
      input.dy = analog ? touch.y : down('S', 'DOWN') - down('W', 'UP')
      const changed = Math.hypot(input.dx-this.lastDirection.dx,input.dy-this.lastDirection.dy)
      if (time-this.lastSent >= 48 || changed >= .25 || (changed && !input.dx && !input.dy)) {
        onMove(input.dx,input.dy,input.stamp)
        this.lastSent = time
        this.lastDirection = input
      }
    }
    const players = room?.players ?? demo
    const local = players.find(player => player.id === me)
    const stations = this.layout
    const predicted = local && room && onMove ? this.localMotion.sample(local,room.now,input,this.blocked) : undefined
    const spilled = room?.game && Object.values(room.game.floorItems).some(drop => isSpill(drop.item))
    const focus = predicted ?? local
    const active = focus && nearestStation(focus.x, focus.y, stations)?.id
    this.iconCount = 0
    this.breadCount = 0
    this.layer.clear()
    for (const station of stations) {
      if (station.id === 'serveRight') continue
      const simmer = this.preview && station.id === 'potB' ? { item: null, ingredients: [], status: 'cooking', recipe: 'nasiLemak', until: 0 } : undefined
      const state: import('./model').StationState | undefined = room?.game?.stations[station.id] ?? simmer
      drawStation(this.layer, station, state, time, station.id === active || (station.kind === 'serve' && active === 'serveRight'), this.illustrated.has(station.id))
      const width = station.kind === 'serve' ? TILE * 2 : TILE
      const cx = station.x * TILE + width / 2
      const cy = station.y * TILE + 26
      if (station.kind === 'mop' && spilled && !local?.item && !local?.mop || station.id === targetStation) {
        const tip = cy - 39 + 3 * Math.sin(time / 220)
        this.layer.lineStyle(3, 0x08735c).strokeRoundedRect(cx - width / 2, cy - 26, width, 53, 8)
        this.layer.fillStyle(0x075344).fillTriangle(cx - 11, tip - 12, cx + 11, tip - 12, cx, tip + 2)
        this.layer.fillStyle(0xffdf56).fillTriangle(cx - 7, tip - 10, cx + 7, tip - 10, cx, tip - 1)
      }
      if (state?.item) this.food(cx, cy, state.item, 26)
      if (state?.recipe && state.status === 'cooked') this.sprite(cx, cy, 38, 'dish-' + state.recipe)
      if (state && ['loaded','firstSide','finish','cooking'].includes(state.status)) {
        state.ingredients.forEach((id, i, all) => {
          const x = cx + (i - (all.length - 1) / 2) * 12
          if (choppedIcons[id]) this.sprite(x, cy, 17, 'chopped-' + id)
          else this.icon(x, cy, ingredientIcon(id), 15)
        })
      }
      const label = this.stationTimers.get(station.id)
      if (!label || !room) continue
      if (station.kind === 'guests') {
        const queue = room.game?.orders.filter(o => !o.accepted) ?? []
        if (queue.length) this.icon(cx, cy - 6 + Math.sin(time / 300) * 2, customers[queue[0].customer ?? queue[0].id % 4], 30)
        label.setY(cy - 34).setText('!  × ' + queue.length).setBackgroundColor('#bd391b').setVisible(!!queue.length)
      } else if (state?.status === 'finish' && state.recipe) {
        label.setText(t(FINISH[state.recipe]!) + (state.recipe === 'tehTarik' ? ' ' + (state.hits ?? 0) + '/3' : '') + (state.until ? ' ' + Math.max(1, Math.ceil((state.until - room.now)/1000)) + 's' : '')).setBackgroundColor('#b03018').setVisible(true)
      } else if (station.kind === 'crusher' && state?.item) {
        label.setText(state.status === 'ready' ? t('READY') : t('CRUSH') + ' ' + state.hits + '/3').setBackgroundColor('#145b78').setVisible(true)
      } else if (state?.until && state.status !== 'cooked') {
        label.setText(Math.max(1, Math.ceil((state.until - room.now) / 1000)) + 's').setBackgroundColor('#392633').setVisible(true)
      } else if (state?.status === 'cooked') {
        const seconds = Math.ceil((state.until - room.now) / 1000)
        label.setText(state.until ? t('BURN') + ' ' + Math.max(1, seconds) + 's' : t('READY')).setBackgroundColor(state.until && seconds <= 6 ? '#9e3829' : '#266346').setVisible(true)
      } else if (state?.status === 'burned') {
        label.setText(t('BURNED')).setBackgroundColor('#9e3829').setVisible(true)
      } else if (state?.status === 'loaded' && station.kind === 'pot') {
        label.setText(t('Loaded') + ' ' + state.ingredients.length).setBackgroundColor('#392633').setVisible(true)
      } else {
        label.setVisible(false)
      }
    }
    if (room?.game) {
      for (const { x, y, item } of Object.values(room.game.floorItems)) {
        const cx = (x + 0.5) * TILE
        const cy = (y + 0.6) * TILE
        if (isSpill(item)) {
          drawPuddle(this.layer, cx, cy)
          continue
        }
        this.layer.fillStyle(0x52394d, 0.26).fillEllipse(cx, cy + 4, 38, 23)
        drawItem(this.layer, cx, cy, item)
        this.food(cx, cy, item, 26)
      }
    }
    const visible = new Set(players.map(player => player.id))
    for (const [id, label] of this.labels) {
      if (visible.has(id)) continue
      label.destroy()
      this.labels.delete(id)
      this.positions.delete(id)
      this.remoteMotion.delete(id)
      this.removePortrait(id)
    }
    const ordered = [...players].sort((a, b) => a.y - b.y)
    const now = room?.now ?? 0
    const effects = this.effects.getContext()
    const busy = players.some(p => p.mop || (p.dizzyUntil ?? 0) > now)
    this.effectsImage.setVisible(busy)
    if (busy) effects.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    let localMoving = false
    for (const player of ordered) {
      const x = this.preview ? player.x + Math.sin(time / 1600 + player.color) * 0.7 : player.x
      const y = this.preview ? player.y + 0.7 + Math.cos(time / 1600 + player.color * 2) * 0.42 : player.y
      const previous = this.positions.get(player.id)
      let pos = {x,y}
      if (player.id === me && predicted) pos = predicted
      else if (!this.preview && player.id !== me) {
        const motion = this.remoteMotion.get(player.id) ?? new RemoteMotion()
        this.remoteMotion.set(player.id, motion)
        pos = motion.sample(player, now, delta)
      }
      const moving = !!previous && Math.hypot(pos.x-previous.x,pos.y-previous.y) > delta * .00035
      if (player.id === me) localMoving = moving
      const facing = player.id === me && predicted ? predicted.facing : player.facing
      this.positions.set(player.id, pos)
      if (me === player.id) this.layer.lineStyle(2, 0xf16c3d).strokeEllipse(pos.x * TILE, pos.y * TILE + 14, 45, 17)
      const px = pos.x * TILE
      const py = pos.y * TILE
      const remaining = (player.dizzyUntil ?? 0) - now
      if (remaining > 0) dizzy(effects, px, py, time, Math.ceil(remaining / 1000))
      if (player.mop) mop(effects, px, py, (player.mop.x + .5) * TILE, (player.mop.y + .6) * TILE, time)
      const bounce = moving && remaining <= 0 ? Math.sin(time / 65) * 2 : 0
      const outfit = player.outfit
      const illustrated = outfit && usesEcoPortrait(outfit)
      let portrait = this.chefPortraits.get(player.id)
      if (illustrated && outfit) {
        if (!portrait) {
          const texture = this.textures.createCanvas('eco-chef-' + player.id, 80, 126)!
          const source = this.textures.get(illustration(outfit) ?? 'eco-chef').getSourceImage() as HTMLImageElement
          const tinted = tintEcoPortrait(source, outfit)
          const image = this.add.image(px, py, texture.key).setOrigin(0.5, 1).setDisplaySize(37, 59).setDepth(1)
          portrait = { image, texture, tinted, stride: 0, phase: 0 }
          this.chefPortraits.set(player.id, portrait)
        }
        const increment = Math.min(delta, 55)
        portrait.stride += ((moving ? 1 : 0) - portrait.stride) * (1 - Math.exp(-increment / 65))
        portrait.phase += increment * 0.015 * portrait.stride
        if (remaining > 0) sit(portrait.texture.getContext(), portrait.tinted, 5000 - remaining)
        else drawEcoWalk(portrait.texture.getContext(), portrait.tinted, portrait.phase, portrait.stride, walkHem(outfit))
        portrait.texture.refresh()
        this.layer.fillStyle(0x3b2637, 0.19).fillEllipse(px, py + 17, 38, 11)
        portrait.image.setPosition(px, py + 20 + bounce * 0.35).setFlipX(facing < 0).setAlpha(player.connected ? 1 : 0.38)
        if (player.item && !player.mop) drawItem(this.layer, px + 27, py + 10 + bounce, player.item)
      } else {
        this.removePortrait(player.id)
        drawChef(this.layer, {...player, facing}, px, py, time, moving)
      }
      if (player.item) this.food(px + (illustrated ? 27 : 20), py + 10 + bounce, player.item, 28)
      if (this.preview) continue
      let label = this.labels.get(player.id)
      if (!label) {
        label = this.add.text(0, 0, player.name, {
          fontFamily: 'system-ui', fontSize: '11px', fontStyle: 'bold', color: '#fff8ef',
          backgroundColor: '#423141', padding: { x: 5, y: 2 }
        }).setOrigin(0.5).setDepth(2)
        this.labels.set(player.id, label)
      }
      label.setPosition(px, py + (remaining > 0 ? 32 : 26)).setAlpha(player.connected ? 1 : 0.5)
    }
    for (let i = this.iconCount; i < this.icons.length; i++) this.icons[i].setVisible(false)
    for (let index = this.breadCount; index < this.breadSprites.length; index++) this.breadSprites[index].setVisible(false)
    if (busy) this.effects.refresh()
    const prompt = local?.mop || (local?.dizzyUntil ?? 0) > now ? '' : this.current().trainingPrompt
    const chef = me && this.positions.get(me)
    if (prompt && chef && !localMoving && local?.item?.kind !== 'mop') this.drawGuide(prompt, chef)
    else {
      this.guideBubble?.clear()
      this.guideText?.setVisible(false)
    }
  }
}

export default function GameCanvas(props: Props) {
  const parent = useRef<HTMLDivElement>(null)
  const latest = useRef(props)
  latest.current = props
  const preview = !props.room

  useEffect(() => {
    if (!parent.current) return
    const game = new Phaser.Game({
      parent: parent.current, type: Phaser.CANVAS, transparent: true,
      width: WORLD_WIDTH, height: WORLD_HEIGHT,
      scale: { mode: preview ? Phaser.Scale.FIT : Phaser.Scale.NONE, autoCenter: preview ? Phaser.Scale.CENTER_BOTH : Phaser.Scale.NO_CENTER },
      input: { keyboard: !preview },
      scene: new KitchenScene(() => latest.current, preview)
    })
    return () => { game.destroy(true) }
  }, [preview])

  return <div ref={parent} className="canvas-wrap" role="img" aria-label={preview ? 'Animated preview of four cooks at the Rojak-rojak stall' : 'Live kitchen map'} />
}
