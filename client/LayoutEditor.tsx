import { useRef, useState } from 'react'
import { INGREDIENTS, layoutChanged, movable, SHOPS, stationsFor } from '../shared/kitchen.mjs'
import { accountRequest } from './Account'
import { ingredientIcon } from './ingredientIcons'
import { names } from './stationNames'
import type { Profile } from './model'
import { t } from './i18n'

const icons: Record<string,string> = {
  guests:'🛎️', serve:'🍽️', mop:'🧹', sink:'🚰', board:'🔪', pot:'🍲', grill:'🔥', mix:'🥣',
  shave:'🍧', plates:'🍽️', cups:'☕', dirty:'🫧', cupReturn:'🫖', bin:'🗑️', oven:'♨️', crusher:'🧊', counter:'🪵', fryer:'🍳'
}

export function LayoutEditor({shop, profile, saved}: {shop:string; profile:Profile; saved:(value:Profile)=>void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const base = stationsFor('Easy', null, shop).map(s => s.id)
  const current = profile.layouts[shop] ?? base
  const [plan, setPlan] = useState(current)
  const [selected, select] = useState<number>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const changed = layoutChanged(shop, current, plan)
  const buy = profile.edits === 0
  function reset(ids:string[]) {
    setPlan(ids)
    select(undefined)
    setMessage('')
  }
  function choose(i:number) {
    if (selected === undefined) return select(i)
    const next = [...plan]
    ;[next[i], next[selected]] = [next[selected], next[i]]
    reset(next)
  }
  async function save() {
    setBusy(true)
    try {
      saved(await accountRequest<Profile>('layout','POST',{shop, plan, buy}))
      select(undefined)
      setMessage('Layout saved')
    } catch (e) {
      setMessage((e as Error).message)
    } finally { setBusy(false) }
  }
  return <>
    <button className="button secondary" onClick={()=>{reset(current); dialog.current?.showModal()}}>{t('Kitchen layout')} · {profile.edits || '🪙 50'}</button>
    <dialog ref={dialog} className="dialog plan-editor" aria-label={t('Kitchen layout')} onCancel={e=>{e.stopPropagation(); if(busy) e.preventDefault()}}>
      <div className="plan-row"><h2>{SHOPS[shop].name} · {t('Kitchen layout')}</h2><strong>🪙 {profile.coins}</strong></div>
      <p>{t('Tap two stations to swap. Locked stations stay in place.')}</p>
      <div className="plan-scroll"><div className="plan-grid">
        {stationsFor('Easy', null, shop, plan).map((s,i)=>{
          if(s.id==='serveRight') return null
          const crate = s.kind==='crate'
          const label = t(crate ? INGREDIENTS[s.id].label : names[s.kind])
          return <button key={i} type="button" style={{gridColumn:s.x+' / span '+(s.kind==='serve'?2:1),gridRow:s.y}}
            disabled={busy || !movable(s)} aria-pressed={selected===i} onClick={()=>choose(i)} title={label}>
            <span>{crate ? ingredientIcon(s.id) : icons[s.kind]}</span>{label}{!movable(s) && ' 🔒'}
          </button>
        })}
      </div></div>
      <div className="plan-row"><strong>{t('Saves left')} · {profile.edits}</strong>
        <button disabled={busy} onClick={()=>reset(base)}>{t('Default layout')}</button>
        <button disabled={busy || !changed} onClick={()=>reset(current)}>{t('Undo all')}</button>
      </div>
      <p>{t('50 coins buys 3 saves across all shops. Teams use the room creator’s layout.')}</p>
      <div className="plan-row"><span role="status">{t(message || (buy && profile.coins<50 ? 'Not enough coins' : ''))}</span>
        <button className="button secondary" disabled={busy} onClick={()=>dialog.current?.close()}>{t('Back')}</button>
        <button className="button primary" disabled={busy || !changed || (buy && profile.coins<50)} onClick={save}>
          {t(buy ? 'Pay 50 & save · 2 left' : 'Save · use 1')}
        </button>
      </div>
    </dialog>
  </>
}
