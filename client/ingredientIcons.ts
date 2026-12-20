// Three pink, freshly cut pieces with a dark edge for small kitchen sprites.
const piece = `<path fill="#e77664" d="M1 9Q1 6 4 5L14 1Q16 0 19 2L29 7Q31 8 31 11L30 22L17 28L3 24Q1 23 1 20Z"/>
  <path fill="#ffb99c" d="M2 8L15 2Q17 1 20 3L30 8L17 15Z"/>
  <path fill="#fa9685" d="M2 9L17 15V27L3 23Z"/>
  <path fill="none" stroke="#fff2db" stroke-width="3" d="M10 8L16 5L21 7"/>`

export const dicedChicken = 'data:image/svg+xml;base64,' + btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64">
  <ellipse cx="32" cy="51" rx="29" ry="8" fill="#622d20" opacity=".22"/>
  <g stroke="#772f29" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">
    <g transform="translate(16 5) rotate(8 16 14)">${piece}</g>
    <g transform="translate(2 27) rotate(-10 16 14)">${piece}</g>
    <g transform="translate(31 29) rotate(9 16 14)">${piece}</g>
  </g>
</svg>`)

const icons: Record<string, string> = {
  bilis: '🐟', rice: '🍚', fragrantRice: '🍚', sambal: '🌶️', cucumber: '🥒',
  pineapple: '🍍', dressing: '🥣', noodles: '🍜', broth: '🍲', prawn: '🦐',
  sprouts: '🌱', chicken: '🍗', roastedChicken: '🍖', peanut: '🥜', ice: '🧊',
  crushedIce: '❄️', beans: '🫘', syrup: '🌹', soy: '🥣', charSiew: '🥩', roastGlaze: '🍯',
  barley: '🌾', water: '💧', herbalTea: '🌿', dough: '🫓', sugar: '🧂',
  yellowNoodles: '🍝', wokSauce: '🥣', tea: '🍵', condensedMilk: '🥛',
  curry: '🍛', vegetables: '🥬', paprikSauce: '🌶️', panNoodles: '🍜',
  mince: '🥩', stock: '🍲', bread: '🍞', kaya: '🥥', butter: '🧈',
  coffee: '☕', egg: '🥚'
}

export function ingredientIcon(id: string) {
  return icons[id] ?? '🥣'
}
