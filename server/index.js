import express from 'express'
import { createServer } from 'node:http'
import { randomBytes, randomInt } from 'node:crypto'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { Server } from 'socket.io'
import { runRooms } from './rooms.js'
import { createAccounts } from './accounts.js'

const DIST = fileURLToPath(new URL('../dist/', import.meta.url))

export function createKitchenServer({ database = process.env.ROJAK_DB ?? './data/rojak.sqlite', origin = process.env.GAME_ORIGIN } = {}) {
  const app = express()
  const http = createServer(app)
  const io = new Server(http, { maxHttpBufferSize: 4096,
    allowRequest: (req, done) => done(null, !origin || req.headers.origin === origin)
  })
  const accounts = createAccounts(database)

  if (origin) app.use('/api/account', (req, res, next) => {
    if (req.headers.origin !== origin) return res.sendStatus(403)
    res.set({
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
      'Access-Control-Expose-Headers': 'X-Game-Session',
      'Cache-Control': 'no-store'
    })
    if (req.method === 'OPTIONS') return res.sendStatus(204)
    res.locals.remoteGame = true
    next()
  })
  app.use('/api/account', accounts.router)
  app.get('/health', (_req, res) => res.json({ ok: true }))
  app.use(express.static(DIST))

  const timer = runRooms(io, accounts, {
    origin,
    newCode: alphabet => Array.from({length:6}, () => alphabet[randomInt(alphabet.length)]).join(''),
    newToken: () => randomBytes(24).toString('base64url')
  })
  timer.unref()
  http.on('close', () => {
    clearInterval(timer)
    accounts.close()
  })

  return { http, io }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { http } = createKitchenServer()
  http.listen(Number(process.env.PORT ?? 3001), '0.0.0.0', () => {
    console.log('Rojak-rojak listening on port', http.address().port)
  })
}
