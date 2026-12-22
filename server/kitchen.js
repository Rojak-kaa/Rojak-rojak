import { FINISH, grades, DIFFICULTIES, HEIGHT, INGREDIENTS, METHODS, menuFor, isSpill, nearestSpill, nearestStation, recipeFor, RECIPES, SPAWNS, stationsFor, WIDTH } from '../shared/kitchen.mjs'

const CHOP_TIME = 1500
const WASH_TIME = 2200
const FRY_TIME = 2600
const ROAST_TIME = 4600
const SPEED = 3.75
const RUN_UP = .4
const DIZZY_MS = 5000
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

function crewSize(room) {
  return Math.max(1, [...room.players.values()].filter(p => p.socketId).length)
}

function arrivalDelay(room) {
  return Math.round([0, 41000, 26000, 18000, 13500][crewSize(room)] * room.matchRules.pace * room.arrivalFactor)
}

function customerAfter(previous) {
  return previous == null ? Math.floor(Math.random() * 4) : (previous + 1 + Math.floor(Math.random() * 3)) % 4
}

export function prepareOpening(room) {
  const pool = menuFor(room.difficulty, room.training, room.shop)
  const choices = pool.filter(id => id !== room.lastOpener)
  room.opening = {
    recipe: choices[Math.floor(Math.random() * choices.length)] ?? pool[0],
    customer: customerAfter(room.lastCustomer)
  }
}

export function startMatch(room, now, countdown = 0) {
  now += countdown
  const solo = room.players.size === 1
  const difficulty = DIFFICULTIES[room.difficulty]
  const rules = solo ? {
    ...difficulty,
    duration: difficulty.duration + 30000,
    orderLife: difficulty.orderLife + 40000,
    burn: difficulty.burn + 10000
  } : difficulty
  const pace = room.shop && !room.training ? grades.find(g => g.difficulty === room.difficulty).pace : 1
  room.matchRules = { ...rules, pace, orderLife: Math.round(rules.orderLife * pace), pool: menuFor(room.difficulty, room.training, room.shop) }
  room.stations = stationsFor(room.difficulty, room.training, room.shop, room.plan)
  room.blocked = new Set(room.stations.map(({ x, y }) => y * WIDTH + x))
  room.recipes = room.matchRules.pool.map(id => [id, recipeFor(room.difficulty, id)])
  room.orderBag = []
  if (!room.opening) prepareOpening(room)
  room.arrivalFactor = .93 + Math.random() * .14
  room.phase = 'playing'
  for (const player of room.players.values()) {
    const [x, y] = SPAWNS[player.color]
    Object.assign(player, { x, y, item: null, dx: 0, dy: 0, inputAt: 0, actionAt: 0, runTime: 0, dizzyUntil: 0, mop: null, droppedAt: null, facing: 1, served: 0 })
  }
  room.game = {
    startsAt: now,
    solo, duration: rules.duration, orderLife: room.matchRules.orderLife, endsAt: now + rules.duration, lastArrival: now, nextOrder: now + arrivalDelay(room), sequence: 0,
    score: 0, speedBonus: 0, bonusUntil: 0, served: 0, missed: 0, streak: 0, bestStreak: 0, clean: rules.plates, dirty: 0,
    cleanCups: room.stations.some(station => station.kind === 'cups') ? rules.plates : 0, dirtyCups: 0,
    orders: [], floorItems: {}, stations: Object.fromEntries(room.stations.map(({ id }) => [id, { item: null, ingredients: [], status: 'empty', until: 0 }]))
  }
  addOrder(room, now)
}

function ingredientKind(name) {
  if (name === 'crushedIce') return 'crushed'
  if (name === 'bilis') return 'fried'
  if (name === 'roastedChicken') return 'roasted'
  return INGREDIENTS[name].chop ? 'chopped' : 'raw'
}

