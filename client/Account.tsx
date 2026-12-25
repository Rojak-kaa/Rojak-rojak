import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ACCESSORIES, BASE_OUTFIT, canChangeSkinTone, CHEFS, ECO_OUTFIT, EXPRESSIONS, FIXED_OUTFITS, GARMENTS, HAIRSTYLES, HAND_SIGNS, hasFixedFabric, LANGUAGES, PALETTE, SKIN_TONES } from '../shared/profile.mjs'
import type { Language, Outfit } from '../shared/profile.mjs'
import { RoomScene } from './RoomScene'
import { furniture, upgrades, paints, coinsPerDish } from '../shared/home.mjs'
import { grades, gradeFor } from '../shared/kitchen.mjs'
import type { Profile } from './model'
import { t } from './i18n'
import { backend, friends, session, sessionKey } from './hosting'
import { cloudAccount } from './cloudAccount.js'
import { portraitSource, ECO_HEIGHT, ECO_WIDTH, tintEcoPortrait, usesEcoPortrait } from './ecoPortrait'
import { illustration, outfitCards } from './illustrations'
import { dress, SETS, isSetChef } from '../shared/profile.mjs'

const clothingGroups = [
  ['Malay', 'bajuMelayu', 'bajuKurung'],
  ['Chinese', 'samfu', 'cheongsam'],
  ['Indian', 'kurta', 'saree'],
  ['Casual', 'striped']
]

export async function accountRequest<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  if (friends) return cloudAccount(path,method,body)
  const headers = new Headers()
  if (body) headers.set('Content-Type', 'application/json')
  const key = session()
  if (key) headers.set('Authorization', 'Bearer ' + key)
  const response = await fetch(backend + '/api/account/' + path, { method, headers, body: body ? JSON.stringify(body) : undefined })
  if (!response.ok) {
    const info = await response.json().catch(() => ({}))
    throw new Error(info.error ?? 'The kitchen server did not respond.')
  }
  const token = response.headers.get('X-Game-Session')
  if (backend && token) sessionStorage.setItem(sessionKey, token)
  if (backend && path === 'logout') sessionStorage.removeItem(sessionKey)
  return response.json()
}

export function LanguagePicker({ value, change }: { value: Language; change: (language: Language) => void }) {
  return <label>{t('Language')}<select value={value} onChange={event => change(event.target.value as Language)}>
    {Object.entries(LANGUAGES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
  </select></label>
}

export function SignIn({ language, onSignIn }: { language: Language; onSignIn: (profile: Profile) => void }) {
  const [register, setRegister] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setPending(true)
    setError('')
    try {
      onSignIn(await accountRequest<Profile>(register ? 'register' : 'login', 'POST', { ...fields, language }))
    } catch (failure) {
      setError((failure as Error).message)
    } finally { setPending(false) }
  }
  if (!friends && !backend && location.hostname.endsWith('.appwrite.network')) {
    return <div className="account-form sign-in-form">
      <h1>Kitchen opening soon</h1>
      <p>The multiplayer server is being set up. Please check back before starting a room.</p>
      <button className="button primary" onClick={() => location.reload()}>Check again</button>
    </div>
  }
  return <form className="account-form sign-in-form" onSubmit={submit}>
    {backend && <small>Free online server · Accounts and progress may reset after inactivity. Use a unique game password.</small>}
    <h1 id="player-page-title">{t(register ? 'Create account' : 'Sign in')}</h1>
    {register && <label>{t('Chef nickname')}<input required name="name" maxLength={20} autoComplete="nickname" /></label>}
    <label>{t('Username')}<input required name="username" minLength={3} maxLength={24} pattern={/^[A-Za-z0-9_\-]{3,24}$/.source} autoComplete="username" /></label>
    <label>{t('Password')}<input required type="password" name="password" minLength={8} maxLength={128} autoComplete={register ? 'new-password' : 'current-password'} /></label>
    {error && <p className="error" role="alert">{t(error)}</p>}
    <div className="account-actions">
      <button className="button primary" disabled={pending}>{t(register ? 'Create account' : 'Sign in')}</button>
      <button type="button" className="switch-account" disabled={pending} onClick={() => { setRegister(!register); setError('') }}>{t(register ? 'Already have an account?' : 'Create account')}</button>
    </div>
  </form>
}

export function OutfitPreview({ outfit }: { outfit: Outfit }) {
  if (illustration(outfit)) return <img src={illustration(outfit)} className="set-avatar" alt="" />
  const fabric = PALETTE[outfit.fabric]
  const trim = PALETTE[outfit.trim]
  const background = outfit.garment === 'striped' ? `repeating-linear-gradient(${fabric} 0 5px, ${trim} 5px 9px)` : fabric
  return <span aria-hidden="true" className={'outfit-preview outfit-' + outfit.garment} style={{ background, borderColor: trim }} />
}

function EcoChefPreview({ outfit }: { outfit: Outfit }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const source = new Image()
    source.onload = () => {
      const context = canvas.current?.getContext('2d')
      if (!context) return
      context.clearRect(0, 0, ECO_WIDTH, ECO_HEIGHT)
      context.drawImage(tintEcoPortrait(source, outfit), 0, 0)
    }
    source.src = portraitSource(outfit)
    return () => { source.onload = null }
  }, [outfit])
  return <canvas ref={canvas} width={ECO_WIDTH} height={ECO_HEIGHT} className="eco-chef-portrait" role="img" aria-label={t(CHEFS[outfit.chef].name)} />
}

