import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { io as connect } from 'socket.io-client'
import { createKitchenServer } from './index.js'
import { createAccounts } from './accounts.js'
import { gradeFor } from '../shared/kitchen.mjs'
import { townTime } from '../shared/townTime.mjs'

import express from 'express'
import { AYU_OUTFIT, BASE_OUTFIT, CHEFS, ECO_OUTFIT, KAVITHA_OUTFIT, LI_WEN_OUTFIT } from '../shared/profile.mjs'
import { interact, prepareOpening, startMatch, tickMatch } from './kitchen.js'
import { FINISH, DIFFICULTIES, HEIGHT, INGREDIENTS, METHODS, recipeFor, serviceStars, SHOPS, SPAWNS, stationsFor, TRAINING_RECIPES, WIDTH } from '../shared/kitchen.mjs'

test('town lighting follows Malaysia time across midnight and each transition', () => {
  for (const [utc, expected] of [
    ['22:59:59', 'night'], ['23:00:00', 'day'], ['09:59:59', 'day'],
    ['10:00:00', 'dusk'], ['10:59:59', 'dusk'], ['11:00:00', 'night'], ['16:00:00', 'night']
  ]) assert.equal(townTime(new Date('2026-01-01T' + utc + 'Z')), expected)
})

const { http, io } = createKitchenServer({ database: ':memory:' })
const sockets = []
test('hosted site signs in and joins a room across origins without third-party cookies', {timeout:10000}, async () => {
  const origin = 'https://rojak-rojak.appwrite.network'
  const server = createKitchenServer({database: ':memory:', origin})
  server.http.listen(0, '127.0.0.1')
  await once(server.http, 'listening')
  const address = 'http://127.0.0.1:' + server.http.address().port
  const clients = []
  try {
    const api = address + '/api/account/'
    assert.equal((await fetch(api+'me',{headers:{origin:'https://other.example'}})).status,403)
    assert.equal((await fetch(api+'me',{method:'OPTIONS',headers:{origin}})).status,204)
    let code
    for (const username of ['alice','peter']) {
      const res = await fetch(api+'register',{method:'POST',headers:{origin,'Content-Type':'application/json'},
        body:JSON.stringify({username,name:username,password:'testing-123',language:'en'})})
      assert.equal(res.headers.get('access-control-allow-origin'),origin)
      assert.equal(res.headers.get('set-cookie'),null)
      const session = res.headers.get('x-game-session')
      const me = await fetch(api+'me',{headers:{origin,authorization:'Bearer '+session}})
      assert.equal((await me.json()).username,username)
      const client = connect(address,{forceNew:true,transports:['websocket'],extraHeaders:{origin},auth:{session}})
      clients.push(client)
      await once(client,'connect')
      const reply = await client.timeout(3000).emitWithAck('enter',{create:!code,code,name:username,shop:'mamak'})
      assert.equal(reply.ok,true)
      assert.equal(reply.room.players.length,clients.length)
      code = reply.room.code
    }
    const action = (client,type) => client.timeout(3000).emitWithAck('lobby',{type})
    await Promise.all(clients.map(client => action(client,'ready')))
    assert.equal((await action(clients[0],'start')).ok,true)
    const playing = waitFor(clients[1], room => room.phase === 'playing')
    await Promise.all(clients.map(client => action(client,'briefed')))
    const initial = await playing
    assert.ok(initial.game.startsAt - initial.now > 2700)
    clients[0].emit('move', {x:1,y:0})
    clients[0].emit('act', 'use')
    const live = await waitFor(clients[1], room => room.now >= room.game.startsAt)
    const start = live.players[0]
    assert.equal(start.x,initial.players[0].x)
    assert.equal(start.item,null)
    const moved = waitFor(clients[1], room => room.players.find(p => p.id === start.id)?.y > start.y)
    clients[0].emit('move', {x:.2,y:.5})
    const chef = (await moved).players.find(p => p.id === start.id)
    assert.ok(Math.abs((chef.x-start.x)/(chef.y-start.y) - .4) < .001)
  } finally {
    for(const client of clients) client.disconnect()
    await server.io.close()
  }
})
after(async () => {
  for (const socket of sockets) socket.disconnect()
  await io.close()
})

function waitFor(socket, predicate) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off('room', receive)
      reject(new Error('Expected room update was not received'))
    }, 4000)
    function receive(snapshot) {
      if (!predicate(snapshot)) return
      clearTimeout(timer)
      socket.off('room', receive)
      resolve(snapshot)
    }
    socket.on('room', receive)
  })
}

