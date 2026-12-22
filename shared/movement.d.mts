export const RUN_UP: number
export type Motion = { x:number; y:number; facing:number; dx:number; dy:number; runTime:number }
export function stepChef(player: Motion, delta: number, blocked: Set<number>): number
