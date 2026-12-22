import type { Profile } from './model'
export function currentChef(): Profile | null
export function earn(orders: number, served: number, score?: number): Promise<Profile>
export function cloudAccount<T>(path: string, method: string, data: unknown): Promise<T>
