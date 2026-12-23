import { floorPlans } from './floorPlans.mjs'
import { SHOPS, SHOP_INGREDIENTS, SHOP_RECIPES } from './shops.mjs'
export { SHOPS }

export const WIDTH = 15
export const HEIGHT = 9
export const COLORS = ['#f36a47', '#3d9d89', '#8266c4', '#eca73d']
export const SPAWNS = [[3.5, 2.5], [6.5, 2.5], [9.5, 2.5], [11.5, 2.5]]
export const STATIONS = [
  ['guests', 'guests', 11, 5], ['crusher', 'crusher', 4, 4],
  ['bilis', 'crate', 1, 1], ['fryer', 'fryer', 2, 3],
  ['rice', 'crate', 2, 1], ['sambal', 'crate', 3, 1], ['cucumber', 'crate', 4, 1],
  ['pineapple', 'crate', 5, 1], ['dressing', 'crate', 6, 1],
  ['boardA', 'board', 7, 1], ['boardB', 'board', 8, 1],
  ['potA', 'pot', 9, 1], ['potB', 'pot', 10, 1], ['grill', 'grill', 11, 1],
  ['noodles', 'crate', 8, 3], ['prawn', 'crate', 9, 3], ['sprouts', 'crate', 10, 3],
  ['broth', 'crate', 7, 3],
  ['chicken', 'crate', 12, 1], ['peanut', 'crate', 13, 1],
  ['mix', 'mix', 5, 4], ['shave', 'shave', 9, 5],
  ['plates', 'plates', 13, 3], ['serve', 'serve', 12, 4], ['serveRight', 'serve', 13, 4],
  ['dirty', 'dirty', 13, 6], ['sink', 'sink', 11, 7], ['mop', 'mop', 12, 7], ['bin', 'bin', 3, 7],
  ['ice', 'crate', 8, 7], ['beans', 'crate', 9, 7], ['syrup', 'crate', 10, 7],
  ['counterB', 'counter', 6, 4], ['counterC', 'counter', 8, 4],
  ['counterE', 'counter', 7, 7]
].map(([id, kind, x, y]) => ({ id, kind, x, y }))
export const INGREDIENTS = {
  ...SHOP_INGREDIENTS,
  bilis: { name: 'Ikan bilis', label: 'IKAN BILIS', color: '#aa7650' },
  rice: { name: 'Coconut rice', label: 'RICE', color: '#fff0cc' },
  sambal: { name: 'Sambal', label: 'SAMBAL', color: '#cf482d' },
  cucumber: { name: 'Cucumber', label: 'CUCUMBER', color: '#69a85e', chop: true },
  pineapple: { name: 'Pineapple', label: 'PINEAPPLE', color: '#e9b747', chop: true },
  dressing: { name: 'Rojak sauce', label: 'ROJAK SAUCE', color: '#884827' },
  noodles: { name: 'Flat rice noodles', label: 'NOODLES', color: '#eed498' },
  broth: { name: 'Curry broth', label: 'CURRY BROTH', color: '#de783b' },
  prawn: { name: 'Prawns', label: 'PRAWNS', color: '#fb8c79' },
  sprouts: { name: 'Bean sprouts', label: 'SPROUTS', color: '#d2dc8c' },
  chicken: { name: 'Chicken', label: 'CHICKEN', color: '#eea48a', chop: true },
  peanut: { name: 'Peanut sauce', label: 'PEANUT SAUCE', color: '#ad733e' },
  crushedIce: { name: 'Crushed ice', label: 'CRUSHED ICE', color: '#caf7ff' },
  ice: { name: 'Ice', label: 'ICE', color: '#a6e1ef' },
  beans: { name: 'Red beans', label: 'RED BEANS', color: '#a04b5c' },
  syrup: { name: 'Rose syrup', label: 'ROSE SYRUP', color: '#ee689a' }
}
export const METHODS = {
  pot: { label: 'Stove', action: 'Cook', busy: 'Cooking', hot: true, scale: 1 },
  grill: { label: 'Grill', action: 'Grill', busy: 'Grilling', hot: true, scale: 0.9 },
  mix: { label: 'Mixing bowl', action: 'Toss', busy: 'Tossing', hot: false, scale: 0.48 },
  shave: { label: 'Ice station', action: 'Shave and top', busy: 'Shaving and topping', hot: false, scale: 0.6 }
}
export const RECIPES = {
  ...SHOP_RECIPES,
  nasiLemak: { name: 'Nasi Lemak', station: 'pot', ingredients: ['rice', 'sambal', 'cucumber', 'bilis'], method: 'Cook at the stove', color: '#5a955d', points: 110 },
  rojak: { name: 'Fruit Rojak', station: 'mix', ingredients: ['cucumber', 'pineapple', 'dressing'], method: 'Toss in the mixing bowl', color: '#b76538', points: 110 },
  aisKacang: { name: 'Ais Kacang', station: 'shave', ingredients: ['crushedIce', 'beans', 'syrup'], method: 'Shave and top at the ice station', color: '#db659a', points: 90 },
  charKwayTeow: { name: 'Char Kway Teow', station: 'pot', ingredients: ['noodles', 'prawn', 'sprouts'], method: 'Stir-fry at the stove', color: '#bd6a3c', points: 110 },
  satay: { name: 'Chicken Satay', station: 'grill', ingredients: ['chicken', 'peanut'], method: 'Cook on the grill', color: '#d49542', points: 90 },
  laksa: { name: 'Curry Laksa', station: 'pot', ingredients: ['broth', 'noodles', 'prawn'], method: 'Simmer at the stove', color: '#ce6442', points: 110 }
}
// The second half of these recipes needs a chef back at the station.
export const FINISH = {
  chickenRice: 'Vent steam', rotiCanai: 'Flip', rotiTissue: 'Flip', tehTarik: 'Pull tea',
  blackCoffee: 'Strain', whiteCoffee: 'Strain'
}
export const TRAINING_RECIPES = ['rojak', 'nasiLemak', 'laksa', 'aisKacang']
export const grades = [
  { name: 'Apprentice', min: 0, difficulty: 'Easy', pace: 1 },
  { name: 'Chef', min: 10, difficulty: 'Normal', pace: .85 },
  { name: 'Master Chef', min: 30, difficulty: 'Hard', pace: .7 }
]
export function gradeFor(score) {
  return grades.findLast(grade => score >= grade.min) ?? grades[0]
}