function advanceStation(room, state, now) {
  if (!state.until || now < state.until) return
  const finishedAt = state.until
  state.until = 0
  if (state.status === 'firstSide') {
    state.status = 'finish'
    if (METHODS[RECIPES[state.recipe].station].hot) {
      state.until = finishedAt + room.matchRules.burn
      if (now >= state.until) Object.assign(state, { status: 'burned', until: 0 })
    }
  } else if (state.status === 'chopping') {
    state.item = { kind: 'chopped', name: state.item.name }
    state.status = 'ready'
  } else if (state.status === 'washing') {
    room.game[state.item?.kind === 'dirtyCup' ? 'cleanCups' : 'clean']++
    state.item = null
    state.status = 'empty'
  } else if (['frying', 'roasting', 'cooking'].includes(state.status)) {
    if (state.status === 'frying') state.item = { kind: 'fried', name: 'bilis' }
    if (state.status === 'roasting') state.item = { kind: 'roasted', name: 'roastedChicken' }
    const hot = state.status !== 'cooking' || METHODS[RECIPES[state.recipe].station].hot
    const burnsAt = finishedAt + room.matchRules.burn
    state.status = hot && now >= burnsAt ? 'burned' : 'cooked'
    if (hot && state.status === 'cooked') state.until = burnsAt
  } else if (state.status === 'cooked' || state.status === 'finish') {
    state.status = 'burned'
  }
  if (state.status === 'burned') state.item = null
}

// Shuffle a private copy so training, recipe matching and other rooms stay independent.
function drawRecipe(room) {
  const bag = room.orderBag
  if (!bag.length) {
    bag.push(...room.matchRules.pool)
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[bag[i], bag[j]] = [bag[j], bag[i]]
    }
    if (room.opening) {
      const index = bag.indexOf(room.opening.recipe)
      ;[bag[bag.length - 1], bag[index]] = [bag[index], bag[bag.length - 1]]
    } else if (bag.length > 1 && bag.at(-1) === room.lastRecipe) {
      const j = Math.floor(Math.random() * (bag.length - 1))
      ;[bag[bag.length - 1], bag[j]] = [bag[j], bag[bag.length - 1]]
    }
  }
  room.lastRecipe = bag.pop()
  if (!room.game.sequence) room.lastOpener = room.lastRecipe
  return room.lastRecipe
}

function addOrder(room, now) {
  const game = room.game
  const rules = room.matchRules
  const optional = !room.training && game.endsAt - now < 30000
  const recipe = drawRecipe(room)
  const details = recipeFor(room.difficulty, recipe)
  const easy = details.ingredients.length === 2 && Math.round(rules.cook * METHODS[details.station].scale) < 5000
  const timeLimit = Math.min(Math.max(30000, rules.orderLife - (easy ? 26000 : 0)), game.endsAt - now)
  const customer = room.opening?.customer ?? customerAfter(room.lastCustomer)
  room.lastCustomer = customer
  room.opening = null
  game.orders.push({ accepted: false, optional, id: ++game.sequence, customer, recipe, easy, timeLimit, expiresAt: room.training ? Number.MAX_SAFE_INTEGER : now + Math.min(timeLimit, 35000) })
}

function welcomeCustomer(room, now) {
  addOrder(room, now)
  room.game.lastArrival = now
  room.arrivalFactor = .93 + Math.random() * .14
  room.game.nextOrder = now + arrivalDelay(room)
}

function updateScore(game) {
  game.score = Math.max(0, game.served + game.speedBonus - game.missed)
}

export function tickMatch(room, now, delta) {
  const game = room.game
  if (now < game.startsAt) return
  const missed = game.orders.filter(order => order.expiresAt <= now && (!order.optional || order.accepted)).length
  game.orders = game.orders.filter(order => order.expiresAt > now)
  if (missed) {
    game.missed += missed
    game.streak = 0
    updateScore(game)
  }
  if (!room.training && now >= game.endsAt) {
    if (now >= game.endsAt + 2200) room.phase = 'results'
    return
  }
  game.nextOrder = game.lastArrival + arrivalDelay(room)
  if (!room.training && now >= game.nextOrder && game.endsAt - now >= 30000) {
    welcomeCustomer(room, now)
  }
  for (const state of Object.values(game.stations)) advanceStation(room, state, now)
  for (const player of room.players.values()) {
    if (player.mop && now >= player.mop.until) {
      const key = player.mop.y * WIDTH + player.mop.x
      if (isSpill(game.floorItems[key]?.item)) delete game.floorItems[key]
      player.mop = null
    }
    const length = Math.hypot(player.dx, player.dy)
    if (!length || !player.socketId || now - player.inputAt > 350 || player.dizzyUntil > now || player.mop) {
      player.runTime = 0
      continue
    }
    // A short tap walks safely. Sustained movement accelerates to running speed.
    const strength = Math.min(1, length)
    const step = SPEED * delta * strength * (.65 + .35 * player.runTime / RUN_UP)
    const fromX = player.x, fromY = player.y
    const dx = fromX + player.dx / length * step
    const dy = fromY + player.dy / length * step
    if (walkable(dx, player.y, room.blocked)) player.x = dx
    if (walkable(player.x, dy, room.blocked)) player.y = dy
    if (Math.abs(player.dx) > .04) player.facing = Math.sign(player.dx)
    const travelled = Math.hypot(player.x - fromX, player.y - fromY)
    player.runTime = strength < .8 || travelled < step * .9 ? 0 : Math.min(RUN_UP, player.runTime + delta)
    const key = Math.floor(player.y) * WIDTH + Math.floor(player.x)
    if (key === player.droppedAt) continue
    player.droppedAt = null
    const drop = game.floorItems[key]
    if (drop && player.runTime >= RUN_UP && travelled > 0) {
      const distance = (x, y) => Math.hypot(x - drop.x - .5, y - drop.y - .5)
      if (distance(fromX, fromY) > .45 && distance(player.x, player.y) <= .45) {
        player.dizzyUntil = now + DIZZY_MS
        player.runTime = 0
      }
    }
  }
}