test('real Socket.IO clients enforce room rules and synchronize movement, actions and reconnects', { timeout: 12000 }, async () => {
  http.listen(0, '127.0.0.1')
  await once(http, 'listening')
  const address = 'http://127.0.0.1:' + http.address().port
  async function open(cookie) {
    const socket = connect(address, { forceNew: true, transports: ['websocket'], reconnection: false, extraHeaders: cookie ? { cookie } : {} })
    sockets.push(socket)
    await new Promise((resolve, reject) => {
      socket.once('connect', resolve)
      socket.once('connect_error', reject)
    })
    return socket
  }
  const guest = await open()
  const send = (socket, event, data) => socket.timeout(1500).emitWithAck(event, data)
  assert.match((await send(guest, 'enter', { name: 'Guest', create: true })).error, /Sign in/)
  const cookies = await Promise.all(Array.from({ length: 5 }, (_, index) => register(address, 'chef_' + index)))
  const outfit = { ...LI_WEN_OUTFIT, accessory: 'chef', expression: 'wink', handSign: 'wave' }
  const updated = await fetch(address + '/api/account/me', {
    method: 'PATCH', headers: { cookie: cookies[0], 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Pip', language: 'ta', outfit: { ...outfit, garment: 'cheongsam', fabric: 2, trim: 8, hairStyle: 'bob', skinTone: 5 } })
  })
  assert.equal(updated.status, 200)
  assert.deepEqual((await updated.json()).outfit, outfit)
  const custom = { ...BASE_OUTFIT, garment: 'saree', accessory: 'flower', fabric: 0, trim: 3, expression: 'happy', handSign: 'okay', skinTone: 3 }
  const customSaved = await fetch(address + '/api/account/me', {
    method: 'PATCH', headers: { cookie: cookies[1], 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Bean', language: 'en', outfit: custom })
  })
  assert.equal(customSaved.status, 200)
  assert.deepEqual((await customSaved.json()).outfit, custom)
  const [a, b, c, d, outsider] = await Promise.all(cookies.map(open))
  const command = (socket, type, value) => send(socket, 'lobby', { type, value })
  const host = await send(a, 'enter', { name: 'Pip', create: true })
  assert.deepEqual(host.room.players[0].outfit, outfit)
  const code = host.room.code
  assert.match(code, /^[A-Z0-9]{6}$/)
  const extraRoom = await send(outsider, 'enter', { name: 'Miso', create: true })
  assert.notEqual(extraRoom.room.code, code)
  await outsider.timeout(1500).emitWithAck('leave')
  assert.match((await send(b, 'enter', { name: 'Bean', code: 'INVALID' })).error, /not found/)
  const member = await send(b, 'enter', { name: 'Bean', code: code.toLowerCase() })
  assert.deepEqual(member.room.players.find(player => player.name === 'Bean').outfit, custom)
  await send(c, 'enter', { name: 'Sunny', code })
  await send(d, 'enter', { name: 'Basil', code })
  assert.match((await send(outsider, 'enter', { name: 'Guest', code })).error, /full/)
  assert.match((await command(b, 'difficulty', 'Hard')).error, /host/)
  assert.match((await command(b, 'start')).error, /host/)
  assert.match((await command(a, 'start')).error, /ready/)
  assert.match((await command(b, 'color', 0)).error, /unavailable/)
  await d.timeout(1500).emitWithAck('leave')
  await command(a, 'difficulty', 'Normal')
  await Promise.all([a, b, c].map(socket => command(socket, 'ready')))
  const briefing = waitFor(c, state => state.phase === 'briefing')
  assert.equal((await command(a, 'start')).ok, true)
  assert.equal((await briefing).game, null)
  assert.match((await send(outsider, 'enter', { name: 'Guest', code })).error, /started/)
  const waiting = waitFor(c, state => state.phase === 'briefing' && state.players.filter(player => player.ready).length === 2)
  await Promise.all([a, b].map(socket => command(socket, 'briefed')))
  assert.equal((await waiting).game, null)
  const playing = waitFor(c, state => state.phase === 'playing' && state.now >= state.game.startsAt)
  assert.equal((await command(c, 'briefed')).ok, true)
  assert.ok(DIFFICULTIES.Normal.pool.includes((await playing).game.orders[0].recipe))
  assert.match((await send(outsider, 'enter', { name: 'Guest', code })).error, /started/)

  const acquired = waitFor(b, state => state.players.find(player => player.id === host.id)?.item?.name === 'sambal')
  a.emit('act', 'use')
  await acquired
  const moved = waitFor(c, state => state.players.find(player => player.id === host.id)?.y > 2.96)
  a.emit('move', { x: 0, y: 1 })
  await moved
  a.emit('move', { x: 0, y: 0 })
  const transferred = waitFor(c, state => state.host === member.id && state.players.some(player => player.id === host.id && !player.connected))
  a.disconnect()
  await transferred
  const returning = await open(cookies[0])
  const resumed = await send(returning, 'resume', host.token)
  assert.equal(resumed.id, host.id)
  assert.equal(resumed.room.host, member.id)
  assert.equal(resumed.room.players.find(player => player.id === host.id).item.name, 'sambal')

  const solo = await send(outsider, 'enter', { name: 'Solo Chef', solo: true })
  assert.equal(solo.room.phase, 'briefing')
  assert.equal(solo.room.players.length, 1)
  assert.equal(solo.room.game, null)
  const soloStarted = waitFor(outsider, state => state.phase === 'playing')
  assert.equal((await command(outsider, 'briefed')).ok, true)
  const soloGame = (await soloStarted).game
  assert.equal(soloGame.solo, true)
  assert.equal(soloGame.orders.length, 1)
  assert.equal(Object.keys(soloGame.stations).filter(id => Object.hasOwn(INGREDIENTS, id)).length, 5)
  assert.equal(soloGame.stations.sambal, undefined)
  assert.ok(soloGame.orderLife > DIFFICULTIES.Easy.orderLife)
  assert.match((await send(d, 'enter', { name: 'Guest', code: solo.room.code })).error, /started/)
  await outsider.timeout(1500).emitWithAck('leave')

  const lesson = await send(outsider, 'enter', { name: 'Solo Chef', training: 'laksa' })
  assert.equal(lesson.room.training, 'laksa')
  assert.equal(lesson.room.phase, 'briefing')
  const lessonStarted = waitFor(outsider, state => state.phase === 'playing')
  assert.equal((await command(outsider, 'briefed')).ok, true)
  assert.deepEqual((await lessonStarted).game.orders.map(order => order.recipe), ['laksa'])
  await outsider.timeout(1500).emitWithAck('leave')

  const pair = await send(d, 'enter', { name: 'Basil', create: true, shop: 'kopitiam' })
  const guestAtShop = await send(outsider, 'enter', { name: 'Guest', code: pair.room.code, shop: 'mamak' })
  assert.equal(guestAtShop.room.shop, 'kopitiam')
  await Promise.all([d, outsider].map(socket => command(socket, 'ready')))
  const pairBriefing = waitFor(outsider, state => state.phase === 'briefing')
  assert.equal((await command(d, 'start')).ok, true)
  await pairBriefing
  const pairStarted = waitFor(outsider, state => state.phase === 'playing')
  await Promise.all([d, outsider].map(socket => command(socket, 'briefed')))
  const pairMatch = await pairStarted
  assert.equal(pairMatch.game.solo, false)
  assert.ok(SHOPS.kopitiam.pool.includes(pairMatch.game.orders[0].recipe))
  assert.equal(pairMatch.game.orders[0].recipe, (await pairBriefing).opening.recipe)
  assert.equal(pairMatch.game.orders[0].customer, (await pairBriefing).opening.customer)
})

async function register(address, username) {
  const response = await fetch(address + '/api/account/register', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, name: 'Chef', password: 'testing-123', language: 'en' })
  })
  assert.equal(response.status, 200)
  return response.headers.get('set-cookie').split(';')[0]
}