const service = { duration: 210000, orderLife: 78000, interval: 23000, cook: 4200, burn: 23000, plates: 3, cups: 3 }
export const DIFFICULTIES = {
  Easy: { ...service, category: 'Rice & dessert', pool: ['nasiLemak', 'aisKacang'] },
  Normal: { ...service, category: 'Hot favourites', pool: ['nasiLemak', 'charKwayTeow', 'satay'] },
  Hard: { ...service, category: 'Full hawker menu', pool: ['rojak', 'charKwayTeow', 'aisKacang', 'satay', 'nasiLemak'] }
}

export function recipeFor(difficulty, id) {
  const recipe = RECIPES[id]
  if (difficulty === 'Easy' && id === 'nasiLemak') return { ...recipe, ingredients: ['rice', 'cucumber', 'bilis'], included: 'Sambal is provided at the stove.' }
  if (difficulty === 'Easy' && id === 'aisKacang') return { ...recipe, ingredients: ['crushedIce', 'beans'], included: 'Rose syrup is provided at the ice station.' }
  return recipe
}

export function menuFor(difficulty, training, shop) {
  if (training) return [training]
  return shop ? SHOPS[shop].pool : DIFFICULTIES[difficulty].pool
}

// Free play uses the difficulty-based layout. Restaurants use their own fixed
// plans so the stations learned in training stay put in solo and team service.
function buildStations(difficulty, pool) {
  const recipes = pool.map(id => recipeFor(difficulty, id))
  const ingredients = new Set(recipes.flatMap(recipe => recipe.ingredients))
  const needsCrusher = ingredients.delete('crushedIce')
  if (needsCrusher) ingredients.add('ice')
  const methods = new Set(recipes.map(recipe => recipe.station))
  const stations = STATIONS.filter(station => {
    if (station.kind === 'crusher') return needsCrusher
    if (station.kind === 'crate') return ingredients.has(station.id)
    if (station.kind === 'fryer') return ingredients.has('bilis')
    return !Object.hasOwn(METHODS, station.kind) || methods.has(station.kind)
  })
  return stations
}