function ChefPreview({ outfit }: { outfit: Outfit }) {
  if (usesEcoPortrait(outfit)) return <EcoChefPreview outfit={outfit} />
  const chef = CHEFS[outfit.chef]
  return <div className={'chef-preview' + (outfit.chef === 'eco' ? ' chef-preview-eco' : '')} aria-hidden="true">
    <span className={'portrait-head portrait-' + outfit.accessory} style={{ backgroundColor: '#' + chef.skin.toString(16) }}>
      {outfit.chef === 'eco' && <><i className="portrait-braids" /><i className="portrait-clip">🦊</i></>}
      {outfit.accessory === 'sprout' && <i className="portrait-leaves" />}
    </span>
    <OutfitPreview outfit={outfit} />
    {outfit.garment === 'striped' && <span className="portrait-shorts" />}
  </div>
}

export function Wardrobe({ profile, onSave, onSignOut, onboarding }: { profile: Profile; onSave: (profile: Profile) => void; onSignOut: () => Promise<void>; onboarding: boolean }) {
  const [draft, setDraft] = useState(() => onboarding ? {...profile,outfit:dress('girl')} : profile)
  useEffect(() => {
    setDraft(previous => ({ ...previous, coins: profile.coins, gear: profile.gear, owned: profile.owned }))
  }, [profile])
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [area, setArea] = useState(onboarding ? 'Wardrobe' : 'Career')
  const [brush, setBrush] = useState<number | null>(null)
  const [purchase, setPurchase] = useState('')
  function changeHome(home: Profile['home']) {
    setDraft(previous => ({ ...previous, home }))
    setSaved(false)
  }
  async function buy(item: string) {
    setPending(true)
    setError('')
    setPurchase('')
    try {
      const result = await accountRequest<Profile>('buy', 'POST', { item, level: draft.gear[item] })
      setDraft(previous => ({ ...previous, coins: result.coins, gear: result.gear, owned: result.owned }))
      setPurchase(t((upgrades[item] ?? furniture[item]).name))
      onSave(result)
    } catch (failure) {
      setError((failure as Error).message)
    } finally { setPending(false) }
  }
  const grade = gradeFor(profile.totalScore)
  const next = grades[grades.indexOf(grade) + 1]
  const fixedClothing = FIXED_OUTFITS[draft.outfit.chef]
  const eco = draft.outfit.chef === ECO_OUTFIT.chef
  const illustrated = isSetChef(draft.outfit.chef)
  function outfit(part: keyof Outfit, value: string | number | null) {
    setDraft(previous => {
      if (part === 'chef') {
        const chef = String(value)
        if (isSetChef(chef)) return {...previous, outfit:dress(chef,isSetChef(previous.outfit.chef) ? previous.outfit.garment : 'none')}
        return { ...previous, outfit: { ...(FIXED_OUTFITS[chef] ?? BASE_OUTFIT), chef } }
      }
      if (part === 'garment' && isSetChef(previous.outfit.chef)) return {...previous,outfit:dress(previous.outfit.chef,String(value))}
      return { ...previous, outfit: { ...previous.outfit, [part]: value } }
    })
    setSaved(false)
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft.name.trim()) { setArea('Career'); setError('Enter a chef nickname.'); return }
    setPending(true)
    setPurchase('')
    setError('')
    try {
      const updated = await accountRequest<Profile>('me', 'PATCH', draft)
      onSave(updated)
      setDraft(updated)
      setSaved(true)
    } catch (failure) {
      setError((failure as Error).message)
    } finally { setPending(false) }
  }
  return <form className="account-form" onSubmit={submit}>
    <RoomScene home={draft.home} owned={draft.owned} area={area} brush={brush} change={changeHome} open={setArea}>
      <ChefPreview outfit={draft.outfit} />
    </RoomScene>
    <div className="wallet"><span>🪙 {draft.coins} {t('Coins')}</span><small>+{coinsPerDish} / {t('Order')} · {t('No training rewards')}</small></div>
    <nav className="room-tabs">
      {['Career', 'Wardrobe', 'Makeup desk', 'Decorate', 'Upgrades'].map(place => <button type="button" key={place} aria-pressed={area === place} onClick={() => setArea(place)}>{t(place)}</button>)}
    </nav>
    {area === 'Decorate' && <>
      <div className="room-tools">
        <button type="button" aria-pressed={brush === null} onClick={() => setBrush(null)}>{t('Move furniture')}</button>
        <button type="button" aria-pressed={brush !== null} onClick={() => setBrush(5)}>{t('Paint mural')}</button>
      </div>
      <fieldset className="palette"><legend>{t(brush === null ? 'Wall colour' : 'Brush colour')}</legend>
        {paints.map((color,i) => <button type="button" className="swatch" key={color} style={{background:color}}
          aria-label={color} aria-pressed={(brush ?? draft.home.wall) === i}
          onClick={() => brush === null ? changeHome({...draft.home, wall:i}) : setBrush(i)} />)}
      </fieldset>
      <div className="room-hint">
        {brush === null ? <><span>{t('Drag furniture in the room.')}</span>
          <button type="button" onClick={() => changeHome({...draft.home, positions:{}})}>{t('Reset layout')}</button></> :
          <><span>{t('Draw on the wall')} · {draft.home.strokes.length}/60</span>
          <button type="button" disabled={!draft.home.strokes.length} onClick={() => changeHome({...draft.home, strokes:draft.home.strokes.slice(0,-1)})}>{t('Undo')}</button></>}
      </div>
      <div className="market">
        {Object.entries(furniture).filter(([,entry]) => entry.price).map(([id,entry]) =>
          <button type="button" key={id} disabled={pending || draft.owned.includes(id) || draft.coins < entry.price} onClick={() => {setBrush(null); void buy(id)}}>
            <span>{{palm:'🌿',seat:'🪑',lantern:'🏮',radio:'📻'}[id]} {t(entry.name)}</span>
            <b>{draft.owned.includes(id) ? t('Owned') : t('Buy') + ' · 🪙 ' + entry.price}</b>
          </button>)}
      </div>
    </>}
    {area === 'Upgrades' && <div className="market">
      {Object.entries(upgrades).map(([id,entry]) => {
        const level = draft.gear[id]
        const price = entry.prices[level]
        return <button key={id} type="button" disabled={pending || !price || draft.coins < price} onClick={() => void buy(id)}>
          <span>{id === 'knife' ? '🔪' : '🍳'} {t(entry.name)} · {level}/3</span>
          <small>{t(id === 'knife' ? 'Chopping time' : 'Cooking time')} −{level*10}% {price && '→ −' + (level+1)*10 + '%'}</small>
          <b>{price ? t('Upgrade') + ' · 🪙 ' + price : t('Max level')}</b>
        </button>
      })}
    </div>}
    {purchase && <p role="status">✓ {purchase} · {t('Owned')}</p>}
    {area === 'Career' && <>
      <section className="chef-record">
        <small>@{profile.username}</small>
        <h2>{t(grade.name)} · {t(grade.difficulty)}</h2>
        <div className="record-grid">
          <span><b>{profile.totalScore}</b>{t('Total score')}</span>
          <span><b>{profile.rounds}</b>{t('Rounds')}</span>
          <span><b>{profile.served}</b>{t('Dishes served')}</span>
        </div>
        <progress aria-label={t('Total score')} value={next ? profile.totalScore - grade.min : 1} max={next ? next.min - grade.min : 1} />
        <p>{next ? (next.min - profile.totalScore) + ' ' + t('points') + ' → ' + t(next.name) + ' · ' + t(next.difficulty) : t('Highest grade')}</p>
        <small>{t('Higher grades bring faster orders and shorter timers.')}</small>
      </section>
    <label>{t('Chef nickname')}<input required maxLength={20} value={draft.name} onChange={event => { setDraft({ ...draft, name: event.target.value }); setSaved(false) }} /></label>
    <LanguagePicker value={draft.language} change={language => { setDraft({ ...draft, language }); setSaved(false) }} />
    </>}
    {area === 'Wardrobe' && <>
    <label>{t('Chef character')}<select value={draft.outfit.chef} onChange={event => outfit('chef', event.target.value)}>
      {Object.entries(CHEFS).map(([id, chef]) => <option key={id} value={id}>
        {chef.culture && id !== ECO_OUTFIT.chef ? chef.name + ' · ' + t(chef.culture) : t(chef.name)}
      </option>)}
    </select></label>
    {illustrated ? <fieldset className="set-picker"><legend>{t('Clothing')}</legend>
      {Object.entries(SETS).map(([id,label]) => <button key={id} type="button"
        aria-pressed={draft.outfit.garment === id} onClick={() => outfit('garment',id)}>
        <img src={outfitCards[id] ?? illustration(dress(draft.outfit.chef))} alt="" />
        {t(label)}
      </button>)}
    </fieldset> : <>
    {fixedClothing ? <p>{t(GARMENTS[fixedClothing.garment])} · {t(HAIRSTYLES[fixedClothing.hairStyle])}</p> :
    <label>{t('Clothing')}<select aria-label={t('Clothing')} value={draft.outfit.garment} onChange={event => outfit('garment', event.target.value)}>
      <option value="none">{t(GARMENTS.none)}</option>
      {clothingGroups.map(([culture, ...garments]) => <optgroup key={culture} label={t(culture)}>
        {garments.map(id => <option key={id} value={id}>{t(GARMENTS[id])}</option>)}
      </optgroup>)}
    </select></label>}
    <label>{t('Headwear')}<select value={draft.outfit.accessory} onChange={event => outfit('accessory', event.target.value)}>
      {Object.entries(ACCESSORIES).map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
    </select></label>
    {!hasFixedFabric(draft.outfit.chef) && ([['fabric', 'Fabric colour'], ['trim', 'Trim colour']] as const).filter(([part]) => !fixedClothing || part === 'fabric').map(([part, label]) =>
      <fieldset className="palette" key={part}><legend>{t(label)}</legend>{PALETTE.map((color, index) =>
        <button type="button" className="swatch" style={{ background: color }} aria-label={t(label) + ' ' + (index + 1)}
          aria-pressed={draft.outfit[part] === index} onClick={() => outfit(part, index)} key={color} />)}</fieldset>)}
    </>}
    </>}
    {area === 'Makeup desk' && illustrated && <div className="set-picker">
      {['girl','boy'].map(id => <button key={id} type="button" aria-pressed={draft.outfit.chef === id} onClick={() => outfit('chef',id)}>
        <img src={illustration(dress(id,draft.outfit.garment))} alt="" />{t(CHEFS[id].name)}
      </button>)}
      <button type="button" onClick={() => outfit('chef','custom')}>{t('Customise')}</button>
    </div>}
    {area === 'Makeup desk' && !illustrated && <>
    {!fixedClothing && <label>{t('Hairstyle')}<select value={draft.outfit.hairStyle} onChange={event => outfit('hairStyle', event.target.value)}>
      {Object.entries(HAIRSTYLES).map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
    </select></label>}
    <label>{t('Facial expression')}<select value={draft.outfit.expression} onChange={event => outfit('expression', event.target.value)}>
      {Object.entries(EXPRESSIONS).filter(([id]) => !eco || id !== 'none').map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
    </select></label>
    <label>{t('Hand sign')}<select value={draft.outfit.handSign} onChange={event => outfit('handSign', event.target.value)}>
      {Object.entries(HAND_SIGNS).filter(([id]) => !eco || id !== 'relaxed').map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
    </select></label>
    {canChangeSkinTone(draft.outfit.chef) && <fieldset className="palette">
      <legend>{t('Skin colour')}</legend>
      <button type="button" className="back" aria-pressed={draft.outfit.skinTone === null} onClick={() => outfit('skinTone', null)}>{t('Original skin colour')}</button>
      {SKIN_TONES.map((color, index) => <button type="button" className="swatch" key={color}
        style={{ background: color }} aria-label={t('Skin colour') + ' ' + (index + 1)}
        aria-pressed={draft.outfit.skinTone === index} onClick={() => outfit('skinTone', index)} />)}
    </fieldset>}
    </>}
    {error && <p className="error" role="alert">{t(error)}</p>}
    {saved && <p role="status">{t('Profile saved')}</p>}
    <div className="account-actions">
      <button className="button primary" disabled={pending}>{t(onboarding ? 'Save and continue' : 'Save profile')}</button>
      <button type="button" className="back" disabled={pending} onClick={() => void onSignOut().catch(failure => setError(failure.message))}>{t('Sign out')}</button>
    </div>
  </form>
}