test('team earnings, purchases, room edits and grades survive logout and login', async () => {
  const accounts = createAccounts(':memory:')
  const app = express()
  app.use('/api/account', accounts.router)
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const address = 'http://127.0.0.1:' + server.address().port
    let cookie = await register(address, 'decorator')
    const friend = await register(address, 'helper')
    const request = (path, data, method = 'POST') => fetch(address + '/api/account/' + path, {
      method, headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(data)
    })
    const chef = { accountId: accounts.identify({ cookie }).id }
    const helper = { accountId: accounts.identify({ cookie: friend }).id }
    const room = { players: new Map([[1, chef], [2, helper], [3, chef]]), phase: 'results', game: { score: 10 }, training: 'rojak' }
    accounts.serve(room, chef)
    accounts.completeRound(room)
    assert.equal(accounts.identify({ cookie }).coins, 0)
    assert.equal((await request('buy', { item: 'palm' })).status, 409)
    room.training = null
    for (let i = 0; i < 10; i++) accounts.serve(room, chef)
    accounts.completeRound(room)
    assert.equal(accounts.identify({ cookie: friend }).coins, 100)
    assert.equal(accounts.identify({ cookie }).coins, 100)
    assert.equal((await request('buy', { item: 'pan', level: 0, price: 0 })).status, 200)
    assert.equal((await request('buy', { item: 'pan', level: 0 })).status, 409)
    assert.equal((await request('buy', { item: 'palm' })).status, 200)
    assert.equal((await request('buy', { item: 'palm' })).status, 409)
    const home = { wall: 2, positions: { palm: { x: 441, y: 600 } }, strokes: [{color: 5, points: [{ x: 78, y: 30 }]}] }
    const data = { ...accounts.identify({cookie}), home, coins: 500, totalScore: 200, gear: {pan: 3} }
    assert.equal((await request('me', {...data, home: {...home, positions: {radio: home.positions.palm}}}, 'PATCH')).status, 400)
    assert.equal((await request('me', data, 'PATCH')).status, 200)
    await request('logout', {})
    const login = await request('login', { username: 'decorator', password: 'testing-123' })
    cookie = login.headers.get('set-cookie').split(';')[0]
    const profile = await login.json()
    assert.equal(profile.coins, 40)
    assert.equal(profile.rounds, 1)
    assert.equal(profile.totalScore, 10)
    assert.equal(profile.gear.pan, 1)
    assert.deepEqual(profile.home, home)
    assert.deepEqual(profile.owned, ['palm'])
    const swap = shop => {
      const plan = stationsFor('Easy', null, shop).map(s => s.id)
      const a = plan.indexOf('potA'), b = plan.indexOf('boardA')
      ;[plan[a], plan[b]] = [plan[b], plan[a]]
      return { shop, plan }
    }
    const first = swap('kopitiam')
    assert.equal((await request('layout', {...first, buy:true})).status, 409)
    accounts.serve(room, chef)
    assert.equal((await request('layout', {...first, buy:true, plan: first.plan.slice(1)})).status, 400)
    assert.equal((await request('layout', {...first, buy:false})).status, 409)
    for (const [i, layout] of [first, swap('mamak'), swap('hawker')].entries()) {
      const result = await (await request('layout', {...layout, buy:i===0})).json()
      assert.equal(result.edits, 2-i)
      assert.equal(result.coins, 0)
      assert.deepEqual(result.layouts.kopitiam, first.plan)
      assert.equal((await request('layout', {...layout, buy:false})).status, 409)
    }
    assert.equal((await request('layout', {...swap('chickenRice'), buy:false})).status, 409)
    await request('logout', {})
    const again = await (await request('login', { username: 'decorator', password: 'testing-123' })).json()
    assert.deepEqual(again.layouts.kopitiam, first.plan)
    assert.deepEqual(stationsFor('Hard', null, 'kopitiam', again.layouts.kopitiam).map(s=>s.id), first.plan)
    assert.deepEqual(accounts.identify({cookie:friend}).layouts, {})
  } finally {
    server.close()
    accounts.close()
  }
})

test('grades increase pressure in every restaurant and upgraded tools cut work time', () => {
  for (const shop of Object.keys(SHOPS)) {
    let previous = Infinity
    for (const score of [0, 10, 30]) {
      const room = { shop, difficulty: gradeFor(score).difficulty, players: new Map([[1, {color: 0, socketId: 'chef'}]]) }
      startMatch(room, 0)
      assert.ok(room.game.nextOrder < previous)
      previous = room.game.nextOrder
    }
  }
  for (const kind of ['board', 'pot']) {
    const times = [0, 1, 2, 3].map(level => {
      const chef = {color: 0, socketId: 'chef', gear: {knife: level, pan: level}}
      const room = { shop: 'kopitiam', difficulty: 'Easy', players: new Map([[1, chef]]) }
      startMatch(room, 0)
      const station = room.stations.find(s => s.kind === kind)
      Object.assign(chef, { x: station.x + .5, y: station.y + .5 })
      const state = room.game.stations[station.id]
      Object.assign(state, {status: kind === 'board' ? 'raw' : 'loaded', ingredients: ['egg','water']})
      assert.equal(interact(room, chef, true, 1000), '')
      return state.until - 1000
    })
    assert.equal(times[3], Math.round(times[0] * .7))
    assert.ok(times.every((v,i) => v > 0 && (!i || v < times[i-1])))
  }
})

