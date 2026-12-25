import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { promisify } from 'node:util'
import { coinsPerDish, furniture, upgrades, validHome, newHome } from '../shared/home.mjs'
import express from 'express'
import { SHOPS, layoutChanged, validPlan } from '../shared/kitchen.mjs'
import { ACCESSORIES, dress, isSetChef, SETS, CHEFS, DEFAULT_OUTFIT, EXPRESSIONS, GARMENTS, HAIRSTYLES, HAND_SIGNS, LANGUAGES, lockSignatureOutfit, PALETTE, SKIN_TONES } from '../shared/profile.mjs'

const derive = promisify(scrypt)
const COOKIE = 'rojak_account'
const SESSION_AGE = 30 * 24 * 60 * 60 * 1000
const digest = token => createHash('sha256').update(token).digest('hex')

export function createAccounts(path) {
  if (path !== ':memory:') mkdirSync(dirname(resolve(path)), { recursive: true })
  const db = new DatabaseSync(path)
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
      salt TEXT NOT NULL, password TEXT NOT NULL, language TEXT NOT NULL DEFAULT 'en',
      outfit TEXT NOT NULL, served INTEGER NOT NULL DEFAULT 0, outfit_configured INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires INTEGER NOT NULL
    );
  `)
  if (!db.prepare('PRAGMA table_info(users)').all().some(column => column.name === 'outfit_configured')) {
    db.exec('ALTER TABLE users ADD COLUMN outfit_configured INTEGER NOT NULL DEFAULT 0')
  }
  // Earlier profiles only tracked served dishes. Credit those exactly once.
  if (!db.prepare('PRAGMA table_info(users)').all().some(column => column.name === 'total_score')) {
    db.exec(`BEGIN;
      ALTER TABLE users ADD COLUMN total_score INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE users ADD COLUMN rounds INTEGER NOT NULL DEFAULT 0;
      UPDATE users SET total_score = served;
      COMMIT;`)
  }
  if (!db.prepare('PRAGMA table_info(users)').all().some(column => column.name === 'coins')) {
    db.exec(`BEGIN;
      ALTER TABLE users ADD COLUMN coins INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE users ADD COLUMN gear TEXT NOT NULL DEFAULT '{"knife":0,"pan":0}';
      ALTER TABLE users ADD COLUMN owned TEXT NOT NULL DEFAULT '[]';
      ALTER TABLE users ADD COLUMN home TEXT;
      COMMIT;`)
  }
  if (!db.prepare('PRAGMA table_info(users)').all().some(column => column.name === 'layouts')) {
    db.exec("ALTER TABLE users ADD COLUMN layouts TEXT NOT NULL DEFAULT '{}'; ALTER TABLE users ADD COLUMN edits INTEGER NOT NULL DEFAULT 0;")
  }
  const userByName = db.prepare('SELECT * FROM users WHERE username = ?')
  const userById = db.prepare('SELECT * FROM users WHERE id = ?')
  const sessionUser = db.prepare('SELECT users.* FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.token = ? AND sessions.expires > ?')
  const publicProfile = ({ id, username, name, language, outfit, served, total_score, rounds, outfit_configured, coins, gear, owned, home, layouts, edits }) => ({
    layouts: JSON.parse(layouts), edits,
    coins, gear: JSON.parse(gear), owned: JSON.parse(owned), home: home ? JSON.parse(home) : newHome,
    id, username, name, language, totalScore: total_score, rounds, outfit: lockSignatureOutfit({ ...DEFAULT_OUTFIT, ...JSON.parse(outfit) }), served, outfitConfigured: Boolean(outfit_configured)
  })
  const tokenFrom = headers => /^Bearer ([A-Za-z0-9_-]{43})$/.exec(headers.authorization ?? '')?.[1] ??
    /(?:^|;\s*)rojak_account=([A-Za-z0-9_-]{43})(?:;|$)/.exec(headers.cookie ?? '')?.[1]
  function identify(headers) {
    const token = tokenFrom(headers)
    const user = token && sessionUser.get(digest(token), Date.now())
    return user ? publicProfile(user) : null
  }
  const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: process.env.COOKIE_SECURE === '1', path: '/' }
  function issue(res, id) {
    const token = randomBytes(32).toString('base64url')
    db.prepare('DELETE FROM sessions WHERE expires <= ?').run(Date.now())
    db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(digest(token), id, Date.now() + SESSION_AGE)
    if (res.locals.remoteGame) res.set('X-Game-Session', token)
    else res.cookie(COOKIE, token, { ...cookieOptions, maxAge: SESSION_AGE })
    return res.json(publicProfile(userById.get(id)))
  }
  const router = express.Router()
  router.post('/layout', express.json({ limit: '4kb' }), (req, res) => {
    const user = identify(req.headers)
    if (!user) return res.status(401).json({ error: 'Sign in to continue.' })
    const { shop, plan, buy } = req.body ?? {}
    if (typeof shop !== 'string' || !Object.hasOwn(SHOPS, shop) || !validPlan(shop, plan))
      return res.status(400).json({ error: 'Invalid kitchen layout.' })
    const price = user.edits ? 0 : 50
    if (buy !== (price > 0) || user.coins < price || !layoutChanged(shop, user.layouts[shop], plan))
      return res.status(409).json({ error: 'Layout unchanged. Check your balance and saved layout.' })
    user.layouts[shop] = plan
    db.prepare('UPDATE users SET coins = coins - ?, edits = ?, layouts = ? WHERE id = ?')
      .run(price, price ? 2 : user.edits - 1, JSON.stringify(user.layouts), user.id)
    res.json(publicProfile(userById.get(user.id)))
  })
  const attempts = new Map()
  const windowMs = 10 * 60 * 1000
  router.post('/buy', express.json({ limit: '1kb' }), (req, res) => {
    const user = identify(req.headers)
    if (!user) return res.status(401).json({ error: 'Sign in to continue.' })
    const { item, level } = req.body ?? {}
    let price
    if (typeof item === 'string' && Object.hasOwn(upgrades, item) && level === user.gear[item]) {
      price = upgrades[item].prices[level]
      user.gear[item]++
    } else if (typeof item === 'string' && Object.hasOwn(furniture, item) && !user.owned.includes(item)) {
      price = furniture[item].price
      user.owned.push(item)
    }
    if (!price || price > user.coins) return res.status(409).json({ error: 'Purchase unavailable.' })
    db.prepare('UPDATE users SET coins = coins - ?, gear = ?, owned = ? WHERE id = ?')
      .run(price, JSON.stringify(user.gear), JSON.stringify(user.owned), user.id)
    res.json(publicProfile(userById.get(user.id)))
  })
  router.patch('/me', express.json({ limit: '256kb' }))
  router.use(express.json({ limit: '4kb' }))
  router.post('/:action(register|login)', async (req, res, next) => {
    try {
      const now = Date.now()
      for (const [key, window] of attempts) if (now >= window.until) attempts.delete(key)
      const attempt = attempts.get(req.ip) ?? { count: 0, until: now + windowMs }
      attempts.set(req.ip, attempt)
      if (attempt.count++ >= 25) return res.status(429).json({ error: 'Too many attempts. Try again later.' })
      const username = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : ''
      const { password } = req.body ?? {}
      if (!/^[a-z0-9_-]{3,24}$/.test(username) || typeof password !== 'string' || password.length < 8 || password.length > 128) {
        return res.status(400).json({ error: 'Use 3–24 letters, numbers, underscores or hyphens and a password of 8–128 characters.' })
      }
      const existing = userByName.get(username)
      if (req.params.action === 'login') {
        const key = await derive(password, existing?.salt ?? 'rojak-invalid-account', 64)
        if (!existing || !timingSafeEqual(key, Buffer.from(existing.password, 'hex'))) return res.status(401).json({ error: 'Incorrect username or password.' })
        return issue(res, existing.id)
      }
      const name = typeof req.body.name === 'string' ? req.body.name.trim().slice(0, 20) : ''
      if (!name) return res.status(400).json({ error: 'Enter a chef nickname.' })
      const salt = randomBytes(16).toString('hex')
      const key = await derive(password, salt, 64)
      const id = randomUUID()
      const language = Object.hasOwn(LANGUAGES, req.body.language) ? req.body.language : 'en'
      const result = db.prepare('INSERT OR IGNORE INTO users (id, username, name, salt, password, language, outfit) VALUES (?, ?, ?, ?, ?, ?, ?)').run(id, username, name, salt, key.toString('hex'), language, JSON.stringify(dress('girl')))
      if (!result.changes) return res.status(409).json({ error: 'That username is already taken.' })
      return issue(res, id)
    } catch (error) { next(error) }
  })
  router.get('/me', (req, res) => res.json(identify(req.headers)))
  router.patch('/me', (req, res) => {
    const user = identify(req.headers)
    if (!user) return res.status(401).json({ error: 'Sign in to continue.' })
    const { name, language, outfit } = req.body ?? {}
    const expression = outfit?.expression ?? DEFAULT_OUTFIT.expression
    const handSign = outfit?.handSign ?? DEFAULT_OUTFIT.handSign
    const hairStyle = outfit?.hairStyle ?? DEFAULT_OUTFIT.hairStyle
    const skinTone = outfit?.skinTone ?? null
    if (typeof name !== 'string' || !name.trim() || name.length > 20 || !Object.hasOwn(LANGUAGES, language) ||
      !outfit || !Object.hasOwn(CHEFS, outfit.chef) || !Object.hasOwn(isSetChef(outfit.chef) ? SETS : GARMENTS, outfit.garment) || !Object.hasOwn(ACCESSORIES, outfit.accessory) ||
      typeof expression !== 'string' || !Object.hasOwn(EXPRESSIONS, expression) ||
      typeof handSign !== 'string' || !Object.hasOwn(HAND_SIGNS, handSign) ||
      typeof hairStyle !== 'string' || !Object.hasOwn(HAIRSTYLES, hairStyle) ||
      (skinTone !== null && !(Number.isInteger(skinTone) && SKIN_TONES[skinTone])) ||
      ![outfit.fabric, outfit.trim].every(value => Number.isInteger(value) && PALETTE[value])) {
      return res.status(400).json({ error: 'Check your profile details.' })
    }
    const cleanOutfit = lockSignatureOutfit({ chef: outfit.chef, garment: outfit.garment, accessory: outfit.accessory, fabric: outfit.fabric, trim: outfit.trim, expression, handSign, hairStyle, skinTone })
    const home = req.body.home ?? user.home
    if (!validHome(home, user.owned)) return res.status(400).json({ error: 'Invalid room design.' })
    const { wall, positions, strokes } = home
    const point = ({ x, y }) => ({ x, y })
    const design = { wall, positions: Object.fromEntries(Object.entries(positions).map(([id, p]) => [id, point(p)])),
      strokes: strokes.map(({ color, points }) => ({ color, points: points.map(point) })) }
    db.prepare('UPDATE users SET name = ?, language = ?, outfit = ?, home = ?, outfit_configured = 1 WHERE id = ?')
      .run(name.trim(), language, JSON.stringify(cleanOutfit), JSON.stringify(design), user.id)
    res.json(publicProfile(userById.get(user.id)))
  })
  router.post('/logout', (req, res) => {
    const token = tokenFrom(req.headers)
    if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(digest(token))
    res.clearCookie(COOKIE, cookieOptions).json({ ok: true })
  })
  const award = db.prepare('UPDATE users SET total_score = total_score + ?, rounds = rounds + 1 WHERE id = ?')
  function completeRound(room) {
    if (room.training || room.phase !== 'results') return
    const ids = new Set(Array.from(room.players.values(), player => player.accountId))
    for (const id of ids) award.run(room.game.score, id)
  }
  const pay = db.prepare('UPDATE users SET coins = coins + ? WHERE id = ?')
  function serve(room, chef) {
    db.prepare('UPDATE users SET served = served + 1 WHERE id = ?').run(chef.accountId)
    if (room.training) return
    const crew = new Set(Array.from(room.players.values(), player => player.accountId))
    for (const id of crew) pay.run(coinsPerDish, id)
  }
  return { router, identify, completeRound, serve, close: () => db.close() }
}
