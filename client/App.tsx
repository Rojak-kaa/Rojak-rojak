import { LayoutEditor } from './LayoutEditor'
import Village from './Village'
import chickenGuide from './assets/guide-chickenRice.png'
import mamakGuide from './assets/guide-mamak.png'
import coffeeGuide from './assets/guide-kopitiam.png'
import marketGuide from './assets/village-market.png'
import { ControlTools, useControlLayout } from './ControlLayout'
import { customers } from './model'
import { usePhoneLandscape } from './phoneLandscape'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { io } from 'socket.io-client'
import { dishArt } from './dishArt'
import LeaveKitchen from './LeaveKitchen'
import { FINISH, gradeFor, COLORS, DIFFICULTIES, INGREDIENTS, METHODS, menuFor, nearestSpill, nearestStation, recipeFor, RECIPES, serviceStars, SHOPS, stationsFor, WIDTH } from '../shared/kitchen.mjs'
import type { Difficulty, Player, Room } from './model'
import type { Profile } from './model'
import { LANGUAGES } from '../shared/profile.mjs'
import type { Language } from '../shared/profile.mjs'
import { accountRequest, LanguagePicker, OutfitPreview, SignIn, Wardrobe } from './Account'
import { setLanguage, t } from './i18n'
import { choppedIcons, ingredientIcon } from './ingredientIcons'
import breadIcon from './assets/bread-icon.png'
import TouchControls from './TouchControls'
import { trainingGuide } from './trainingGuide'
import { isRoti, RecipeHelp, rotiGuide } from './RecipeHelp'
import type { Direction } from './TouchControls'
import { coinsPerDish } from '../shared/home.mjs'
import './home.css'
import { townTime } from '../shared/townTime.mjs'
import day from './assets/town-day.webp'
import dusk from './assets/town-dusk.webp'
import night from './assets/town-night.webp'

const townArt = {day, dusk, night}

function useTownTime() {
  const [period, setPeriod] = useState(townTime)
  useEffect(() => {
    let timer: number
    function refresh() {
      clearTimeout(timer)
      setPeriod(townTime())
      timer = window.setTimeout(refresh, 60000 - Date.now() % 60000)
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])
  return period
}

const GameCanvas = lazy(() => import('./GameCanvas'))
import { backend, friends, session } from './hosting'
import { currentChef, earn } from './cloudAccount.js'
import { friendSocket } from './friends.js'
const socket = friends ? friendSocket(currentChef,earn) : io(backend || undefined, {
  autoConnect: false,
  ...(backend ? { transports: ['websocket'], auth: (send: (data: object) => void) => send({ session: session() }) } : {})
})
const SESSION_KEY = 'kitchen-rush-session'
const APRONS = ['Paprika', 'Basil', 'Ube', 'Saffron']
type Reply = { ok?: boolean; error?: string; room?: Room; id?: string; token?: string }

let audio: AudioContext | undefined
function ping(enabled: boolean, notes = [440, 660], beat = .075) {
  if (!enabled || !window.AudioContext) return
  try {
    audio ??= new AudioContext()
    void audio.resume().catch(() => {})
    notes.forEach((frequency, i) => {
      const oscillator = audio!.createOscillator()
      const gain = audio!.createGain()
      const start = audio!.currentTime + i * beat
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0.055, start)
      gain.gain.exponentialRampToValueAtTime(0.001, start + beat * 1.75)
      oscillator.connect(gain).connect(audio!.destination)
      oscillator.start(start)
      oscillator.stop(start + beat * 1.8)
    })
  } catch { /* Audio availability does not affect play. */ }
}

function Apron({ color }: { color: number }) {
  return <span className="apron" style={{ backgroundColor: COLORS[color] }} aria-hidden="true">👨‍🍳</span>
}

async function copy(value: string) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(value)
  const field = document.createElement('textarea')
  field.value = value
  field.style.position = 'fixed'
  field.style.opacity = '0'
  document.body.append(field)
  field.select()
  const copied = document.execCommand('copy')
  field.remove()
  if (!copied) throw new Error('Clipboard unavailable')
}

function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} onCancel={close} className="dialog" aria-label={title}>
    <div className="flex items-center justify-between gap-4"><h2>{title}</h2><button className="icon-btn" aria-label={t('Close')} onClick={close}>×</button></div>
    {children}
  </dialog>
}

function PlayerRow({ player, host, me }: { player: Player; host: boolean; me: boolean }) {
  return <div className="player-row">
    {player.outfit ? <OutfitPreview outfit={player.outfit} /> : <Apron color={player.color} />}
    <div className="player-name"><strong>{player.name}{me && <small> (you)</small>}</strong>{host && <small>{t('Room host')}</small>}</div>
    <span className={'pill ' + (player.ready && player.connected ? 'good' : '')}>{!player.connected ? t('Reconnecting') : player.ready ? t('Ready') : t('Not ready')}</span>
  </div>
}

function formatTime(ms: number) {
  const seconds = Math.ceil(Math.max(0, ms) / 1000)
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}

function RecipeIngredients({ ingredients }: { ingredients: string[] }) {
  return <ul className="recipe-ingredients" aria-label={t('Ingredients')}>{ingredients.map(id => {
    const ingredient = INGREDIENTS[id]
    const name = id === 'bilis' ? 'Fried ikan bilis' : ingredient.name
    return <li key={id} style={{ borderInlineStartColor: ingredient.color }}>
      <span className={'ingredient-icon' + (id === 'bread' ? ' bread-icon' : '')} aria-hidden="true">
        {choppedIcons[id] ? <img src={choppedIcons[id]} width="20" height="20" alt="" /> :
          id === 'bread' ? <img src={breadIcon} alt="" /> : ingredientIcon(id)}
      </span>
      {t(name)}{ingredient.chop && <strong className="chop-first">{t('Chop first')}</strong>}
    </li>
  })}</ul>
}