test('sign-in, language and outfit survive a server restart', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'rojak-accounts-'))
  const database = join(directory, 'accounts.sqlite')
  let instance
  try {
    async function boot() {
      instance = createKitchenServer({ database })
      instance.http.listen(0, '127.0.0.1')
      await once(instance.http, 'listening')
      return 'http://127.0.0.1:' + instance.http.address().port
    }
    const first = await boot()
    const cookie = await register(first, 'chef_persist')
    const initial = await fetch(first + '/api/account/me', { headers: { cookie } }).then(response => response.json())
    assert.equal(initial.outfitConfigured, false)
    assert.equal(initial.outfit.chef, 'girl')
    assert.equal(initial.outfit.garment, 'none')
    for (const chef of ['boy','girl']) for (const garment of ['chef','check','batik','none']) {
      const saved = await fetch(first + '/api/account/me', {
        method:'PATCH', headers:{ cookie, 'content-type':'application/json' },
        body:JSON.stringify({name:'Mei', language:'zh', outfit:{...initial.outfit, chef, garment}})
      })
      const {outfit} = await saved.json()
      assert.equal(outfit.chef,chef)
      assert.equal(outfit.garment,garment)
    }
    const ayu = { ...AYU_OUTFIT, accessory: 'songkok', expression: 'happy', handSign: 'wave', fabric: 2 }
    const locked = await fetch(first + '/api/account/me', {
      method: 'PATCH', headers: { cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Mei', language: 'zh', outfit: { ...ayu, garment: 'saree', hairStyle: 'bun', trim: 3 } })
    })
    assert.equal(locked.status, 200)
    assert.deepEqual((await locked.json()).outfit, ayu)
    const kavitha = { ...KAVITHA_OUTFIT, accessory: 'flower', expression: 'wink', handSign: 'wave' }
    const kavithaSaved = await fetch(first + '/api/account/me', {
      method: 'PATCH', headers: { cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Mei', language: 'zh', outfit: { ...kavitha, garment: 'saree', fabric: 2, trim: 4, hairStyle: 'bun' } })
    })
    assert.equal(kavithaSaved.status, 200)
    assert.deepEqual((await kavithaSaved.json()).outfit, kavitha)
    const profile = { name: 'Mei', language: 'zh', outfit: { ...ECO_OUTFIT, accessory: 'songkok', fabric: 2, expression: 'happy', handSign: 'okay', skinTone: 4 } }
    assert.equal(CHEFS[profile.outfit.chef].name, '全村最环保的人')
    const updated = await fetch(first + '/api/account/me', {
      method: 'PATCH', headers: { cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...profile, outfit: { ...profile.outfit, garment: 'cheongsam', trim: 4, hairStyle: 'bun' } })
    })
    assert.equal(updated.status, 200)
    await instance.io.close()
    const second = await boot()
    const response = await fetch(second + '/api/account/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'chef_persist', password: 'testing-123' })
    })
    const restored = await response.json()
    assert.equal(response.status, 200)
    assert.equal(restored.name, profile.name)
    assert.equal(restored.language, profile.language)
    assert.equal(restored.outfitConfigured, true)
    assert.deepEqual(restored.outfit, profile.outfit)
    assert.equal(restored.password, undefined)
  } finally {
    if (instance?.http.listening) await instance.io.close()
    rmSync(directory, { recursive: true, force: true })
  }
})

function stationPaths(stations) {
  const blocked = new Set(stations.map(({ x, y }) => y * WIDTH + x))
  // Start from one chef so disconnected sections cannot mask each other.
  const positions = [SPAWNS[0].map(Math.floor)]
  const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  const seen = new Set(positions.map(([x, y]) => y * WIDTH + x))
  for (const [x, y] of positions) {
    for (const [dx, dy] of steps) {
      const nx = x + dx
      const ny = y + dy
      const key = ny * WIDTH + nx
      if (nx <= 0 || ny <= 0 || nx >= WIDTH - 1 || ny >= HEIGHT - 1 || blocked.has(key) || seen.has(key)) continue
      seen.add(key)
      positions.push([nx, ny])
    }
  }
  for (const [x, y] of SPAWNS) {
    const key = Math.floor(y) * WIDTH + Math.floor(x)
    assert.ok(!blocked.has(key) && seen.has(key), 'Every spawn needs a clear route to the other chefs')
  }
  return Object.fromEntries(stations.map(({ id, x, y }) => {
    const access = steps.find(([dx, dy]) => seen.has((y + dy) * WIDTH + x + dx))
    assert.ok(access, id + ' must be reachable from a chef spawn')
    return [id, [x + access[0] * 0.8 + 0.5, y + access[1] * 0.8 + 0.5]]
  }))
}

for (const [difficulty, rules] of Object.entries(DIFFICULTIES)) {
  test(difficulty + ' dishes are playable with the stocked ingredients and reusable plates', () => {
    verifyMenu(difficulty, rules)
  })
}

for (const recipe of TRAINING_RECIPES) {
  test(recipe + ' training stays untimed and completes after one served order', () => {
    verifyMenu('Hard', { ...DIFFICULTIES.Hard, pool: [recipe] }, recipe)
  })
}

test('Hawker Centre ice crusher lesson is playable with the full shop layout', () => {
  verifyMenu('Hard', { ...DIFFICULTIES.Hard, pool: ['aisKacang'] }, 'aisKacang', 'hawker')
})

test('restaurants have distinct walking paths and unobstructed guest areas', () => {
  const plans = new Set()
  for (const shop of Object.keys(SHOPS)) {
    const stations = stationsFor('Easy', null, shop)
    assert.equal(new Set(stations.map(s => s.id)).size, stations.length)
    const occupied = new Set(stations.map(s => s.y * WIDTH + s.x))
    plans.add([...occupied].sort((a,b) => a-b).join(','))
    const guest = stations.find(s => s.kind === 'guests')
    for (let y = guest.y - 1; y <= guest.y + 1; y++) {
      for (let x = guest.x - 1; x <= guest.x + 1; x++) {
        assert.ok(x > 0 && y > 0 && x < WIDTH - 1 && y < HEIGHT - 1)
        if (x !== guest.x || y !== guest.y) assert.ok(!occupied.has(y * WIDTH + x))
      }
    }
  }
  assert.equal(plans.size, Object.keys(SHOPS).length)
})

