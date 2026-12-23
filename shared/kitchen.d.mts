export type Grade = { name: string; min: number; difficulty: 'Easy' | 'Normal' | 'Hard'; pace: number }
export const grades: Grade[]
export function gradeFor(score: number): Grade
export const WIDTH: number
export const HEIGHT: number
export const COLORS: string[]
export const SPAWNS: [number, number][]
export type Station = { id: string; kind: string; x: number; y: number }
export const STATIONS: Station[]
export type Method = { label: string; action: string; busy: string; hot: boolean; scale: number }
export const METHODS: Record<string, Method | undefined>
export const INGREDIENTS: Record<string, { name: string; label: string; color: string; chop?: boolean }>
export type Recipe = { name: string; station: string; ingredients: string[]; method: string; color: string; points: number; included?: string; vessel?: 'cup' }
export const RECIPES: Record<string, Recipe>
export const FINISH: Record<string, string | undefined>
export const TRAINING_RECIPES: string[]
export const SHOPS: Record<string, { name: string; x: number; y: number; pool: string[]; tutorial: string }>
export function menuFor(difficulty: keyof typeof DIFFICULTIES, training?: string | null, shop?: string | null): string[]
export function recipeFor(difficulty: keyof typeof DIFFICULTIES, id: string): Recipe
export function movable(station: Station): boolean
export function layoutChanged(shop: string, saved: string[], plan: string[]): boolean
export function stationsFor(difficulty: keyof typeof DIFFICULTIES, training?: string | null, shop?: string | null, plan?: string[]): Station[]
export const DIFFICULTIES: Record<'Easy' | 'Normal' | 'Hard', {
  duration: number; orderLife: number; interval: number; cook: number; burn: number; plates: number; cups: number; pool: string[]; category: string
}>
export function isSpill(item: {kind: string; name?: string}): boolean
export function nearestSpill(player: {x: number; y: number}, floorItems: Record<number, {x: number; y: number; item: {kind: string; name?: string}}>): {x: number; y: number} | undefined
export function nearestStation(x: number, y: number, stations?: Station[]): Station | undefined
export function serviceStars(served: number, missed: number): number
