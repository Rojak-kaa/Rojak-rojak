import type { Language, Outfit } from '../shared/profile.mjs'

export type Profile = { edits: number; layouts: Record<string, string[]>; coins: number; gear: Record<string, number>; owned: string[]; home: import('../shared/home.mjs').Home; totalScore: number; rounds: number; id: string; username: string; name: string; language: Language; outfit: Outfit; served: number; outfitConfigured: boolean }
export type Difficulty = 'Easy' | 'Normal' | 'Hard'
export type Item = { kind: 'mop' | 'crushed' | 'raw' | 'chopped' | 'fried' | 'roasted' | 'plate' | 'cup' | 'dirty' | 'dirtyCup' | 'dish'; name?: string }
export type Player = {
  id: string; name: string; color: number; ready: boolean; connected: boolean
  outfit?: Outfit
  dizzyUntil?: number
  inputStamp?: number; simulatedMs?: number; runTime?: number
  mop?: { x: number; y: number; until: number } | null
  x: number; y: number; facing: number; item: Item | null; served: number
}
export type StationState = {
  item: Item | null; ingredients: string[]; hits?: number; status: string; until: number; recipe?: string
}
export const customers = ['👩🏻','👨🏽','👵🏼','🧕🏽']
export type Order = { accepted: boolean; optional: boolean; bonusDeadline?: number; id: number; customer: number; recipe: string; expiresAt: number; easy: boolean; timeLimit: number }
export type Match = {
  solo: boolean; startsAt: number; duration: number; orderLife: number
  endsAt: number; score: number; speedBonus: number; bonusUntil: number; served: number; missed: number; streak: number; bestStreak: number
  clean: number; dirty: number; cleanCups: number; dirtyCups: number; orders: Order[]; stations: Record<string, StationState>
  floorItems: Record<number, { x: number; y: number; item: Item }>
}
export type Room = { plan?: string[];
  opening?: Pick<Order,'recipe'|'customer'> | null
  code: string; host: string; phase: 'lobby' | 'briefing' | 'playing' | 'results'
  difficulty: Difficulty; solo: boolean; training: string | null; shop: string | null; now: number; players: Player[]; game: Match | null
}