function ServiceScore({ score, served, missed, speedBonus }: { score: number; served: number; missed: number; speedBonus: number }) {
  const [shown, setShown] = useState(0)
  const stars = serviceStars(served, missed)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || score === 0) {
      setShown(score)
      return
    }
    let frame = 0
    const start = performance.now()
    function count(now: number) {
      const progress = Math.min(1, (now - start) / 1150)
      setShown(Math.floor(score * progress))
      if (progress < 1) frame = requestAnimationFrame(count)
    }
    frame = requestAnimationFrame(count)
    return () => cancelAnimationFrame(frame)
  }, [score])

  return <div className="result-tally">
    <div className="result-score" aria-label={t('Round score') + ' ' + score}><span>{t('Round score')}</span><strong aria-hidden="true">{shown}</strong></div>
    <p className="score-breakdown">{served} {t('Orders served')} + {speedBonus} {t('Speed bonus')} − {missed} {t('Orders missed')}</p>
    <div className="result-stars" role="img" aria-label={stars + ' / 6 ' + t('Stars')}>
      {Array.from({ length: 6 }, (_, index) => <span aria-hidden="true" className={index < stars ? 'star-filled' : ''} key={index}>{index < stars ? '★' : '☆'}</span>)}
    </div>
    <p>{stars} / 6 {t('Stars')}</p>
  </div>
}

const specials: Record<string, string> = {
  chickenRice: 'Vent the steam halfway through the chicken rice. Roast whole chicken in the oven for the roast version.',
  mamak: 'Flip the roti on the grill. Pull the tea three times at Mix to make it frothy!',
  hawker: 'For Ais Kacang, load ice at Crush, work three times, then take the crushed ice to the ice station.',
  kopitiam: 'Bring a clean cup to strain the coffee.'
}

function finishHint(id: string) {
  if (id === 'tehTarik') return t('Pull tea') + ' × 3'
  if (id === 'blackCoffee' || id === 'whiteCoffee') return t('Bring a clean cup to strain the coffee.')
  return t(FINISH[id] ?? '')
}

// Only the storefront illustration is shown. The menu and guide remain live.
const storefronts: Record<string, [string, string, number, number]> = {
  chickenRice: [chickenGuide,'156 184 380 257',1400,736],
  mamak: [mamakGuide,'156 180 382 256',1408,727],
  kopitiam: [coffeeGuide,'156 181 381 258',1408,731],
  hawker: [marketGuide,'512 13 624 421',1672,941]
}
function Storefront({shop}: {shop?: string | null}) {
  const [src,viewBox,width,height] = storefronts[shop ?? 'hawker'] ?? storefronts.hawker
  return <svg aria-hidden="true" className="storefront" viewBox={viewBox} preserveAspectRatio="xMidYMid slice">
    <image href={src} width={width} height={height} preserveAspectRatio="none"/>
  </svg>
}

function ServiceBriefing({ online, chef, room, onReady, onLeave, error }: {
  online: boolean; chef?: Player; room: Room; onReady: () => void; onLeave: () => void; error: string
}) {
  const menu = menuFor(room.difficulty, room.training, room.shop)
  const first = room.opening?.recipe ?? menu[0]
  const [selected, select] = useState(first)
  const recipe = recipeFor(room.difficulty, selected)
  const connected = room.players.filter(player => player.connected)
  const ready = connected.filter(player => player.ready).length
  const guide = useRef<HTMLElement>(null)
  useEffect(() => {
    const content = guide.current!
    const viewport = content.parentElement!
    // Keep wrapped translations, expanded tips and longer recipes inside the available height.
    const fit = () => {
      const scale = Math.min(1, viewport.clientHeight / content.offsetHeight)
      content.style.transform = 'scale(' + scale + ')'
    }
    const observer = new ResizeObserver(fit)
    observer.observe(content)
    observer.observe(viewport)
    fit()
    return () => observer.disconnect()
  }, [])
  return <div className="guide-viewport"><main ref={guide} className="shell inner briefing">
    <div className="briefing-nav">
      <button className="back home-link" onClick={onLeave}>← {t("Back to main page")}</button>
      <Status online={online} />
    </div>
    <div className="service-menu">
      <section className="service-intro">
        <Storefront shop={room.shop} />
        <div className="service-chat">
          <span className="eyebrow">{room.training ? t('UNTIMED PRACTICE') : t('PRE-GAME GUIDE') + ' · ' + t(room.difficulty)}</span>
          <h1>{room.shop ? SHOPS[room.shop].name : t('Before service')}</h1>
          <p><span aria-hidden="true">{customers[room.opening?.customer ?? 3]}</span> {t('Could I have one')} {RECIPES[first].name}?</p>
          <p className="chef-reply">{t('Coming right up!')} <span aria-hidden="true">👩‍🍳</span></p>
          <details><summary>{t('Any tips, chef?')}</summary>
            {t(specials[room.shop ?? ''] ?? 'Collect hot food before the burn countdown reaches zero. Use clean dishware to plate and deliver at Serve.')}
          </details>
        </div>
      </section>
      <section className="menu-book">
        <h2>{t(room.training ? 'Practice recipe' : 'Menu')}</h2>
        {menu.length > 1 && <div className="menu-picks">
          {menu.map(id => <button key={id} aria-pressed={selected === id} onClick={() => select(id)}>
            <img src={dishArt[id]} alt="" />{RECIPES[id].name}
          </button>)}
        </div>}
        <div className="menu-detail" aria-live="polite">
          <img src={dishArt[selected]} alt="" />
          <div><h3>{recipe.name}</h3><RecipeIngredients ingredients={recipe.ingredients} />
          <p>{t(recipe.method)}</p>
          {FINISH[selected] && !isRoti(selected) && <strong>{finishHint(selected)} · Space / {t('Work')}</strong>}
          {selected === 'aisKacang' && <small>{t(specials.hawker)}</small>}
          {recipe.included && <small>{t(recipe.included)}</small>}</div>
        </div>
        <p className="first-task">{t('Go to Orders on the green rug and press {use}.').replace('{use}', 'E / ' + t('Use'))}</p>
        <div className="briefing-actions">
          <button className="button primary" disabled={!online || !chef || chef.ready} onClick={onReady}>{t(chef?.ready ? 'Ready' : 'Ready to cook')} →</button>
          <span role="status">{room.training ? t('Untimed practice') : connected.length > 1 ? ready + ' / ' + connected.length + ' · ' + t('Ready') : t('The timer starts when you’re ready.')}</span>
        </div>
      </section>
    </div>
    <div className="briefing-controls"><span><kbd>WASD</kbd> / {t('Arrow keys')} · {t('Move')}</span><span><kbd>E</kbd> {t('Pick up, drop, serve')}</span><span><kbd>Space</kbd> {t('Work at a station')}</span></div>
    {error && <p className="error" role="alert">{t(error)}</p>}
  </main></div>
}

function CanvasFallback() {
  return <div className="canvas-wrap canvas-fallback">Heating up the kitchen…</div>
}

