// Run with node --experimental-strip-types --test server/chefMotion.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LocalMotion, RemoteMotion } from '../client/chefMotion.ts'
import { stepChef } from '../shared/movement.mjs'
import { WIDTH } from '../shared/kitchen.mjs'
import { advance, feet, market, pickRoad, village } from '../client/villageRoads.ts'

test('village walking stays on roads and passes through the junction between branches', () => {
  for (const roads of [village,market]) {
    assert.equal(pickRoad(roads,55,78),undefined)
    assert.equal(pickRoad(roads,20,90),undefined)
    assert.equal(pickRoad(roads,38,74)?.gate,'bridge')
    for (const gate of ['left','right','top'] as const) {
      let point = {gate,distance:roads[gate].length} as import('../client/villageRoads.ts').Location
      const end = {gate:'bridge' as const,distance:roads.bridge.length}
      let crossed = false
      for (let i=0; i<160 && point !== end; i++) {
        point = advance(point,end,1)
        const [x,y] = feet(roads,point)
        assert.ok(pickRoad(roads,x,y))
        if (x === 50 && y === 59) crossed = true
      }
      assert.ok(crossed)
      assert.equal(point,end)
    }
  }
})

test('local movement starts and stops before delayed host updates arrive', () => {
  const motion = new LocalMotion()
  const blocked = new Set<number>()
  const host = {id:'a',name:'a',color:0,ready:true,served:0,item:null,connected:true,
    x:3.5,y:2.5,facing:1,dx:0,dy:0,runTime:0,inputStamp:0,simulatedMs:50}
  const history = []
  let last = host.x
  for (let t=0; t<=1800; t+=10) {
    const input = {dx:t>=200 && t<1000 ? 1 : 0,dy:0,stamp:1000+t}
    if (t%50===0) {
      host.inputStamp = input.stamp
      host.dx = input.dx
      stepChef(host,.05,blocked)
      if (t%100===0) history.push({...host,time:t})
    }
    const sample = history.findLast(p=>p.time<=t-180) ?? history[0]
    const pos = motion.sample(sample,sample.time,input,blocked)
    if (t>200 && t<1000) assert.ok(pos.x > last)
    assert.ok(Math.abs(pos.x-last) < .05)
    if (t>=1000) assert.ok(Math.abs(pos.x-host.x)<.06)
    last=pos.x
  }
})

test('local prediction respects the kitchen wall and a host stun', () => {
  const motion = new LocalMotion()
  const blocked = new Set([2*WIDTH+4])
  const player = {id:'a',name:'a',color:0,ready:true,served:0,item:null,connected:true,x:3.5,y:2.5,facing:1}
  for (let i=0;i<20;i++) {
    const pos = motion.sample(player,0,{dx:1,dy:0,stamp:100+i*16},blocked)
    assert.ok(pos.x < 3.8)
  }
  assert.equal(motion.sample({...player,dizzyUntil:5000},400,{dx:1,dy:0,stamp:430},blocked).x,3.5)
})

test('teammates interpolate between snapshots and stop at the last known position', () => {
  const motion = new RemoteMotion()
  let last = 0
  for (let t=0;t<1600;t+=10) {
    const time = Math.min(1000,Math.floor(t/100)*100)
    const {x} = motion.sample({x:time/500,y:1},time,10)
    assert.ok(x>=last && x-last<.03)
    if (t>200 && t<1000) assert.ok(x>last)
    last=x
  }
  assert.equal(last,2)
})
