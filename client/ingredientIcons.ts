// Three pink, freshly cut pieces with a dark edge for small kitchen sprites.
const piece = `<path fill="#e77664" d="M1 9Q1 6 4 5L14 1Q16 0 19 2L29 7Q31 8 31 11L30 22L17 28L3 24Q1 23 1 20Z"/>
  <path fill="#ffb99c" d="M2 8L15 2Q17 1 20 3L30 8L17 15Z"/>
  <path fill="#fa9685" d="M2 9L17 15V27L3 23Z"/>
  <path fill="none" stroke="#fff2db" stroke-width="3" d="M10 8L16 5L21 7"/>`

const dicedChicken = 'data:image/svg+xml;base64,' + btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64">
  <ellipse cx="32" cy="51" rx="29" ry="8" fill="#622d20" opacity=".22"/>
  <g stroke="#772f29" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">
    <g transform="translate(16 5) rotate(8 16 14)">${piece}</g>
    <g transform="translate(2 27) rotate(-10 16 14)">${piece}</g>
    <g transform="translate(31 29) rotate(9 16 14)">${piece}</g>
  </g>
</svg>`)

// Overlapping slices, drawn with the rind facing forward so they read at ticket size.
function radial(count: number, shape: string) {
  return Array.from({length: count}, (_, i) => `<g transform="rotate(${360 * i / count})">${shape}</g>`).join('')
}

function slices(slice: string, back: string, front: string) {
  return 'data:image/svg+xml;base64,' + btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 100 100">
    <g transform="${back}">${slice}</g><g transform="${front}">${slice}</g>
  </svg>`)
}

const cucumber = slices(`
  <ellipse cy="7" rx="30" ry="23" fill="#47811b" stroke="#244d10" stroke-width="3"/>
  <path d="M-24 20Q-4 36 24 20" fill="none" stroke="#275c12" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 8"/>
  <ellipse rx="30" ry="23" fill="#ecf498" stroke="#518521" stroke-width="3"/>
  <g transform="scale(1 .76)">
    <circle r="24" fill="#f6ffc8"/>
    ${radial(3, `<path d="M0 -2Q-20 -19 0 -21Q20 -19 0 -2" fill="#acc25a"/>
      <path d="M-1 -6Q-12 -16 -5 -16Q-1 -16 -1 -6M1 -6Q12 -16 5 -16Q1 -16 1 -6" fill="#fffbd0"/>`)}
  </g>`, 'translate(68 39) rotate(9) scale(.94)', 'translate(34 56) rotate(-19)')

const pineapple = slices(`
  <ellipse cy="8" rx="30" ry="22" fill="#c75d0c" stroke="#973f08" stroke-width="3"/>
  <path d="M-28 13L-20 23L-12 18L-3 28L6 20L16 25L26 14" fill="none" stroke="#ffb338" stroke-width="5" stroke-linejoin="round"/>
  <g transform="scale(1 .74)">
    <circle r="29" fill="#ffe65c" stroke="#d5840d" stroke-width="4"/>
    ${radial(10, `<circle cy="-24" r="6" fill="#ffe65c"/>
      <path d="M0 -10Q-6 -24 0 -25Q6 -24 0 -10" fill="#f6af06"/>
      <path d="M4 -11L9 -24" stroke="#fff6a3" stroke-width="2.5"/>`)}
    <circle r="7" fill="#fff5a0" stroke="#f2b314" stroke-width="3"/>
  </g>`, 'translate(31 52) rotate(-13) scale(.94)', 'translate(68 41) rotate(9)')

export const choppedIcons: Record<string, string> = { chicken: dicedChicken, cucumber, pineapple }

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