for (const [id, shop] of Object.entries(SHOPS)) {
  test(shop.name + ' tutorial serves one dish in the shop kitchen', () => {
    assert.ok(shop.pool.includes(shop.tutorial))
    assert.equal(stationsFor('Hard', shop.tutorial, id), stationsFor('Hard', null, id))
    verifyMenu('Hard', { ...DIFFICULTIES.Hard, pool: [shop.tutorial] }, shop.tutorial, id)
  })

  test(shop.name + ' stocks and serves its own menu', () => {
    const layout = stationsFor('Easy', null, id)
    assert.equal(new Set(layout.map(({ x, y }) => x + ',' + y)).size, layout.length)
    assert.equal(layout.filter(station => station.kind === 'pot').length, 2)
    verifyMenu('Easy', { ...DIFFICULTIES.Easy, pool: shop.pool }, null, id)
    verifyMenu('Easy', { ...DIFFICULTIES.Easy, pool: shop.pool }, null, id, 'potB')
  })
}

function verifyMenu(difficulty, rules, training = null, shop = null, stove = 'potA') {
  const stations = stationsFor(difficulty, training, shop)
  const pass = stations.filter(s => s.kind === 'serve')
  assert.equal(pass.length, 2)
  assert.equal(pass[1].x, pass[0].x + 1)
  assert.equal(pass[1].y, pass[0].y)
  const paths = stationPaths(stations)
  const chefs = (training ? [0] : [0, 1, 2]).map(color => ({ color, socketId: String(color) }))
  const room = { difficulty, training, shop, players: new Map(chefs.map(chef => [chef.color, chef])) }
  let now = 1000
  startMatch(room, now)
  const { game } = room
  function act(chef, station, work = false) {
    now += 200
    const [x, y] = paths[station]
    Object.assign(chef, { x, y })
    return interact(room, chef, work, now)
  }
  const use = (chef, station, work) => assert.equal(act(chef, station, work), '', station)
  function advance(ms) {
    now += ms
    tickMatch(room, now, 0)
  }
  if (training) {
    advance(game.duration + game.orderLife)
    assert.equal(room.phase, 'playing')
    assert.equal(game.orders.length, 1)
  }
  const remaining = new Set(rules.pool)
  while (remaining.size) {
    if (!game.orders.length) advance(game.nextOrder - now)
    const key = game.orders[0].recipe
    assert.ok(remaining.delete(key), 'Each recipe should appear once per shuffle')
    const recipe = recipeFor(difficulty, key)
    assert.ok(game.orders.some(order => order.recipe === key), recipe.name + ' ticket should arrive')
    use(chefs[0], 'guests')
    assert.ok(game.orders.some(o => o.recipe === key && o.accepted))
    const station = recipe.station === 'pot' ? stove : stations.find(({ kind }) => kind === recipe.station).id
    for (const [i, ingredient] of recipe.ingredients.entries()) {
      const chef = chefs[i % chefs.length]
      use(chef, ingredient === 'roastedChicken' ? 'chicken' : ingredient === 'crushedIce' ? 'ice' : ingredient)
      if (ingredient === 'crushedIce') {
        assert.match(act(chef, station), /Crush/)
        use(chef, 'crusher')
        for (let hit = 1; hit <= 3; hit++) {
          use(chef, 'crusher', true)
          assert.equal(game.stations.crusher.status, hit < 3 ? 'raw' : 'ready')
        }
        use(chef, 'crusher')
        assert.equal(chef.item.kind, 'crushed')
      }
      if (ingredient === 'roastedChicken') {
        assert.match(act(chef, station), /Roast the raw chicken/)
        if (stove === 'potB') {
          use(chef, 'boardA')
          use(chef, 'boardA', true)
          advance(1500)
          use(chef, 'boardA')
          assert.equal(chef.item.kind, 'chopped')
        }
        use(chef, 'oven')
        use(chef, 'oven', true)
        advance(4600)
        use(chef, 'oven')
        assert.deepEqual(chef.item, { kind: 'roasted', name: 'roastedChicken' })
      }
      if (INGREDIENTS[ingredient].chop) {
        assert.match(act(chef, station), /Chop/)
        use(chef, 'boardA')
        use(chef, 'boardA', true)
        advance(1500)
        use(chef, 'boardA')
      }
      if (ingredient === 'bilis') {
        assert.match(act(chef, station), /Fry/)
        use(chef, 'fryer')
        use(chef, 'fryer', true)
        advance(2600)
        use(chef, 'fryer')
        assert.equal(chef.item.kind, 'fried')
      }
      use(chef, station)
      assert.deepEqual(game.stations[station].ingredients, recipe.ingredients.slice(0, i + 1))
      if (i === 0 && recipe.ingredients.length > 1) {
        assert.match(act(chef, station, true), /remaining ingredients/)
        assert.equal(game.stations[station].status, 'loaded')
      }
    }
    use(chefs[0], station, true)
    assert.equal(game.stations[station].recipe, key)
    const duration = Math.ceil(rules.cook * METHODS[recipe.station].scale)
    if (FINISH[key]) {
      advance(Math.ceil(duration / 2))
      assert.equal(game.stations[station].status, 'finish')
      const coffee = key === 'blackCoffee' || key === 'whiteCoffee'
      if (coffee) {
        assert.match(act(chefs[0], station, true), /clean cup/)
        use(chefs[0], 'cups')
      }
      if (key === 'tehTarik') {
        use(chefs[0], station, true)
        use(chefs[0], station, true)
        assert.equal(game.stations[station].status, 'finish')
      }
      use(chefs[0], station, true)
      if (coffee) use(chefs[0], 'cups')
    }
    advance(duration)
    assert.equal(game.stations[station].status, 'cooked')
    assert.equal(Boolean(game.stations[station].until), METHODS[recipe.station].hot)
    const platingChef = chefs[1] ?? chefs[0]
    const drink = recipe.vessel === 'cup'
    if (drink) {
      use(platingChef, 'plates')
      assert.match(act(platingChef, station), /clean cup/)
      use(platingChef, 'plates')
    }
    use(platingChef, drink ? 'cups' : 'plates')
    use(platingChef, station)
    assert.equal(platingChef.item.name, key)
    use(platingChef, game.served % 2 ? 'serveRight' : 'serve')
    if (training) {
      assert.equal(room.phase, 'results')
      assert.equal(game.served, 1)
      assert.equal(game.score, 1)
      return
    }
    assert.equal(game.dirtyCups, drink ? 1 : 0)
    use(chefs[2], drink ? 'cupReturn' : 'dirty')
    use(chefs[2], 'sink')
    use(chefs[2], 'sink', true)
    advance(2200)
    assert.equal(game.clean, 7)
    assert.equal(game.dirty, 0)
    if (drink) assert.equal(game.cleanCups, 7)
  }
  assert.equal(game.served, rules.pool.length)
  assert.equal(game.bestStreak, rules.pool.length)
  assert.equal(game.speedBonus, game.served)
  assert.equal(game.score, game.served * 2)
  advance(game.nextOrder - now)
  const next = game.orders[0]
  advance(next.expiresAt - now)
  assert.ok(game.missed >= 1)
  assert.equal(game.streak, 0)
  tickMatch(room, game.endsAt, 0)
  assert.equal(room.phase, 'playing')
  tickMatch(room, game.endsAt + 2200, 0)
  assert.equal(room.phase, 'results')
}

