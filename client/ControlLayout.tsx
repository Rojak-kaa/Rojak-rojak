import { useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { t } from './i18n'

const defaults = {
  stick: {x:0, y:100, size:100},
  work: {x:79, y:100, size:100},
  use: {x:100, y:72, size:100}
}
const key = 'rojak-touch-v1'
type Control = keyof typeof defaults
const labels = {stick:'Joystick',work:'Work',use:'Use'}
const ids = Object.keys(defaults) as Control[]
const clamp = (value:number) => Math.max(0, Math.min(100,value))
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || 'null')
    if (ids.every(id => data?.[id] && ['x','y','size'].every(k=>Number.isFinite(data[id][k]))))
      return data as typeof defaults
  } catch { /* Storage can be unavailable in private browsing. */ }
  return defaults
}

export function useControlLayout() {
  const [layout, setLayout] = useState(load)
  const [selected, select] = useState<Control | null>(null)
  function update(id:Control, changes:Partial<typeof defaults[Control]>) {
    setLayout(previous => ({...previous,[id]:{...previous[id],...changes}}))
  }
  function finish() {
    try { localStorage.setItem(key,JSON.stringify(layout)) } catch { /* Keep the layout for this session. */ }
    select(null)
  }
  function props(id:Control) {
    const {x,y,size} = layout[id]
    const style:CSSProperties = {
      position:'absolute',left:x+'%',top:y+'%',transform:'translate(-'+x+'%,-'+y+'%)',
      width:'min(100%, 100cqh, calc(var(--'+(id==='stick'?'pad':'key')+') * '+size/100+'))',
      height:'auto',aspectRatio:'1', zIndex:selected===id ? 2 : undefined
    }
    return {style, 'data-selected':selected===id}
  }
  function drag(id:Control) {
    if (!selected) return {}
    return {
      onPointerDown(event:PointerEvent<HTMLElement>) {
        event.preventDefault()
        select(id)
        const el=event.currentTarget
        const box=el.getBoundingClientRect()
        el.dataset.x=String(event.clientX-box.left)
        el.dataset.y=String(event.clientY-box.top)
        el.setPointerCapture(event.pointerId)
      },
      onPointerMove(event:PointerEvent<HTMLElement>) {
        const el=event.currentTarget
        if (!el.hasPointerCapture(event.pointerId)) return
        const area=el.closest('.touch-controls')!.getBoundingClientRect()
        update(id,{
          x:clamp((event.clientX-area.left-Number(el.dataset.x))*100/Math.max(1,area.width-el.offsetWidth)),
          y:clamp((event.clientY-area.top-Number(el.dataset.y))*100/Math.max(1,area.height-el.offsetHeight))
        })
      }
    }
  }
  function cancel() {
    setLayout(load())
    select(null)
  }
  return {selected,select,layout,props,drag,finish,cancel,update,reset:()=>setLayout(defaults)}
}

export type Controls = ReturnType<typeof useControlLayout>

export function ControlTools({controls:c}:{controls:Controls}) {
  const id = c.selected
  if (!id) return <button onClick={()=>c.select('stick')}>{t('Edit controls')}</button>
  return <div className="control-tools">
    <select aria-label={t('Edit controls')} value={id} onChange={e=>c.select(e.target.value as Control)}>
      {ids.map(k=><option value={k} key={k}>{t(labels[k])}</option>)}
    </select>
    <input type="range" aria-label={t('Size')} min="70" max="145" step="5" value={c.layout[id].size}
      onChange={e=>c.update(id,{size:Number(e.target.value)})} />
    <output>{c.layout[id].size}%</output>
    <button onClick={c.reset}>{t('Reset')}</button>
    <button onClick={c.finish}>{t('Save')}</button>
  </div>
}
