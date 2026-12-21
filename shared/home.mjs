export const coinsPerDish = 10
export const upgrades = {
  knife: { name: 'Chef knife', prices: [30, 75, 150] },
  pan: { name: 'Cookware', prices: [50, 100, 200] }
}
export const furniture = {
  wardrobe: { name: 'Wardrobe', price: 0, x: 174, y: 557 },
  desk: { name: 'Makeup desk', price: 0, x: 736, y: 573 },
  palm: { name: 'Areca palm', price: 10, x: 82, y: 654 },
  seat: { name: 'Batik stool', price: 20, x: 680, y: 655 },
  lantern: { name: 'Silk lantern', price: 40, x: 290, y: 182 },
  radio: { name: 'Vintage radio', price: 60, x: 810, y: 651 }
}
export const paints = ['#20635a', '#924351', '#345381', '#97502e', '#725187', '#f7c562', '#f9ead4']
export const newHome = { wall: 0, positions: {}, strokes: [] }

export function validHome(home, owned) {
  const point = (v, max) => Number.isInteger(v) && v >= 0 && v <= max
  return home && point(home.wall, paints.length - 1) &&
    home.positions && typeof home.positions === 'object' && !Array.isArray(home.positions) &&
    Object.entries(home.positions).every(([id, p]) => Object.hasOwn(furniture, id) &&
      (!furniture[id].price || owned.includes(id)) && point(p?.x, 900) && point(p?.y, 700)) &&
    Array.isArray(home.strokes) && home.strokes.length <= 60 &&
    home.strokes.every(s => point(s?.color, paints.length - 1) && Array.isArray(s.points) &&
      s.points.length > 0 && s.points.length <= 160 && s.points.every(p => point(p?.x, 900) && point(p?.y, 475)))
}
