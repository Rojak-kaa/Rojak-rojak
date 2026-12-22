import { WIDTH, HEIGHT } from './kitchen.mjs'

const SPEED = 3.75
export const RUN_UP = .4
const RADIUS = 0.22

function walkable(x, y, blocked) {
  for (const dx of [-RADIUS, RADIUS]) {
    for (const dy of [-RADIUS, RADIUS]) {
      const col = Math.floor(x + dx)
      const row = Math.floor(y + dy)
      if (col < 1 || row < 1 || col >= WIDTH - 1 || row >= HEIGHT - 1 || blocked.has(row * WIDTH + col)) return false
    }
  }
  return true
}

export function stepChef(player, delta, blocked) {
  const length = Math.hypot(player.dx, player.dy)
  if (!length) { player.runTime = 0; return 0 }
  // A short tap walks safely. Sustained movement accelerates to running speed.
  const strength = Math.min(1, length)
  const step = SPEED * delta * strength * (.65 + .35 * player.runTime / RUN_UP)
  const fromX = player.x, fromY = player.y
  const dx = fromX + player.dx / length * step
  const dy = fromY + player.dy / length * step
  if (walkable(dx, player.y, blocked)) player.x = dx
  if (walkable(player.x, dy, blocked)) player.y = dy
  if (Math.abs(player.dx) > .04) player.facing = Math.sign(player.dx)
  const travelled = Math.hypot(player.x - fromX, player.y - fromY)
  player.runTime = strength < .8 || travelled < step * .9 ? 0 : Math.min(RUN_UP, player.runTime + delta)
  return travelled
}