function controlHint(text: string, touch: boolean) {
  if (!touch) return text
  return text.replaceAll('E / ' + t('Use'), t('Use')).replaceAll('Space / ' + t('Work'), t('Work'))
    .replace(/\bE\b/g, t('Use')).replace(/\bSpace\b/g, t('Work'))
}

function guidance(room: Room, player?: Player) {
  if (!player) return 'Waiting for your chef…'
  const station = nearestStation(player.x, player.y, stationsFor(room.difficulty, room.training, room.shop, room.plan))
  if (player.dizzyUntil && player.dizzyUntil > room.now) return 'alamak · ' + Math.ceil((player.dizzyUntil - room.now)/1000) + 's'
  if (player.mop) return 'Mopping…'
  const equipped = player.item?.kind === 'mop'
  if ((!player.item || equipped) && room.game && nearestSpill(player, room.game.floorItems)) return 'Space · Mop water'
  if (equipped) return 'Space · Mop near water / E · Put away'
  if (station?.kind === 'mop') return player.item ? 'Free your hands to take the mop.' : 'E · Take mop'
  const floorItem = room.game?.floorItems[Math.floor(player.y) * WIDTH + Math.floor(player.x)]
  if (!player.item && floorItem) return 'E · Pick up floor item'
  if (!station) return player.item ? 'E · Drop held item' : 'Walk up to a station to interact.'
  const state = room.game!.stations[station.id]
  const remaining = state.until ? Math.max(1, Math.ceil((state.until - room.now) / 1000)) + 's' : ''
  const method = METHODS[station.kind]
  if (method) {
    if (state.status === 'cooked') {
      const action = state.recipe && RECIPES[state.recipe].vessel === 'cup' ? 'E · Fill a clean cup' : 'E · Use a clean plate'
      return t(action) + (method.hot && state.until ? ' · ' + t('Burns in') + ' ' + remaining : '')
    }
    if (state.status === 'finish') return finishHint(state.recipe!) + ' · Space / ' + t('Work') + ' ' + remaining
    if (state.status === 'firstSide' || state.status === 'cooking') return method.busy + ' · ' + remaining
    if (state.status === 'burned') return 'Space · Clear the burned batch'
    const held = player.item?.kind === 'raw' ? player.item.name : undefined
    if (held && INGREDIENTS[held]?.chop && menuFor(room.difficulty, room.training, room.shop).some(id => {
      const recipe = recipeFor(room.difficulty, id)
      return recipe.station === station.kind && recipe.ingredients.includes(held)
    })) {
      return 'Take this ingredient to a cutting board first.'
    }
    if (state.status === 'loaded') return 'E · Add or take back an ingredient   /   Space · ' + method.action
    return 'E · Add the ingredients listed on the ticket'
  }
  switch (station.kind) {
    case 'guests': return room.game!.orders.some(o => !o.accepted) ? t('Take order') + ' · E / ' + t('Use') : t('No customers waiting.')
    case 'crusher': return state.status === 'ready' ? t('Crushed ice') + ' · E / ' + t('Use') : state.item ? t('CRUSH') + ' · Space / ' + t('Work') + ' ' + state.hits + '/3' : t('Load ice at Crush with {use}.').replace('{use}', 'E / ' + t('Use'))
    case 'fryer':
      if (state.status === 'frying') return 'Frying ikan bilis · ' + remaining
      if (state.status === 'cooked') return 'E · Collect fried ikan bilis · Burns in ' + remaining
      if (state.status === 'burned') return 'Space · Clear burned ikan bilis'
      return state.status === 'raw' ? 'Space · Fry ikan bilis' : 'E · Put raw ikan bilis in the fryer'
    case 'oven':
      if (state.status === 'roasting') return 'Roasting chicken · ' + remaining
      if (state.status === 'cooked') return 'E · Collect roasted chicken · Burns in ' + remaining
      if (state.status === 'burned') return 'Space · Clear burned chicken'
      if (state.status === 'raw') return 'Space · Roast chicken'
      if (player.item?.name === 'soy') return 'Chicken Rice: add chopped chicken, soy dressing and fragrant rice at the stove.'
      return 'E · Put whole or chopped chicken in the oven'
    case 'crate': return 'E · Pick up ' + INGREDIENTS[station.id].name.toLowerCase()
    case 'counter': return 'E · Place or pick up an item'
    case 'board':
      if (state.status === 'chopping') return 'Chopping · ' + remaining
      if (state.status === 'raw') return 'Space · Chop   /   E · Pick up'
      return state.item ? 'E · Pick up chopped ingredient' : 'E · Put down an ingredient'
    case 'sink': return state.status === 'washing' ? 'Washing · ' + remaining : state.status === 'dirty' ? 'Space · Wash dishware' : 'E · Put down dirty dishware'
    case 'plates': return 'E · Take or return a clean plate'
    case 'cups': return 'E · Take or return a clean cup'
    case 'dirty': return 'E · Collect a dirty plate'
    case 'cupReturn': return 'E · Collect a dirty cup'
    case 'serve': return 'E · Serve a plated order'
    case 'bin': return 'E · Discard held item'
    default: return ''
  }
}

