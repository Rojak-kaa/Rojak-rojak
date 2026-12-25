import type { Outfit } from '../shared/profile.mjs'
import girl from './assets/sets/girl.png'
import boy from './assets/sets/boy.png'
import girlChef from './assets/sets/girl-chef.webp'
import boyChef from './assets/sets/boy-chef.png'
import girlCheck from './assets/sets/girl-check.webp'
import boyCheck from './assets/sets/boy-check.webp'
import girlBatik from './assets/sets/girl-batik.webp'
import boyBatik from './assets/sets/boy-batik.webp'
import chef from './assets/sets/chef.webp'
import check from './assets/sets/check.webp'
import batik from './assets/sets/batik.webp'

export const outfitCards: Record<string,string> = { chef, check, batik }
export const characters: Record<string,string> = {
  'girl-none':girl, 'boy-none':boy, 'girl-chef':girlChef, 'boy-chef':boyChef,
  'girl-check':girlCheck, 'boy-check':boyCheck, 'girl-batik':girlBatik, 'boy-batik':boyBatik
}
export function illustration(outfit: Outfit) {
  return characters[outfit.chef + '-' + outfit.garment]
}