function beginAction(player, now) {
  if (now - player.actionAt < 180) return false
  player.actionAt = now
  return true
}

function dropOrPickUp(floorItems, player) {
  const x = Math.floor(player.x)
  const y = Math.floor(player.y)
  const key = y * WIDTH + x
  if (player.item) {
    if (floorItems[key]) return 'There’s already an item here. Move to a clear tile.'
    floorItems[key] = { x, y, item: player.item }
    player.droppedAt = key
    player.item = null
  } else {
    if (!floorItems[key]) return 'Stand on a dropped item and press E to pick it up.'
    if (isSpill(floorItems[key].item)) return 'Space · Mop water'
    player.item = floorItems[key].item
    delete floorItems[key]
  }
  return ''
}

export function interact(room, player, start, now) {
  const game = room.game
  if (!room.training && now >= game.endsAt) return 'Time is up.'
  if (now < player.dizzyUntil || player.mop || !beginAction(player, now)) return ''
  const equipped = player.item?.kind === 'mop'
  if (equipped && !start) {
    player.item = null
    return ''
  }
  if (start && (!player.item || equipped)) {
    const spill = nearestSpill(player, game.floorItems)
    if (spill) {
      if ([...room.players.values()].some(p => p.mop?.x === spill.x && p.mop.y === spill.y)) return 'Mopping…'
      player.mop = { x: spill.x, y: spill.y, until: now + 1200 }
      player.runTime = 0
      return ''
    }
    if (equipped) return 'Move closer to a puddle.'
  }
  const speed = tool => 1 - (player.gear?.[tool] ?? 0) * .1
  const station = nearestStation(player.x, player.y, room.stations)
  const floorKey = Math.floor(player.y) * WIDTH + Math.floor(player.x)
  if (!start && (!station || (!player.item && game.floorItems[floorKey]))) {
    return dropOrPickUp(game.floorItems, player)
  }
  if (!station) return 'Move closer to a station.'
  const state = game.stations[station.id]
  advanceStation(room, state, now)
  const item = player.item
  const reset = () => Object.assign(state, { item: null, hits: 0, recipe: null, ingredients: [], status: 'empty', until: 0 })
  const take = next => { player.item = next; return '' }

  switch (station.kind) {
    case 'mop':
      if (item) return 'Free your hands to take the mop.'
      if (start) return 'E · Take mop'
      return take({ kind: 'mop' })
    case 'guests': {
      if (start) return 'Use E to take an order.'
      const order = game.orders.find(o => !o.accepted && o.expiresAt > now)
      if (!order) return 'No customers waiting.'
      order.accepted = true
      if (!room.training) {
        order.timeLimit = Math.min(order.timeLimit, game.endsAt - now)
        order.expiresAt = now + order.timeLimit
        order.bonusDeadline = now + order.timeLimit / 2
      }
      return ''
    }
    case 'crusher':
      if (!start && item?.name === 'ice' && !state.item) {
        Object.assign(state, { item, hits: 0, status: 'raw' })
        return take(null)
      }
      if (start && state.status === 'raw') {
        if (++state.hits === 3) Object.assign(state, { status: 'ready', item: { name: 'crushedIce', kind: 'crushed' } })
        return ''
      }
      if (!start && !item && state.item) {
        const ice = state.item
        reset()
        return take(ice)
      }
      return 'Load ice with E, press Space three times, then collect with E.'
    case 'crate':
      return !start && !item ? take({ kind: 'raw', name: station.id }) : 'Use E with empty hands to grab an ingredient.'
    case 'counter':
      if (start) return 'Use E to place or pick up items.'
      if (item && state.item) return 'This counter is occupied.'
      ;[player.item, state.item] = [state.item, item]
      return ''
    case 'board':
      if (start) {
        if (state.status !== 'raw') return 'Place a fresh ingredient first.'
        Object.assign(state, { status: 'chopping', until: now + Math.round(CHOP_TIME * speed('knife')) })
        return ''
      }
      if (state.status === 'chopping') return 'Chopping…'
      if (!item && state.item) {
        const next = state.item
        reset()
        return take(next)
      }
      if (item?.kind === 'raw' && INGREDIENTS[item.name].chop && !state.item) {
        Object.assign(state, { item, status: 'raw' })
        return take(null)
      }
      return 'Use E to place an ingredient marked for chopping, then press Space.'
    case 'fryer':
      if (state.status === 'burned') {
        if (!start) return 'Press Space to clear the burned ikan bilis.'
        reset()
        return ''
      }
      if (state.status === 'frying') return 'Frying ikan bilis…'
      if (start && state.status === 'raw') {
        Object.assign(state, { status: 'frying', until: now + Math.round(FRY_TIME * speed('pan')) })
        return ''
      }
      if (!start && !item && state.item) {
        const next = state.item
        reset()
        return take(next)
      }
      if (!start && item?.kind === 'raw' && item.name === 'bilis' && state.status === 'empty') {
        Object.assign(state, { item, status: 'raw' })
        return take(null)
      }
      return 'Load raw ikan bilis with E, press Space to fry, then collect it with E.'
    case 'oven':
      if (state.status === 'burned') {
        if (!start) return 'Press Space to clear the burned chicken.'
        reset()
        return ''
      }
      if (state.status === 'roasting') return 'Roasting chicken…'
      if (start && state.status === 'raw') {
        Object.assign(state, { status: 'roasting', until: now + Math.round(ROAST_TIME * speed('pan')) })
        return ''
      }
      if (!start && !item && state.item) {
        const chicken = state.item
        reset()
        return take(chicken)
      }
      if (!start && item?.name === 'chicken' && ['raw', 'chopped'].includes(item.kind) && state.status === 'empty') {
        Object.assign(state, { item, status: 'raw' })
        return take(null)
      }
      if (item?.name === 'soy') return 'Chicken Rice: add chopped chicken, soy dressing and fragrant rice at the stove.'
      return 'Load whole or chopped chicken with E, press Space to roast, then collect it with E.'
    case 'pot':
    case 'grill':
    case 'mix':
    case 'shave': {
      const method = METHODS[station.kind]
      const recipes = room.recipes.filter(([, recipe]) => recipe.station === station.kind)
      if (start && state.status === 'burned') {
        reset()
        return ''
      }
      if (state.status === 'firstSide') return method.busy + '…'
      if (state.status === 'finish') {
        if (!start) return FINISH[state.recipe] + ' · Space'
        if (state.recipe === 'tehTarik') {
          state.hits = (state.hits ?? 0) + 1
          if (state.hits < 3) return ''
        }
        if (['blackCoffee', 'whiteCoffee'].includes(state.recipe) && item?.kind !== 'cup') return 'Bring a clean cup to strain the coffee.'
        Object.assign(state, { status: 'cooking', until: now + Math.ceil(speed('pan') * method.scale * room.matchRules.cook / 2) })
        return ''
      }
      if (start && state.status === 'loaded') {
        const complete = recipes.find(([, recipe]) => recipe.ingredients.length === state.ingredients.length && recipe.ingredients.every(name => state.ingredients.includes(name)))
        if (!complete) return 'Add the remaining ingredients from the order ticket.'
        const pause = FINISH[complete[0]]
        Object.assign(state, { recipe: complete[0], status: pause ? 'firstSide' : 'cooking', until: now + Math.round(speed('pan') * method.scale * room.matchRules.cook / (pause ? 2 : 1)) })
        return ''
      }
      if (!start && state.status === 'cooked' && item?.kind === (RECIPES[state.recipe].vessel ?? 'plate')) {
        const recipe = state.recipe
        reset()
        return take({ kind: 'dish', name: recipe })
      }
      if (!start && !item && state.status === 'loaded') {
        const name = state.ingredients.pop()
        if (!state.ingredients.length) reset()
        return take({ name, kind: ingredientKind(name) })
      }
      if (!start && item?.name && INGREDIENTS[item.name] && ['raw', 'chopped', 'fried', 'roasted', 'crushed'].includes(item.kind) && ['empty', 'loaded'].includes(state.status)) {
        if (item.name === 'chicken' && recipes.some(([, recipe]) => recipe.ingredients.includes('roastedChicken'))) return 'Roast the raw chicken in the oven first.'
        if (item.name === 'ice' && station.kind === 'shave') return 'Crush the ice first.'
        const needed = ingredientKind(item.name)
        if (item.kind !== needed) return needed === 'fried' ? 'Fry the ikan bilis first.' : 'Chop this ingredient first.'
        if (state.ingredients.includes(item.name)) return 'That ingredient is already in this batch.'
        const ingredients = [...state.ingredients, item.name]
        if (!recipes.some(([, recipe]) => ingredients.every(name => recipe.ingredients.includes(name)))) return 'This ingredient does not match the recipe at this station.'
        Object.assign(state, { ingredients, status: 'loaded' })
        return take(null)
      }
      if (state.status === 'burned') return 'Press Space to clear the burned batch.'
      if (state.status === 'cooked') return RECIPES[state.recipe].vessel === 'cup' ? 'Bring a clean cup and press E.' : 'Bring a clean plate and press E.'
      if (state.status === 'cooking') return method.busy + '…'
      return 'Add the ticket ingredients with E, then press Space to start.'
    }
    case 'plates':
    case 'cups': {
      const vessel = station.kind === 'cups' ? 'cup' : 'plate'
      const stock = vessel === 'cup' ? 'cleanCups' : 'clean'
      if (start) return 'Use E to take a clean ' + vessel + '.'
      if (item?.kind === vessel) {
        game[stock]++
        return take(null)
      }
      if (item) return 'Free your hands before taking clean dishware.'
      if (!game[stock]) return 'Wash a dirty ' + vessel + ' to restock.'
      game[stock]--
      return take({ kind: vessel })
    }
    case 'dirty':
    case 'cupReturn': {
      const cup = station.kind === 'cupReturn'
      const stock = cup ? 'dirtyCups' : 'dirty'
      if (!start && !item && game[stock]) {
        game[stock]--
        return take({ kind: cup ? 'dirtyCup' : 'dirty' })
      }
      return 'Use E with empty hands to pick up returned dishware.'
    }
    case 'sink':
      if (state.status === 'washing') return 'This sink is busy.'
      if (!start && ['dirty', 'dirtyCup'].includes(item?.kind) && !state.item) {
        Object.assign(state, { item, status: 'dirty' })
        return take(null)
      }
      if (start && state.status === 'dirty') {
        Object.assign(state, { status: 'washing', until: now + WASH_TIME })
        return ''
      }
      return 'Place dirty dishware with E, then wash with Space.'
    case 'serve': {
      if (start || item?.kind !== 'dish') return 'Bring a plated dish and serve with E.'
      const index = game.orders.findIndex(order => order.accepted && order.recipe === item.name && order.expiresAt > now)
      if (index < 0) return 'There is no open ticket for this dish.'
      const [ticket] = game.orders.splice(index, 1)
      game.streak++
      game.bestStreak = Math.max(game.bestStreak, game.streak)
      returnDishware(game, item)
      game.served++
      if (!room.training && now <= ticket.bonusDeadline) {
        game.speedBonus++
        game.bonusUntil = now + 1800
      }
      updateScore(game)
      player.served++
      if (room.training) room.phase = 'results'
      else if (!game.orders.length) welcomeCustomer(room, now)
      return take(null)
    }
    case 'bin':
      if (start || !item) return 'Use E to discard a held item.'
      returnDishware(game, item)
      return take(null)
    default:
      return ''
  }
}

export function returnDishware(game, item) {
  if (item?.kind === 'plate') game.clean++
  if (item?.kind === 'cup') game.cleanCups++
  if (item?.kind === 'dirtyCup' || (item?.kind === 'dish' && RECIPES[item.name].vessel === 'cup')) game.dirtyCups++
  else if (item?.kind === 'dirty' || item?.kind === 'dish') game.dirty++
}