test('a hot dish burns at its deadline even if a player acts before the next tick', () => {
  const now = 1000
  const room = { difficulty: 'Easy', players: new Map([['chef', { color: 0, socketId: 'chef' }]]) }
  startMatch(room, now)
  const player = room.players.get('chef')
  Object.assign(player, { x: 9.5, y: 2.4, item: { kind: 'plate' } })
  const pot = room.game.stations.potA
  const cookedAt = now + 1000
  Object.assign(pot, { status: 'cooking', until: cookedAt, recipe: 'nasiLemak' })
  tickMatch(room, cookedAt + 40, 0)
  const deadline = cookedAt + room.matchRules.burn
  assert.equal(pot.until, deadline)
  assert.match(interact(room, player, false, deadline), /clear the burned batch/)
  assert.equal(player.item.kind, 'plate')
  assert.equal(pot.status, 'burned')
  assert.equal(interact(room, player, true, deadline + 200), '')
  assert.equal(pot.status, 'empty')
})

test('more connected chefs shorten the interval and unattended customers leave', () => {
  let previous = Infinity
  for (let n = 1; n <= 4; n++) {
    const players = new Map(Array.from({ length: n }, (_, color) => [color, { color, socketId: String(color) }]))
    const room = { difficulty: 'Easy', players }
    startMatch(room, 1000)
    const game = room.game
    assert.ok(game.nextOrder < previous)
    previous = game.nextOrder
    assert.equal(game.orders.length, 1)
    if (n > 1) {
      players.get(0).socketId = null
      tickMatch(room, previous, 0)
      assert.ok(game.nextOrder > previous)
    }
    tickMatch(room, 36000, 0)
    assert.equal(game.missed, 1)
  }
})

test('each extra chef adds two plates and two cups at round start', () => {
  for (const [i, plates] of [3,5,7,9].entries()) {
    const chefs = Array.from({length:i+1}, (_, color) => ({color, socketId:String(color)}))
    const room = {difficulty:'Easy', shop:'kopitiam', players:new Map(chefs.entries())}
    startMatch(room, 1000)
    assert.equal(room.game.clean, plates)
    assert.equal(room.game.cleanCups, plates)
  }
})

test('either serve counter accepts later tickets and respects matching selections only', () => {
  for (const station of ['serve','serveRight']) {
    const chef = {color:0, socketId:'chef'}
    const room = {difficulty:'Easy', shop:'kopitiam', players:new Map([[0,chef]])}
    startMatch(room, 1000)
    const [x,y] = stationPaths(room.stations)[station]
    const {game} = room
    game.orders = ['kayaToast','blackCoffee','blackCoffee','blackCoffee','whiteCoffee'].map((recipe,i) =>
      ({id:i+1, recipe, accepted:i!==3, expiresAt:30000}))
    Object.assign(chef, {x,y})
    let now = 1500
    function deliver(name, selected) {
      chef.item = {kind:'dish', name}
      now += 300
      return interact(room,chef,false,now,selected)
    }
    assert.equal(deliver('whiteCoffee'), '')
    assert.equal(deliver('blackCoffee',3), '')
    assert.deepEqual(game.orders.map(o=>o.id), [1,2,4])
    assert.equal(deliver('blackCoffee',1), '')
    assert.deepEqual(game.orders.map(o=>o.id), [1,4])
    assert.match(deliver('blackCoffee',4), /no open ticket/)
    assert.equal(game.served,3)
    assert.equal(game.dirtyCups,3)
    assert.equal(game.dirty,0)
  }
})

test('solo stock can be emptied and returned', () => {
  const chef = {color:0, socketId:'solo'}
  const room = {difficulty:'Easy', shop:'chickenRice', players:new Map([[0, chef]])}
  startMatch(room, 1000)
  const paths = stationPaths(room.stations)
  let now = 1500
  function use(id) {
    const [x,y] = paths[id]
    Object.assign(chef, {x,y})
    return interact(room, chef, false, now += 250)
  }
  const tables = room.stations.filter(s => s.kind === 'counter').slice(0,3)
  assert.equal(tables.length, 3)
  for (const [station, stock] of [['plates','clean'], ['cups','cleanCups']]) {
    assert.equal(room.game[stock], 3)
    for (const table of tables) {
      assert.equal(use(station), '')
      assert.equal(use(table.id), '')
    }
    assert.equal(room.game[stock], 0)
    assert.match(use(station), /restock/)
    assert.equal(chef.item, null)
    for (const table of tables) {
      assert.equal(use(table.id), '')
      assert.equal(use(station), '')
    }
    assert.equal(room.game[stock], 3)
  }
})