const fixtures = {
  ...Object.fromEntries(STATIONS.map(({ id, kind }) => [id, kind])),
  oven: 'oven', cups: 'cups', cupReturn: 'cupReturn', counterF: 'counter'
}

function restaurantLayout(shop) {
  return floorPlans[shop].flatMap((row, y) => {
    const cells = row.split(/\s+/)
    if (cells.length !== WIDTH - 2) throw new Error('Invalid floor plan row in ' + shop)
    return cells.flatMap((id, x) => {
      if (id === '.') return []
      const kind = Object.hasOwn(INGREDIENTS, id) ? 'crate' : fixtures[id]
      if (!kind) throw new Error('Unknown station in ' + shop + ': ' + id)
      return [{ id, kind, x: x + 1, y: y + 1 }]
    })
  })
}

const stationLayouts = Object.fromEntries(Object.entries(DIFFICULTIES).map(([level, rules]) => [level, buildStations(level, rules.pool)]))
const trainingLayouts = Object.fromEntries(TRAINING_RECIPES.map(id => [id, buildStations('Hard', [id])]))
const shopLayouts = Object.fromEntries(Object.keys(SHOPS).map(id => [id, restaurantLayout(id)]))

export function movable(station) {
  return !['guests', 'serve', 'sink', 'mop'].includes(station.kind)
}

export function layoutChanged(shop, saved, plan) {
  const before = stationsFor('Easy', null, shop, saved)
  return stationsFor('Easy', null, shop, plan).some(({id, kind}, i) =>
    kind !== before[i].kind || (kind === 'crate' && id !== before[i].id))
}

// Swap occupied slots only, preserving walkways, spawn points and service access.
export function validPlan(shop, plan) {
  const slots = shopLayouts[shop]
  return Array.isArray(plan) && plan.length === slots.length && new Set(plan).size === slots.length &&
    slots.every((s, i) => plan[i] === s.id || (movable(s) && slots.some(other => other.id === plan[i] && movable(other))))
}

export function stationsFor(difficulty, training, shop, plan) {
  if (shop) {
    const base = shopLayouts[shop]
    if (!plan || !validPlan(shop, plan)) return base
    const byId = new Map(base.map(s => [s.id, s]))
    return base.map(({x,y}, i) => ({ ...byId.get(plan[i]), x, y }))
  }
  return training ? trainingLayouts[training] : stationLayouts[difficulty]
}

export function isSpill(item) {
  return (item?.kind === 'raw' && (item.name === 'water' || item.name === 'ice')) ||
    (item?.kind === 'crushed' && item.name === 'crushedIce')
}

export function nearestSpill(player, floorItems) {
  let nearest
  let distance = 1.4
  for (const drop of Object.values(floorItems)) {
    if (!isSpill(drop.item)) continue
    const next = Math.hypot(drop.x + .5 - player.x, drop.y + .5 - player.y)
    if (next < distance) {
      nearest = drop
      distance = next
    }
  }
  return nearest
}

export function nearestStation(x, y, stations = STATIONS) {
  let nearest
  // Allow sideways drift across the adjacent tile without reaching farther forward.
  let distance = Math.hypot(1.05, .5)
  for (const station of stations) {
    const dx = station.x + .5 - x
    const dy = station.y + .5 - y
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= 1.05) continue
    const next = Math.hypot(dx, dy)
    if (next < distance) {
      nearest = station
      distance = next
    }
  }
  return nearest
}

export function serviceStars(served, missed) {
  const total = served + missed
  return total ? Math.floor(6 * served / total) : 0
}