export default function App() {
  const [page, setPage] = useState<'home' | 'join'>(() => new URLSearchParams(location.search).has('room') ? 'join' : 'home')
  const [room, setRoom] = useState<Room>()
  const [me, setMe] = useState<string>()
  const [online, setOnline] = useState(socket.connected)
  const [settings, setSettings] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [sound, setSound] = useState(() => localStorage.getItem('kitchen-rush-sound') !== 'off')
  const [name, setName] = useState(() => sessionStorage.getItem('kitchen-rush-name') ?? '')
  const [code, setCode] = useState(() => new URLSearchParams(location.search).get('room') ?? '')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [copied, setCopied] = useState('')
  const [pending, setPending] = useState(false)
  const [showTouchControls, setShowTouchControls] = useState(() => window.matchMedia('(any-pointer: coarse)').matches)
  const touchMovement = useRef<Direction>({ x: 0, y: 0 })
  const [profile, setProfile] = useState<Profile | null>(null)
  const [checkingAccount, setCheckingAccount] = useState(true)
  const [profileOpen, setProfileOpen] = useState(false)
  const [shopMenu, setShopMenu] = useState<string>()
  const [selectedShop, setSelectedShop] = useState<string>()
  const [language, setLocale] = useState<Language>(() => {
    const stored = localStorage.getItem('rojak-language')
    return stored && Object.hasOwn(LANGUAGES, stored) ? stored as Language : 'en'
  })
  setLanguage(language)
  useEffect(() => { document.documentElement.lang = language === 'zh' ? 'zh-Hans' : language }, [language])
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const soundRef = useRef(sound)
  const lastScore = useRef(0)
  soundRef.current = sound

  function selectLanguage(value: Language) {
    localStorage.setItem('rojak-language', value)
    setLocale(value)
  }

  function updateProfile(value: Profile) {
    setProfile(value)
    setName(value.name)
    selectLanguage(value.language)
  }

  useEffect(() => {
    let active = true
    void accountRequest<Profile | null>('me').then(value => {
      if (active && value) updateProfile(value)
    }).catch(() => {}).finally(() => { if (active) setCheckingAccount(false) })
    return () => { active = false }
  }, [])

  function accept(reply?: Reply) {
    if (!reply?.room || !reply.id || !reply.token) return
    sessionStorage.setItem(SESSION_KEY, reply.token)
    setMe(reply.id)
    setRoom(reply.room)
    setPage('join')
    setError('')
  }

  useEffect(() => {
    if (!profile?.id || !profile.outfitConfigured) return
    function connected() {
      setOnline(true)
      const token = sessionStorage.getItem(SESSION_KEY)
      if (!token) return
      socket.timeout(5000).emit('resume', token, (failure: Error | null, reply?: Reply) => {
        if (failure) return
        if (reply?.error) {
          sessionStorage.removeItem(SESSION_KEY)
          setRoom(undefined)
          setMe(undefined)
          setPage('join')
          setError(reply.error)
        } else accept(reply)
      })
    }
    function disconnected() { setOnline(false) }
    function snapshot(state: Room) {
      if (sessionStorage.getItem(SESSION_KEY)) setRoom(state)
    }
    function announce(message: string) {
      setNotice(message)
      clearTimeout(noticeTimer.current)
      noticeTimer.current = setTimeout(() => setNotice(''), 2300)
    }
    socket.on('connect', connected).on('disconnect', disconnected).on('room', snapshot).on('notice', announce)
    socket.on('ended', (message: string) => { leave(); setError(message) })
    socket.connect()
    return () => {
      clearTimeout(noticeTimer.current)
      socket.off('connect', connected).off('disconnect', disconnected).off('room', snapshot).off('notice', announce)
      socket.off('ended')
      socket.disconnect()
    }
  }, [profile?.id, profile?.outfitConfigured])

  const phase = room?.phase
  const controls = useControlLayout()
  const editing = !!controls.selected
  const countdown = room?.phase === 'playing' && room.game ? Math.max(0, Math.ceil((room.game.startsAt-room.now)/1000)) : 0
  const timesUp = room?.phase === 'playing' && !room.training && room.game && room.now >= room.game.endsAt
  const [recipeTicket, setRecipeTicket] = useState<number>()
  const viewingRecipe = phase === 'playing' && !timesUp && room?.game?.orders.some(order => order.id === recipeTicket)
  useEffect(() => { if (!viewingRecipe) setRecipeTicket(undefined) }, [viewingRecipe])
  const blocked = !!(countdown || timesUp || editing || viewingRecipe)
  useEffect(() => {
    if (countdown) ping(soundRef.current, [480])
    if (timesUp) ping(soundRef.current, [988,784,659,523,392,330,262], .15)
  }, [countdown,timesUp])
  useEffect(() => {
    if (phase === 'playing' && settings) setSettings(false)
    if (!settings && phase !== 'playing' && editing) controls.finish()
  }, [phase,editing,settings])
  const landscape = usePhoneLandscape(phase === 'briefing' || phase === 'playing')
  const rotate = landscape.vertical && (phase === 'playing' || (phase === 'briefing' && landscape.waiting))
  useEffect(() => {
    if (phase === 'briefing' && landscape.waiting && !landscape.vertical) {
      landscape.cancel()
      lobby('briefed')
    }
  }, [phase, landscape.waiting, landscape.vertical])
  useEffect(() => {
    if ((rotate || blocked) && phase === 'playing') {
      touchMovement.current = {x:0, y:0}
      socket.emit('move', touchMovement.current)
    }
  }, [rotate, phase, blocked])
  useEffect(() => {
    if (phase !== 'playing') setLeaving(false)
    if (phase) window.scrollTo(0, 0)
  }, [phase])

  useEffect(() => {
    if (phase !== 'results' && phase !== undefined) return
    if (!profile?.id) return
    let active = true
    void accountRequest<Profile>('me').then(value => {
      if (active && value) setProfile(current => current?.id === value.id ? value : current)
    }).catch(() => setError('Could not refresh your score.'))
    return () => { active = false }
  }, [phase])

  const served = room?.game?.served ?? 0
  useEffect(() => {
    if (served > lastScore.current) ping(soundRef.current, [620, 840, 1040])
    lastScore.current = served
  }, [served])

  function toggleSound() {
    localStorage.setItem('kitchen-rush-sound', sound ? 'off' : 'on')
    setSound(!sound)
    ping(!sound)
  }

  function enter(create: boolean, solo = false, training?: string, shop?: string) {
    const nickname = name.trim() || (solo ? 'Solo Chef' : '')
    if (!nickname) return setError('Enter a chef nickname.')
    if (!create && !solo && !/^[a-z0-9]{6}$/i.test(code)) return setError('Enter the six-character room code.')
    setPending(true)
    setError('')
    ping(sound)
    if (name.trim()) sessionStorage.setItem('kitchen-rush-name', name.trim())
    socket.timeout(5000).emit('enter', { name: nickname, create, solo, training, shop, code }, (failure: Error | null, reply?: Reply) => {
      setPending(false)
      if (failure || reply?.error) return setError(reply?.error ?? 'The kitchen server did not respond. Try again.')
      accept(reply)
      setShopMenu(undefined)
      if (solo) window.scrollTo(0, 0)
    })
  }

  function startSolo(training?: string, shop?: string) {
    if (!online) return setError('The kitchen server is connecting. Try again in a moment.')
    enter(true, true, training, shop)
  }

  function lobby(type: string, value?: string | number) {
    setError('')
    ping(sound, [480])
    socket.timeout(5000).emit('lobby', { type, value }, (failure: Error | null, reply?: Reply) => {
      if (failure || reply?.error) setError(reply?.error ?? 'The kitchen server did not respond.')
    })
  }

  function leave() {
    socket.emit('leave')
    sessionStorage.removeItem(SESSION_KEY)
    setPage('home')
    setRoom(undefined)
    setMe(undefined)
    setError('')
    setNotice('')
    setCopied('')
    setSelectedShop(undefined)
    history.replaceState({}, '', location.pathname)
    window.scrollTo(0, 0)
  }

  async function share(asLink: boolean) {
    if (!room) return
    const url = new URL(location.href)
    url.searchParams.set('room', room.code)
    try {
      await copy(asLink ? url.href : room.code)
      setCopied(asLink ? 'link' : 'code')
      setTimeout(() => setCopied(''), 1800)
    } catch { setError('Clipboard unavailable. You can select and copy the room code.') }
  }

  function openLobby(shop?: string) {
    ping(sound)
    setError('')
    setPage('join')
    setCode('')
    setSelectedShop(shop)
    setShopMenu(undefined)
    window.scrollTo(0, 0)
  }

  const chef = room?.players.find(player => player.id === me)
  const [preferredOrder, setPreferredOrder] = useState<number>()
  const accepted = room?.game?.orders.filter(order => order.accepted) ?? []
  const selectedOrder = accepted.find(order => order.id === preferredOrder)
  useEffect(() => {
    if (!selectedOrder || phase !== 'playing') setPreferredOrder(undefined)
  }, [selectedOrder?.id, phase])
  const roti = room?.phase === 'playing' ? rotiGuide(room, chef, showTouchControls, selectedOrder?.id) : undefined
  const trainingPrompt = room?.phase === 'playing' && chef ? trainingGuide(room, chef, showTouchControls) : ''
  const host = room?.host === me
  const canStart = Boolean(room?.players.length && room.players.every(player => player.ready && player.connected))
  const roundLeft = room?.game ? Math.min(room.game.duration, Math.max(0, room.game.endsAt - room.now)) : 0

  const onLanding = !room && page === 'home'
  const period = useTownTime()
  const scene = townArt[period]

  function act(action: 'use' | 'work') {
    if (!socket.connected || settings || leaving || rotate || blocked) return
    socket.emit('act', selectedOrder && action === 'use' ? {action, orderId:selectedOrder.id} : action)
    ping(sound, [380])
  }

  function openProfile() {
    setProfileOpen(true)
    void accountRequest<Profile>('me').then(value => { if (value) setProfile(current => current?.id === value.id ? value : current) }).catch(() => {})
  }

  async function signOut() {
    await accountRequest('logout', 'POST')
    leave()
    setProfile(null)
    setOnline(false)
    setProfileOpen(false)
  }

  if (checkingAccount || !profile || !profile.outfitConfigured || profileOpen) {
    const onboarding = Boolean(profile && !profile.outfitConfigured)
    return <main data-period={period} className={'player-page' + (profile ? ' wardrobe-page' : ' login-page')}>
      <section className="player-page-panel" aria-labelledby="player-page-title">
        {!profile && <div className="night-market-title">Rojak-rojak</div>}
        <div className="player-page-content">
          {profileOpen && profile?.outfitConfigured && <button className="back home-link profile-back" onClick={() => setProfileOpen(false)}>← {t('Back to main page')}</button>}
          {profile && <h1 id="player-page-title">{t(onboarding ? 'Design your chef' : 'My kampung home')}</h1>}
          {checkingAccount ? <p role="status">{t('Connecting…')}</p> : profile ? (
            <Wardrobe key={profile.id} profile={profile} onSave={updateProfile} onSignOut={signOut} onboarding={onboarding} />
          ) : <>
            <SignIn language={language} onSignIn={updateProfile} />
            <div className="language-choice"><LanguagePicker value={language} change={selectLanguage} /></div>
          </>}
        </div>
      </section>
    </main>
  }

  const grade = gradeFor(profile.totalScore)
  const joining = !room && page === 'join'
  return <div className={joining ? 'site team-entry' : 'site'} data-period={period} data-shop={room?.shop ?? shopMenu ?? (joining ? selectedShop : undefined)}>
    {phase !== 'playing' && <header className={onLanding ? 'village-header' : 'topbar'}>
      <div className="shell nav">
        {joining ? <button className="back home-link" disabled={pending} onClick={leave}>← {t("Back to main page")}</button> :
        <button className="brand" onClick={() => { if (!room) { setPage('home'); window.scrollTo(0, 0) } }} aria-label="Rojak-rojak home">
          {!onLanding && <img className="brand-icon" src="/icons/rojak-192.png" alt="" />}<span>Rojak-rojak</span>
        </button>}
        <div className="nav-actions">
          {onLanding ? <button className="chef-card" onClick={openProfile} title={t('Your profile')}>
            <strong>{t(grade.name)} <svg aria-hidden="true" viewBox="0 0 32 30" fill="#fffdf4" stroke="currentColor" strokeWidth="1.6"><path d="M7 17C-3 15 1 2 10 5Q16-3 22 5C31 2 35 15 25 17V27H7ZM7 22H25M12 22V16M20 22V16"/></svg></strong>
            <span>{t('Total score')}: {profile.totalScore}</span>
            <b><i aria-hidden="true" />{profile.coins}</b>
          </button> : !room && <button className="career-badge" onClick={openProfile} title={t('Your profile')}>
            <span aria-hidden="true">🏆</span><span>{t(grade.name)}<small>{t('Total score')} · {profile.totalScore}　🪙 {profile.coins}</small></span>
          </button>}
          <button className="icon-btn" aria-label={sound ? 'Mute sound' : 'Unmute sound'} aria-pressed={sound} onClick={toggleSound}>
            <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
              <path fill="currentColor" d="M3 9h4l5-5v16l-5-5H3Z"/><path d={sound ? 'M16 8q4 4 0 8M19 5q6 7 0 14' : 'M16 9l6 6m0-6-6 6'}/>
            </svg>
          </button>
          <button className="icon-btn gear" aria-label="Settings" onClick={() => setSettings(true)}>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              {onLanding ? <path d="M10 2h4l.6 2.5 2.2.9L19 4l2 3-1.2 2.2.8 2.1L23 12l-1 3.5-2.6.2-1.4 1.8.5 2.5-3.4 1.6-1.7-2h-2.8l-1.7 2L5.5 20l.5-2.5-1.4-1.8-2.6-.2L1 12l2.4-.7.8-2.1L3 7l2-3 2.2 1.4 2.2-.9ZM15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0" fill="currentColor" fillRule="evenodd" strokeWidth="1"/> :
                <><path d="M3 7h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/></>}
            </svg>
          </button>
        </div>
      </div>
    </header>}

    {onLanding && <main className="landing">
      <section className="landing-hero" aria-labelledby="landing-title">
        <h1 id="landing-title" className="sr-only">Malaysian Food Town</h1>
        <Village outfit={profile.outfit} night={period === 'night'} paused={Boolean(settings || shopMenu || pending)}
          openProfile={openProfile} enter={id => { setError(''); setShopMenu(id) }} />
      </section>
    </main>}

    {joining && <main className="team-stage">
      <div className="join-panel panel">
        <div className="team-intro">
        <Status online={online} />
        <span className="step-icon" aria-hidden="true">🧑‍🍳</span>
        {selectedShop && <img className="team-dish" alt="" src={dishArt[SHOPS[selectedShop].tutorial]} />}
        <h1>{selectedShop ? SHOPS[selectedShop].name : t("Find your kitchen")}</h1>
        <p>{t("Choose a nickname, then host a private room or join your friends.")}</p>
        </div>
        <form onSubmit={(event: FormEvent) => { event.preventDefault(); enter(Boolean(selectedShop && !code.trim()), false, undefined, selectedShop) }}>
          <label htmlFor="nickname">{t("Chef nickname")}</label>
          <input id="nickname" value={name} maxLength={20} onChange={event => setName(event.target.value)} placeholder="e.g. Chef Miso" autoComplete="nickname" />
          {selectedShop && <><button className="button primary w-full" type="button" disabled={!online || pending} onClick={() => enter(true, false, undefined, selectedShop)}>{t("Create private room")}</button>
          <div className="divider"><span>{t("or join a friend")}</span></div></>}
          <label htmlFor="room-code">{t("Room code")}</label>
          <input id="room-code" value={code} maxLength={6} onChange={event => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder="ABC123" autoComplete="off" />
          <button className="button secondary w-full" type="button" disabled={!online || pending} onClick={() => enter(false)}>{t("Join room")}</button>
        </form>
        {error && <p className="error" role="alert">{t(error)}</p>}
      </div>
    </main>}

    {room?.phase === 'lobby' && <main className="shell inner">
      <div className="room-heading"><div><span className="eyebrow">{t("PRIVATE ROOM")}</span><h1>{room.shop ? SHOPS[room.shop].name : t("Kitchen lobby")}</h1></div><Status online={online} /></div>
      <div className="lobby-grid">
        <section className="panel">
          <div className="flex items-center justify-between gap-3"><h2>{t("Chef crew")}</h2><span className="pill">{room.players.length} / 4 chefs</span></div>
          <div className="crew">
            {room.players.map(player => <PlayerRow key={player.id} player={player} host={player.id === room.host} me={player.id === me} />)}
            {Array.from({ length: 4 - room.players.length }, (_, index) => <div className="empty-slot" key={index}>{t("Waiting for a chef")}</div>)}
          </div>
          <h3>{t("Choose an apron")}</h3>
          <div className="apron-grid">
            {APRONS.map((apron, color) => <button key={apron} className={'apron-choice ' + (chef?.color === color ? 'selected' : '')} disabled={!online || room.players.some(player => player.id !== me && player.color === color)} aria-pressed={chef?.color === color} onClick={() => lobby('color', color)}><Apron color={color} />{apron}</button>)}
          </div>
        </section>
        <section className="panel">
          <h2>{t("Invite friends")}</h2>
          <p>{t("Share this code with your crew.")}</p>
          <div className="room-code">{room.code}</div>
          {friends && <p>Play with trusted friends. Keep the host’s game open and active during the round.</p>}
          <div className="flex flex-wrap gap-2">
            <button className="button secondary compact" onClick={() => void share(false)}>{copied === 'code' ? t('Copied!') : t('Copy code')}</button>
            <button className="button secondary compact" onClick={() => void share(true)}>{copied === 'link' ? t('Copied!') : t('Copy invite link')}</button>
          </div>
          {room.shop && <p>{t('Difficulty')} · {t(room.difficulty)} — {t('Team difficulty follows the host.')}</p>}
          {!room.shop && <><label htmlFor="difficulty">{t("Difficulty")}</label>
          <select id="difficulty" disabled={!host || !online} value={room.difficulty} onChange={event => lobby('difficulty', event.target.value)}>
            {Object.keys(DIFFICULTIES).map(level => <option key={level} value={level}>{t(level)}</option>)}
          </select>
          <p>{difficultyText[room.difficulty]}</p></>}
          <div className="lobby-actions">
            <button className={'button ' + (chef?.ready ? 'secondary' : 'primary')} disabled={!online} onClick={() => lobby('ready')}>{t(chef?.ready ? 'Mark not ready' : 'I’m ready')}</button>
            {host && <button className="button primary" disabled={!online || !canStart} onClick={() => lobby('start')}>{t("Start game")}</button>}
          </div>
          <p className="room-hint">{canStart ? (host ? t('Ready to start.') : t('Waiting for the host to start.')) : 'All chefs must be connected and ready. You can also start on your own.'}</p>
          {error && <p className="error" role="alert">{t(error)}</p>}
        </section>
      </div>
      <button className="back home-link leave" onClick={leave}>← {t("Back to main page")}</button>
    </main>}

    {rotate && <section className="rotate-phone" role="status">
      <svg viewBox="0 0 96 96" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <rect x="11" y="42" width="74" height="42" rx="8" /><path d="M74 60v6M25 30a28 28 0 0 1 51-7m-13 0 14 2 1-14" />
      </svg>
      <h2>{t('Turn your phone sideways')}</h2>
      <p>{t('Play in landscape. Turn on auto-rotate if needed.')}</p>
      {phase === 'briefing' ? <button className="button secondary" onClick={landscape.cancel}>{t('Back')}</button>
        : <button className="button secondary" onClick={() => setLeaving(true)}>{t('Back to main page')}</button>}
    </section>}
    {room?.phase === 'briefing' && !rotate && <ServiceBriefing online={online} chef={chef} room={room} onReady={landscape.ready} onLeave={leave} error={error} />}

    {room?.phase === 'playing' && room.game && <main inert={rotate} className={'match' + (showTouchControls ? ' match-with-touch' : '')}>
      <aside className="order-rail" aria-labelledby="order-rail-title">
        <div className="order-rail-heading">
          <div className="shop-service-name">{room.shop ? SHOPS[room.shop].name : 'Rojak-rojak'}</div>
          {room.training ? <span className="practice-mode">{t("Untimed practice")}</span> : <div className={'round-clock' + (roundLeft <= 20000 ? ' clock-urgent' : '')}>
            <strong role="timer" aria-label={t('Round left')}>◷ {formatTime(roundLeft)}</strong>
            <span>{t('Score')} <b>{room.game.score}</b> · 🪙 +{room.game.served * coinsPerDish}</span>
            <progress value={roundLeft} max={room.game.duration} aria-label="Round time remaining" />
          </div>}
          <h1 className="sr-only" id="order-rail-title">{t(room.training ? 'Training order' : 'Customer orders')}</h1>
        </div>
        <div className="tickets" tabIndex={0} aria-label="Order tickets">
        {room.game.orders.length === 0 && <div className="empty-slot">{t("Waiting for the next order…")}</div>}
        {room.game.orders.map(order => {
          const recipe = recipeFor(room.difficulty, order.recipe)
          const remaining = order.expiresAt - Math.max(room.now, room.game!.startsAt)
          if (!order.accepted) return <article className="waiting-guest" key={order.id}>
            <strong>{customers[order.customer ?? order.id % 4]} {t(order.optional ? 'Optional order' : 'Take order')} {!room.training && formatTime(remaining)}</strong>
            <p>{t('Go to Orders on the green rug and press {use}.').replace('{use}', showTouchControls ? t('Use') : 'E')}</p>
          </article>
          const selected = order.id === selectedOrder?.id
          return <article className={'ticket ' + (remaining <= 15000 ? 'ticket-urgent' : '')} data-selected={selected} key={order.id}>
            <div className="receipt-header"><span>#{String(order.id).padStart(3, '0')} {order.easy && !room.training && <span title={t('Quick order')} aria-label={t('Quick order')}>⚡</span>}</span>
              {!room.training && <span className="ticket-clock" role="timer" aria-label={t('TIME LEFT')}>{formatTime(remaining)}</span>}
            </div>
            {!room.training && <progress value={Math.max(0, remaining)} max={order.timeLimit} aria-label={recipe.name + ' time remaining'} />}
            {order.bonusDeadline && room.now < order.bonusDeadline && <div className="bonus-timer">⚡ +1 {t('Speed bonus')} · {formatTime(order.bonusDeadline - room.now)}</div>}
            <div className="ticket-heading dish-line"><img src={dishArt[order.recipe]} alt="" /><strong>1 × {recipe.name}</strong></div>
            <div className="ticket-list">{recipe.ingredients.map(id => <span key={id}>{INGREDIENTS[id].chop && '🔪 '}{t(INGREDIENTS[id].name)}</span>)}</div>
            {accepted.length > 1 && <button type="button" className="ticket-priority" aria-pressed={selected}
              aria-label={t('Serve first') + ' #' + order.id + ' · ' + recipe.name}
              onClick={event => {
                setPreferredOrder(selected ? undefined : order.id)
                if (event.detail) event.currentTarget.blur()
              }}>{selected ? '✓ ' + t('Selected') : t('Serve first')}</button>}
            <button type="button" className="open-recipe" onClick={() => setRecipeTicket(order.id)}>{t('View recipe')}</button>
            {viewingRecipe && recipeTicket === order.id && <Dialog title={recipe.name} close={() => setRecipeTicket(undefined)}>
            <RecipeIngredients ingredients={recipe.ingredients} />
            {order.recipe === 'aisKacang' && <strong>{t('CRUSH')} 🧊 × 3 · {showTouchControls ? t('Work') : 'Space'}</strong>}
            {!isRoti(order.recipe) && <div className="recipe-method">{t(recipe.method)}</div>}
            {FINISH[order.recipe] && !isRoti(order.recipe) && <strong>{finishHint(order.recipe)} · {showTouchControls ? t('Work') : 'Space'}</strong>}
            {recipe.vessel === 'cup' && <div>{t('Serve in a cup')}</div>}
            <RecipeHelp id={order.recipe} recipe={recipe} touch={showTouchControls} />
            </Dialog>}
          </article>
        })}
        </div>
      </aside>
      <section className="play-kitchen" aria-label="Kitchen">
      <div className="kitchen-tools">
        {!editing && <>
        <div className="stock">
          <span>🍽️ {room.game.clean} <small>↩ {room.game.dirty}</small><span className="sr-only">{t('Clean plates')} / {t('Returned')}</span></span>
          {room.game.stations.cups && <span>☕ {room.game.cleanCups} <small>↩ {room.game.dirtyCups}</small><span className="sr-only">{t('Clean cups')} / {t('Cup returns')}</span></span>}
        </div>
        <button type="button" aria-pressed={showTouchControls} onClick={() => setShowTouchControls(enabled => !enabled)}>{t('On-screen controls')}</button>
        <button className="home-link" aria-haspopup="dialog" onClick={() => {
          touchMovement.current = { x: 0, y: 0 }
          socket.emit('move', { x: 0, y: 0 })
          setLeaving(true)
        }}>↩ {t("Back to main page")}</button>
        </>}
        {showTouchControls && <ControlTools controls={controls} />}
      </div>
      {room.training && <span className="sr-only" role="status">{trainingPrompt}</span>}
      <div className="match-board"><Suspense fallback={<CanvasFallback />}><GameCanvas period={period} room={room} me={me} targetStation={roti?.target} trainingPrompt={trainingPrompt} touchDirection={() => touchMovement.current}
        onMove={socket.connected && !leaving && !rotate && !blocked ? (x, y, stamp) => socket.volatile.emit('move', { x, y, stamp }) : undefined} onAct={act} /></Suspense>
        {showTouchControls && !leaving && !rotate && !timesUp && <TouchControls controls={controls} onDirection={direction => { touchMovement.current = direction }} onAction={act} />}
        {!timesUp && room.game.bonusUntil > room.now && <div className="bonus-popup" role="status">⚡ {t('Speed bonus')} +1</div>}
        {(countdown > 0 || timesUp) && <div className="round-banner" role="status" data-end={!!timesUp}>
          <strong key={countdown}>{timesUp ? t('Time out!') : countdown}</strong>
        </div>}
      </div>
      <div className="game-help">
        <span role="status">{editing ? t('Drag a control to move it. Use the slider to resize it.') : !online ? t('Connection lost. Reconnecting…') : roti?.text || controlHint(t(notice || guidance(room, chef)), showTouchControls)}</span>
        {!showTouchControls && <div><kbd>WASD</kbd> {t('Move')}　<kbd>E</kbd> {t('Use')}　<kbd>Space</kbd> {t('Work')}</div>}
      </div>
      </section>
      {leaving && <LeaveKitchen image={scene} clock={room.training ? null : formatTime(roundLeft)}
        team={!room.solo && room.players.length > 1} stay={() => setLeaving(false)} leave={leave} />}
    </main>}

    {room?.phase === 'results' && room.game && <main className="shell inner">
      <section className="panel results">
        <span className="step-icon">🏆</span>
        <span className="eyebrow">{room.training ? 'PRACTICE' : room.difficulty.toUpperCase() + ' SERVICE'}</span>
        <h1>{t(room.training ? 'Training complete!' : 'Service complete!')}</h1>
        {room.training ? <p>{'You served ' + RECIPES[room.training].name + '.'}</p> :
          <ServiceScore score={room.game.score} served={room.game.served} missed={room.game.missed} speedBonus={room.game.speedBonus} />}
        {!room.training && <p>{t('Total score')} <strong>{profile.totalScore}</strong> · 🪙 +{room.game.served * coinsPerDish} · {t(grade.name)} · {t(grade.difficulty)}</p>}
        <div className="result-stats">
          <div><strong>{room.game.served}</strong><span>{t("Served")}</span></div>
          <div><strong>{room.game.missed}</strong><span>{t("Expired")}</span></div>
          <div><strong>{room.game.bestStreak}</strong><span>{t("Best streak")}</span></div>
        </div>
        <div className="result-chefs">{room.players.map(player => <div className="player-row" key={player.id}><Apron color={player.color} /><strong className="player-name">{player.name}</strong><span>{player.served} served</span></div>)}</div>
        <div className="lobby-actions">
          {room.training && room.shop && <button className="button primary" onClick={() => {
            const shop = room.shop
            leave()
            setShopMenu(shop ?? undefined)
          }}>{t('Continue to shop')}</button>}
          {host ? <button className="button primary" disabled={!online} onClick={() => lobby('rematch')}>{t("Play again")}</button> : <span>{t('Waiting for the host to start a rematch.')}</span>}
          <button className="button secondary" onClick={leave}>{t("Back to main page")}</button>
        </div>
        {error && <p className="error" role="alert">{t(error)}</p>}
      </section>
    </main>}

    {phase !== 'playing' && !joining && (room || page !== 'home') && <footer className="site-footer"><div className="shell"><span>Rojak-rojak</span><span>Solo or with up to 4 chefs.</span></div></footer>}
    {settings && <Dialog title={t(editing ? 'Edit controls' : 'Settings')} close={() => {
      if (editing) controls.cancel()
      setSettings(false)
    }}>
      {editing ? <>
        <div className="kitchen-tools preview-tools"><ControlTools controls={controls} /></div>
        <div className="control-preview">
          <TouchControls controls={controls} onDirection={() => {}} onAction={() => {}} />
        </div>
        <p>{t('Drag a control to move it. Use the slider to resize it.')}</p>
      </> : <>
      <div className="setting-row">
        <strong>{t('On-screen controls')}</strong>
        <button className="button secondary compact" onClick={() => controls.select('stick')}>{t('Edit controls')}</button>
      </div>
      <div className="setting-row"><div><strong>{t('Sound effects')}</strong><p>{t('Play cues for actions and successful orders.')}</p></div><button className="button secondary compact" aria-pressed={sound} onClick={toggleSound}>{t(sound ? 'On' : 'Off')}</button></div>
      <LanguagePicker value={language} change={value => {
        selectLanguage(value)
        if (profile) void accountRequest<Profile>('me', 'PATCH', { ...profile, language: value }).then(setProfile).catch(() => {})
      }} />
      </>}
    </Dialog>}
    {shopMenu && !room && <Dialog title={t('Choose how to play')} close={() => setShopMenu(undefined)}>
      <div className="mode-intro">
        <Storefront shop={shopMenu} />
        <div>
          <span className="eyebrow">{t(grade.name)} · {t(grade.difficulty)}</span>
          <h3>{SHOPS[shopMenu].name}</h3>
          <small>{t('Team difficulty follows the host.')}</small>
        </div>
      </div>
      <div className="mode-options">
        <div className="shop-actions">
          <button className="button primary" disabled={pending} onClick={() => startSolo(undefined, shopMenu)}>
            <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="10" r="6"/><path d="M5 28a11 10 0 0 1 22 0Z"/></svg>
            {t('Play Solo')}
          </button>
          <button className="button secondary" disabled={pending} onClick={() => openLobby(shopMenu)}>
            <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="10" cy="11" r="5"/><circle cx="23" cy="11" r="4"/><path d="M1 27a9 9 0 0 1 18 0ZM21 27q0-5-3-8a8 8 0 0 1 13 8Z"/></svg>
            {t('Play Team')}
          </button>
        </div>
        <h4>{t('Training')}</h4>
        {(shopMenu === 'hawker' ? [SHOPS[shopMenu].tutorial,'aisKacang'] : [SHOPS[shopMenu].tutorial]).map(recipe =>
          <button key={recipe} className="practice-dish" disabled={pending}
            aria-label={t('Training') + ' · ' + RECIPES[recipe].name} onClick={() => startSolo(recipe,shopMenu)}>
            <img src={dishArt[recipe]} alt="" />{RECIPES[recipe].name}
          </button>)}
        <LayoutEditor shop={shopMenu} profile={profile} saved={setProfile} />
        {error && <p className="error" role="alert">{t(error)}</p>}
      </div>
    </Dialog>}
  </div>
}

function Status({ online }: { online: boolean }) {
  return <span className={'pill status ' + (online ? 'good' : '')}><span />{t(online ? 'Connected' : 'Connecting…')}</span>
}

const difficultyText: Record<Difficulty, string> = {
  Easy: 'Rice & dessert. Make nasi lemak with fried ikan bilis and ais kacang with two ingredients. Sauces are provided.',
  Normal: 'Hot favourites. Make nasi lemak, char kway teow, and chicken satay.',
  Hard: 'Full hawker menu. Make all five dishes across all four cooking stations.'
}