test('every restaurant honours its greeting and serves shuffled tickets for one to four chefs', () => {
  for (const [shop, {pool}] of Object.entries(SHOPS)) {
    for (const difficulty of Object.keys(DIFFICULTIES)) {
      for (let size = 1; size <= 4; size++) {
        const players = new Map(Array.from({length:size}, (_, color) => [color, {color, socketId:String(color)}]))
        const room = {shop, difficulty, players}
        prepareOpening(room)
        const {recipe,customer} = room.opening
        startMatch(room, 1000)
        const game = room.game
        assert.equal(game.orders[0].recipe, recipe)
        assert.equal(game.orders[0].customer, customer)
        const [x,y] = stationPaths(room.stations).guests
        const chef = Object.assign(players.get(0), {x,y})
        const seen = new Set()
        let previous
        let now = 1000
        for (let i = 0; i < pool.length && now <= game.endsAt - 30000; i++) {
          tickMatch(room, now, 0)
          const order = game.orders[0]
          assert.notEqual(order.customer, previous)
          previous = order.customer
          assert.equal(interact(room, chef, false, now), '')
          assert.ok(order.accepted && pool.includes(order.recipe) && !seen.has(order.recipe))
          seen.add(order.recipe)
          game.orders.shift()
          now = game.nextOrder
        }
      }
    }
  }
})

test('replays change the opening ticket and shuffles avoid back-to-back repeats', () => {
  const room = { difficulty: 'Easy', shop: 'kopitiam', players: new Map([['chef', { color: 0, socketId: 'chef' }]]) }
  const original = [...SHOPS.kopitiam.pool]
  let previous
  for (let round = 0; round < 8; round++) {
    startMatch(room, 1000)
    const game = room.game
    const opener = game.orders[0].recipe
    assert.notEqual(opener, previous)
    previous = opener
    let last = opener
    for (let i = 0; i < original.length; i++) {
      game.orders.length = 0
      tickMatch(room, game.nextOrder, 0)
      assert.notEqual(game.orders[0].recipe, last)
      last = game.orders[0].recipe
    }
  }
  assert.deepEqual(SHOPS.kopitiam.pool, original)
})

test('fast solo service keeps bringing customers and optional last calls do not cost stars', () => {
  const chef = {color:0, socketId:'chef'}
  const room = {difficulty:'Easy', players:new Map([[0,chef]])}
  startMatch(room, 1000)
  const {game} = room
  function serve(now, elapsed) {
    const [order] = game.orders
    Object.assign(chef, {x:11.5,y:4.5})
    assert.equal(interact(room, chef, false, now), '')
    Object.assign(chef, {x:12.5,item:{kind:'dish',name:order.recipe}})
    assert.equal(interact(room, chef, false, now + elapsed), '')
    assert.equal(game.orders.length, 1)
    assert.equal(game.orders[0].id, order.id + 1)
    assert.ok(game.nextOrder > now + elapsed)
  }
  for (let i = 0; i < 12; i++) serve(1200 + i * 18000, 17000)
  assert.equal(game.speedBonus, 12)
  assert.equal(game.score, 24)
  assert.ok(game.orders[0].optional)
  serve(game.endsAt - 22000, 12000)
  assert.equal(game.score, 25)
  tickMatch(room, game.endsAt, 0)
  assert.equal(game.missed, 0)
  assert.equal(game.orders.length, 0)
  assert.equal(serviceStars(game.served,game.missed), 6)
})

test('scheduled arrivals continue past the former two-ticket solo cap', () => {
  const chef = {color:0, socketId:'chef'}
  const room = {difficulty:'Easy', players:new Map([[0,chef]])}
  startMatch(room, 1000)
  const {game} = room
  Object.assign(chef, {x:11.5,y:4.5})
  assert.equal(interact(room, chef, false, 1200), '')
  tickMatch(room, game.nextOrder, 0)
  assert.equal(interact(room, chef, false, game.lastArrival), '')
  tickMatch(room, game.nextOrder, 0)
  assert.equal(game.orders.length, 3)
})

test('quick two-ingredient orders expire sooner and closing counts missed orders for the score and stars', () => {
  const chef = { color: 0, socketId: 'chef' }
  const room = { difficulty: 'Easy', players: new Map([['a', chef], ['b', { color: 1, socketId: 'b' }]]) }
  startMatch(room, 1000)
  const { game } = room
  const [first] = game.orders
  Object.assign(chef, { x: 12.5, y: 4.5, item: { kind: 'dish', name: first.recipe } })
  assert.match(interact(room, chef, false, 1300), /no open ticket/)
  Object.assign(chef, { x: 11.5, y: 4.5 })
  assert.equal(interact(room, chef, false, 1600), '')
  assert.equal(first.accepted, true)
  tickMatch(room, game.nextOrder, 0)
  const rice = game.orders.find(o => o.recipe === 'nasiLemak')
  const ice = game.orders.find(o => o.recipe === 'aisKacang')
  assert.equal(rice.easy, false)
  assert.equal(ice.easy, true)
  assert.ok(ice.timeLimit < rice.timeLimit)
  Object.assign(chef, { x: 12.5, y: 4.5, item: { kind: 'dish', name: first.recipe } })
  assert.equal(interact(room, chef, false, game.lastArrival + 200), '')
  const bonus = game.lastArrival + 200 <= first.bonusDeadline ? 1 : 0
  assert.equal(game.score, 1 + bonus)
  assert.equal(serviceStars(game.served, game.missed), 6)
  tickMatch(room, game.endsAt, 0)
  assert.equal(room.phase, 'playing')
  tickMatch(room, game.endsAt + 2200, 0)
  assert.equal(game.missed, 1)
  assert.equal(game.score, bonus)
  assert.equal(serviceStars(game.served, game.missed), 3)
  assert.equal(serviceStars(0, 0), 0)
  assert.equal(serviceStars(50, 1), 5)
  assert.equal(room.phase, 'results')
})

test('joystick pressure controls speed, diagonal input stays capped and releasing stops movement', () => {
  const chef = {color:0, socketId:'walk'}
  const room = {shop:'chickenRice',difficulty:'Easy',players:new Map([[1,chef]])}
  startMatch(room,1000)
  function travel(dx,dy) {
    Object.assign(chef,{x:6.5,y:2.5,dx,dy,inputAt:1100,runTime:0})
    tickMatch(room,1100,.05)
    return Math.hypot(chef.x-6.5,chef.y-2.5)
  }
  const full = travel(1,0)
  assert.ok(Math.abs(travel(1,1)-full)<1e-8)
  assert.ok(Math.abs(travel(.3,.4)-full/2)<1e-8)
  for(let now=1150; now<1800; now+=50) {
    chef.inputAt=now
    tickMatch(room,now,.05)
  }
  assert.equal(chef.runTime,0)
  assert.equal(travel(0,0),0)
})

