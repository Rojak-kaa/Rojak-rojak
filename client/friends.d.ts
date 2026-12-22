import type { Socket } from 'socket.io-client'
import type { currentChef, earn } from './cloudAccount.js'
export function friendSocket(profile: typeof currentChef, reward: typeof earn): Socket
