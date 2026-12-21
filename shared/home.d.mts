export type Point = {x: number; y: number}
export type Home = {wall: number; positions: Record<string, Point>; strokes: {color: number; points: Point[]}[]}
export const coinsPerDish: number
export const upgrades: Record<string, {name: string; prices: number[]}>
export const furniture: Record<string, Point & {name: string; price: number}>
export const paints: string[]
export const newHome: Home