test('only running into a dropped item causes a five second fall and blocks work and movement', () => {
  const chef = { color: 0, socketId: 'runner' }
  const room = { shop: 'chickenRice', difficulty: 'Easy', players: new Map([[1, chef]]) }
  startMatch(room, 1000)
  Object.assign(chef, { x: 8.5, y: 2.6, item: { kind: 'raw', name: 'chicken' } })
  assert.equal(interact(room, chef, false, 1200), '')
  function move(now) {
    Object.assign(chef, { dx: 1, inputAt: now })
    tickMatch(room, now, .05)
  }
  move(1250)
  assert.equal(chef.dizzyUntil, 0)
  chef.x = 7.9
  move(1300)
  move(1350)
  assert.ok(chef.x > 8.05)
  assert.equal(chef.dizzyUntil, 0)
  chef.x = 5.5
  let now = 1400
  while (!chef.dizzyUntil && now < 3000) move(now += 50)
  assert.equal(chef.dizzyUntil, now + 5000)
  const fallen = chef.x
  move(now + 4999)
  assert.equal(chef.x, fallen)
  interact(room, chef, false, now + 4999)
  assert.equal(chef.item, null)
  assert.equal(interact(room, chef, false, now + 5000), '')
  assert.equal(chef.item.name, 'chicken')
  move(now + 5050)
  assert.ok(chef.x > fallen)
})

test('the mop beside every sink can be carried, used repeatedly and put away', () => {
  for (const shop of [...Object.keys(SHOPS), null]) {
    const chef = { color: 0, socketId: 'cleaner' }
    const room = { difficulty: 'Easy', shop, players: new Map([[1, chef]]) }
    startMatch(room, 1000)
    const rack = room.stations.find(s => s.kind === 'mop')
    const sink = room.stations.find(s => s.kind === 'sink')
    assert.equal(Math.hypot(rack.x-sink.x, rack.y-sink.y), 1)
    const [x,y] = stationPaths(room.stations).mop
    Object.assign(chef, { x, y, item: {kind: 'plate'} })
    assert.match(interact(room, chef, false, 1200), /Free your hands/)
    assert.equal(chef.item.kind, 'plate')
    chef.item = null
    assert.equal(interact(room, chef, false, 1400), '')
    assert.equal(chef.item.kind, 'mop')
    assert.match(interact(room, chef, true, 1600), /puddle/)
    Object.assign(chef, {x: 4.5, y: 2.5})
    const spills = [{kind: 'raw', name: 'water'}, {kind: 'raw', name: 'ice'}, {kind: 'crushed', name: 'crushedIce'}]
    for (const [index, item] of spills.entries()) {
      const now = 1800 + index * 1400
      room.game.floorItems[2 * WIDTH + 5] = {x: 5, y: 2, item}
      assert.equal(interact(room, chef, true, now), '')
      tickMatch(room, now + 1200, .05)
      assert.deepEqual(room.game.floorItems, {})
      assert.equal(chef.item.kind, 'mop')
    }
    assert.equal(interact(room, chef, false, 6000), '')
    assert.equal(chef.item, null)
    assert.deepEqual(room.game.floorItems, {})
  }
})

test('spilled water trips a runner and another chef can mop it from the next tile', () => {
  const chef = { color: 0, socketId: 'one' }
  const helper = { color: 1, socketId: 'two' }
  const room = { difficulty: 'Easy', shop: 'chickenRice', players: new Map([[1, chef], [2, helper]]) }
  startMatch(room, 1000)
  Object.assign(helper, { x: 8.5, y: 2.6, item: {kind: 'raw', name: 'water'} })
  assert.equal(interact(room, helper, false, 1200), '')
  assert.match(interact(room, helper, false, 1400), /Mop/)
  assert.equal(helper.item, null)
  helper.x = 9.5
  Object.assign(chef, {x: 5.5, y: 2.6, dx: 1, item: {kind:'cup'}})
  for (let now = 1450; now <= 2600; now += 50) {
    chef.inputAt = now
    tickMatch(room, now, .05)
  }
  assert.ok(chef.dizzyUntil > 2600)
  assert.equal(chef.item.kind, 'cup')
  assert.equal(interact(room, helper, true, 2700), '')
  assert.equal(helper.mop.until, 3900)
  tickMatch(room, 3899, .05)
  assert.equal(Object.keys(room.game.floorItems).length, 1)
  tickMatch(room, 3900, .05)
  assert.deepEqual(room.game.floorItems, {})
  assert.equal(helper.mop, null)
  assert.ok(chef.dizzyUntil > 3900)
})

test('the use action drops items on open floor and picks them up even near a station', () => {
  const first = { color: 0, socketId: 'first' }
  const second = { color: 1, socketId: 'second' }
  const room = { difficulty: 'Easy', players: new Map([['first', first], ['second', second]]) }
  startMatch(room, 1000)
  Object.assign(first, { x: 9.5, y: 2.75, item: { kind: 'dish', name: 'nasiLemak' } })
  Object.assign(second, { x: 9.5, y: 2.75, item: { kind: 'cup' } })
  assert.equal(interact(room, first, false, 1200), '')
  assert.equal(first.item, null)
  assert.match(interact(room, second, false, 1200), /already an item/)
  assert.equal(second.item.kind, 'cup')
  assert.equal(interact(room, first, false, 1400), '')
  assert.equal(first.item.name, 'nasiLemak')
  assert.deepEqual(room.game.floorItems, {})
  assert.equal(interact(room, first, false, 1600), '')
  second.item = null
  second.y = 2.4
  assert.equal(interact(room, second, false, 1600), '')
  assert.deepEqual(second.item, { kind: 'dish', name: 'nasiLemak' })
  assert.deepEqual(room.game.floorItems, {})
})
