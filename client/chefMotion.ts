import { stepChef, type Motion } from '../shared/movement.mjs'
import type { Player } from './model'

type Point = {x:number; y:number}
type Input = {dx:number; dy:number; stamp:number}

// Replay only the part of the local input timeline the host hasn't simulated.
// No shared items, actions or floor hazards are decided here.
export class LocalMotion {
  private inputs: Input[] = []
  private state?: Motion
  private received = -1
  private frame = 0
  private offset = {x:0, y:0}

  sample(player:Player, serverTime:number, input:Input, blocked:Set<number>) {
    const now = input.stamp
    const dt = Math.min(65, now - this.frame)
    const previous = this.state
    this.frame = now
    const current = this.inputs.at(-1)
    if (!current || current.dx !== input.dx || current.dy !== input.dy) this.inputs.push(input)
    while (this.inputs.length > 1 && this.inputs[1].stamp < now - 500) this.inputs.shift()
    const frozen = player.mop || !player.connected || (player.dizzyUntil ?? 0) > serverTime
    if (frozen || !previous || serverTime !== this.received) {
      this.received = serverTime
      const state: Motion = {x:player.x,y:player.y,facing:player.facing,runTime:player.runTime ?? 0,dx:0,dy:0}
      this.state = state
      if (frozen) {
        this.inputs = []
        this.offset = {x:0,y:0}
        return state
      }
      const ack = player.inputStamp ? player.inputStamp + (player.simulatedMs ?? 0) : this.inputs[0].stamp
      let cursor = Math.max(now - 300, Math.min(now, ack))
      for (const [i, cmd] of this.inputs.entries()) {
        const end = this.inputs[i+1]?.stamp ?? now
        state.dx = cmd.dx
        state.dy = cmd.dy
        while (cursor < end) {
          const ms = Math.min(50, end - cursor)
          stepChef(state, ms / 1000, blocked)
          cursor += ms
        }
      }
      if (previous) {
        previous.dx = input.dx
        previous.dy = input.dy
        stepChef(previous, dt / 1000, blocked)
        this.offset.x += previous.x - state.x
        this.offset.y += previous.y - state.y
        if (Math.hypot(this.offset.x,this.offset.y) > 1) this.offset = {x:0,y:0}
      }
    } else if (now - (player.inputStamp || this.inputs[0].stamp) < 500) {
      previous.dx = input.dx
      previous.dy = input.dy
      stepChef(previous, dt / 1000, blocked)
    }
    const blend = Math.exp(-dt / 85)
    this.offset.x *= blend
    this.offset.y *= blend
    return {x:this.state!.x + this.offset.x, y:this.state!.y + this.offset.y, facing:this.state!.facing}
  }
}

// Render teammates slightly behind the newest snapshot, interpolating on every
// display frame instead of jumping to each incoming network position.
export class RemoteMotion {
  private samples: (Point & {time:number})[] = []
  private cursor = 0
  sample(point:Point, time:number, delta:number) {
    const last = this.samples.at(-1)
    if (!last || time - last.time > 500 || time < last.time) {
      this.samples = []
      this.cursor = time - 130
    }
    if (last?.time !== time) this.samples.push({x:point.x,y:point.y,time})
    const lag = time - this.cursor
    this.cursor = Math.min(time, this.cursor + delta * Math.max(.85, Math.min(1.15, 1 + (lag - 130) / 800)))
    while (this.samples.length > 1 && this.samples[1].time <= this.cursor) this.samples.shift()
    const [a,b] = this.samples
    if (!b) return a
    const t = Math.max(0, (this.cursor - a.time) / (b.time - a.time))
    return {x:a.x + (b.x-a.x)*t, y:a.y + (b.y-a.y)*t}
  }
}
