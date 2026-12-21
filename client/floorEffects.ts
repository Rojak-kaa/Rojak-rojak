import type Phaser from 'phaser'

export function drawPuddle(g: Phaser.GameObjects.Graphics, x: number, y: number) {
  const lobes = [[-8, 1, 29, 17], [9, -1, 24, 15], [4, 6, 19, 10], [-16, -10, 7, 4], [20, 8, 6, 4]]
  for (const [dx, dy, w, h] of lobes) {
    g.fillStyle(0x1675b6).fillEllipse(x+dx,y+dy+1,w+2,h+2)
  }
  for (const [dx, dy, w, h] of lobes) {
    g.fillStyle(0x56cef6).fillEllipse(x+dx,y+dy,w,h)
  }
  g.fillStyle(0xa8eeff).fillEllipse(x-2,y-1,29,10)
  g.fillStyle(0xffffff).fillEllipse(x-10,y-3,9,3).fillEllipse(x+7,y+4,6,2).fillCircle(x+14,y-4,2)
}

// Draw the chef's own outfit with legs foreshortened and feet facing forward.
export function sit(ctx: CanvasRenderingContext2D, source: HTMLCanvasElement, elapsed: number) {
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
  ctx.save()
  ctx.scale(ctx.canvas.width/303, ctx.canvas.height/480)
  const fall = Math.min(1, elapsed/300)
  ctx.translate(152, 432 - (1-fall)*70)
  ctx.rotate(.06*Math.sin(elapsed/170) - .38*Math.sin(fall*Math.PI))
  ctx.drawImage(source,0,0,303,332,-152,-332,303,332)
  ctx.lineCap = 'round'
  for (const side of [-1,1]) {
    ctx.save()
    ctx.translate(side*26,-10)
    ctx.rotate(-side*.92)
    ctx.drawImage(source,side < 0 ? 76 : 151,316,75,164,-38,-22,75,110)
    ctx.fillStyle='#50333b'
    ctx.beginPath()
    ctx.ellipse(0,78,26,32,0,0,Math.PI*2)
    ctx.fill()
    ctx.fillStyle='#bd7756'
    ctx.beginPath()
    ctx.ellipse(0,73,17,20,0,0,Math.PI*2)
    ctx.fill()
    ctx.restore()
    ctx.strokeStyle='#482342'
    ctx.lineWidth=6
    ctx.beginPath()
    for(let n=0;n<36;n++) {
      const a=n*.31+elapsed/120
      ctx.lineTo(-7+side*33+n*.43*Math.cos(a),-169+n*.43*Math.sin(a))
    }
    ctx.stroke()
  }
  ctx.restore()
}

export function dizzy(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, seconds: number) {
  ctx.save()
  ctx.translate(x,y)
  ctx.strokeStyle='#a85013'
  ctx.lineWidth=1.4
  for (let i=0;i<3;i++) {
    const a=time/335+i*Math.PI*2/3
    ctx.save()
    ctx.translate(Math.cos(a)*21,-26+Math.sin(a)*6)
    ctx.rotate(a)
    ctx.fillStyle='#ffdd32'
    ctx.beginPath()
    for (let j=0;j<10;j++) {
      const r=j%2?3:7
      ctx.lineTo(r*Math.cos(j*Math.PI/5),r*Math.sin(j*Math.PI/5))
    }
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
  ctx.beginPath()
  ctx.roundRect(-43,-63,86,24,11)
  ctx.fillStyle='#fff7de'
  ctx.strokeStyle='#69322d'
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-6,-40)
  ctx.lineTo(0,-34)
  ctx.lineTo(5,-40)
  ctx.fill()
  ctx.stroke()
  ctx.font='bold 15px system-ui'
  ctx.textAlign='center'
  ctx.fillStyle='#752e29'
  ctx.fillText('alamak',-10,-46)
  ctx.fillStyle='#bf4219'
  ctx.font='bold 12px system-ui'
  ctx.fillText(seconds+'s',28,-47)
  ctx.restore()
}

export function mop(ctx: CanvasRenderingContext2D, x:number, y:number, tx:number, ty:number, time:number) {
  ctx.save()
  const sweep = Math.sin(time/70)*13
  ctx.lineCap='round'
  for (const width of [7,4]) {
    ctx.lineWidth=width
    ctx.strokeStyle=width===7?'#69311b':'#ffa848'
    ctx.beginPath()
    ctx.moveTo(x+(tx>x?12:-12),y-5)
    ctx.lineTo(tx+sweep,ty)
    ctx.stroke()
  }
  ctx.translate(tx+sweep,ty)
  for(let i=-3;i<=3;i++) {
    ctx.beginPath()
    ctx.moveTo(i*2,-4)
    ctx.quadraticCurveTo(i*6,2,i*5-sweep*.3,10)
    ctx.strokeStyle=i%2?'#81bcd5':'#fff'
    ctx.stroke()
  }
  ctx.fillStyle='#146789'
  ctx.fillRect(-10,-9,20,7)
  ctx.restore()
}
