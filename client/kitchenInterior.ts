import type { Station } from '../shared/kitchen.mjs'
import { TILE, WORLD_HEIGHT, WORLD_WIDTH } from './art'

// Source rectangles in the supplied 1280 × 800 illustration. Leave the
// original labels out so each fixture can use its live, translated caption.
type Rect = [number, number, number, number]
const fixtures: Record<string, Rect> = {
  coffee:[205,312,57,39], water:[205,376,57,42], condensedMilk:[204,443,57,40],
  bread:[1020,311,56,41], kaya:[1020,375,56,41], butter:[1020,443,56,40],
  egg:[494,575,56,39], board:[949,575,58,39], plates:[886,442,56,41],
  cups:[337,443,57,41], cupReturn:[624,575,55,39], dirty:[819,575,57,39],
  sink:[752,568,58,48], mop:[687,567,58,48], bin:[76,374,54,46],
  serve:[753,442,124,42], pot:[557,574,57,42], grill:[950,443,58,40]
}
// Individual countertop illustrations from the 1408 × 727 hawker scene.
const marketFixtures: Record<string,Rect> = {
  ice:[252,212,74,41], crusher:[335,211,72,44], shave:[419,212,74,41],
  beans:[504,212,72,41], syrup:[586,212,73,41], panNoodles:[752,212,75,41],
  mince:[834,212,74,41], stock:[918,212,74,41], pot:[1002,212,75,41],
  broth:[1171,275,72,41], noodles:[1171,337,72,41], prawn:[1171,400,72,41],
  sprouts:[1171,463,72,41], soy:[918,463,73,41], serve:[169,590,155,40],
  mix:[418,590,74,40], dressing:[501,590,73,40], pineapple:[585,597,73,33],
  cucumber:[668,597,74,33], chicken:[751,590,75,40], fragrantRice:[918,590,74,40]
}
const palettes: Record<string,[string,string]> = {
  chickenRice:['#ad3823','#b53c23'], mamak:['#1a674f','#448861'],
  hawker:['#27416b','#466692'], kopitiam:['#57775d','#c66d42']
}

export function paintInterior(ctx: CanvasRenderingContext2D, art: HTMLImageElement, market: HTMLImageElement, layout: Station[], shop?: string | null) {
  const [awning,pattern] = palettes[shop ?? ''] ?? palettes.kopitiam
  const w = WORLD_WIDTH, h = WORLD_HEIGHT
  const stamp = (rect:Rect,x:number,y:number,width:number,height:number) =>
    ctx.drawImage(art,...rect,x,y,width,height)
  ctx.imageSmoothingQuality='high'
  ctx.fillStyle='#633d29'
  ctx.fillRect(0,0,w,h)
  // Glazed Peranakan tiles, drawn once and cached by Phaser.
  ctx.save()
  ctx.beginPath()
  ctx.rect(TILE,TILE,w-2*TILE,h-2*TILE)
  ctx.clip()
  const size = TILE * (shop==='mamak' ? .8 : shop==='chickenRice' ? .6 : 2/3)
  for (let y=TILE;y<h-TILE;y+=size) for (let x=TILE;x<w-TILE;x+=size) {
    if(shop==='hawker' || shop==='mamak') ctx.drawImage(market,408,463,50,50,x,y,size+.5,size+.5)
    else stamp([133,503,66,66],x,y,size+.5,size+.5)
  }
  ctx.globalCompositeOperation='color'
  ctx.globalAlpha=shop==='kopitiam' ? .1 : shop==='hawker' ? .27 : .54
  ctx.fillStyle=pattern
  ctx.fillRect(0,0,w,h)
  ctx.globalCompositeOperation='source-over'
  ctx.globalAlpha=.24
  ctx.fillStyle='#fff0c8'
  ctx.fillRect(0,0,w,h)
  ctx.restore()
  for(const x of [0,w-TILE]) {
    stamp([6,161,62,536],x,0,TILE,h)
    ctx.fillStyle=awning+'45'
    ctx.fillRect(x+9,0,TILE-18,h)
  }
  const bays = shop==='hawker' ? 6 : shop==='chickenRice' ? 4 : 5
  for(let i=0;i<bays;i++) {
    const span=(w-2*TILE)/bays
    const x=TILE+i*span
    stamp(i%2 ? [843,119,191,117] : [69,127,201,109],x,0,span+.5,TILE)
    ctx.save()
    ctx.globalCompositeOperation='color'
    ctx.fillStyle=awning
    ctx.fillRect(x,0,span,18)
    ctx.restore()
  }
  stamp([7,701,1264,90],0,h-TILE,w,TILE)
  const guests=layout.find(s=>s.kind==='guests')!
  const gx=(guests.x+.5)*TILE, gy=(guests.y+.5)*TILE
  // Mirror the clean woven border around the live order counter.
  for(const flip of [-1,1]){
    ctx.save()
    ctx.translate(gx,gy)
    ctx.scale(flip,1)
    stamp([693,244,59,106],-79,-48,80,96)
    ctx.restore()
  }
  const illustrated=new Set<string>()
  for(const s of layout){
    if(s.id==='serveRight') continue
    const x=s.x*TILE, y=s.y*TILE, width=s.kind==='serve'?TILE*2:TILE
    ctx.fillStyle='#4b23196b'
    ctx.fillRect(x+2,y+6,width-3,51)
    stamp([401,442,60,44],x+1,y+1,width-2,53)
    ctx.strokeStyle='#66391f'
    ctx.strokeRect(x+1.5,y+1.5,width-3,52)
    ctx.fillStyle='#613722'
    ctx.fillRect(x+2,y+47,width-4,6)
    const key=s.kind==='crate'?s.id:s.kind
    const fromMarket = marketFixtures[key] && (shop!=='kopitiam' || !fixtures[key])
    const sprite=fromMarket ? marketFixtures[key] : fixtures[key]
    if(!sprite || (key==='grill' && shop!=='kopitiam')) continue
    ctx.drawImage(fromMarket ? market : art,...sprite,x+3,y+3,width-6,39)
    illustrated.add(s.id)
  }
  return illustrated
}
