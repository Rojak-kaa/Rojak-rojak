import { useEffect, useRef } from 'react'
import type { PointerEvent } from 'react'
import { t } from './i18n'
import type { Controls } from './ControlLayout'

export type Direction = { x: number; y: number }

export default function TouchControls({ onDirection, onAction, controls }: {
  controls: Controls
  onDirection: (direction: Direction) => void
  onAction: (action: 'use' | 'work') => void
}) {
  const pointer = useRef<number | null>(null)
  const stick = useRef<HTMLDivElement>(null)
  const notify = useRef(onDirection)
  notify.current = onDirection

  function center() {
    pointer.current = null
    stick.current?.removeAttribute('data-held')
    stick.current?.style.removeProperty('--dx')
    stick.current?.style.removeProperty('--dy')
    notify.current({ x: 0, y: 0 })
  }

  useEffect(() => {
    window.addEventListener('blur', center)
    window.addEventListener('resize', center)
    document.addEventListener('visibilitychange', center)
    return () => {
      window.removeEventListener('blur', center)
      window.removeEventListener('resize', center)
      document.removeEventListener('visibilitychange', center)
      center()
    }
  }, [])

  function steer(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current !== event.pointerId) return
    const pad = event.currentTarget
    const box = pad.getBoundingClientRect()
    const dx = event.clientX - box.left - box.width / 2
    const dy = event.clientY - box.top - box.height / 2
    const distance = Math.hypot(dx, dy)
    const range = box.width * .31
    const scale = range / Math.max(range, distance)
    pad.style.setProperty('--dx', dx * scale + 'px')
    pad.style.setProperty('--dy', dy * scale + 'px')
    // Ignore small resting movements, then scale speed continuously to the rim.
    const speed = Math.max(0, Math.min(1, (distance / range - .12) / .88))
    const factor = distance ? speed / distance : 0
    notify.current({x: dx * factor, y: dy * factor})
  }

  function press(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || pointer.current !== null) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    pointer.current = event.pointerId
    event.currentTarget.dataset.held = 'true'
    steer(event)
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current === event.pointerId) center()
  }

  return <div className="touch-controls" role="group" aria-label={t('On-screen controls')}>
    <div ref={stick} className="chef-stick" role="group" aria-label={t('Move')} {...controls.props('stick')}
      onPointerDown={press} onPointerMove={steer} onPointerUp={release}
      onLostPointerCapture={release} onPointerCancel={release} {...controls.drag('stick')}>
      <span />
    </div>
    <div className="touch-actions">
      <button type="button" {...controls.props('work')} {...controls.drag('work')} onClick={() => !controls.selected && onAction('work')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 10-10m0 0c-3-3 3-10 7-7s-4 11-7 7ZM4 3l6 6M2 6l4 4q2 2 5 0t0-5L8 2m5 11 7 7"/></svg>
        {t('Work')}
      </button>
      <button type="button" {...controls.props('use')} {...controls.drag('use')} onClick={() => !controls.selected && onAction('use')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V4a1.5 1.5 0 0 0-3 0v10l-2-2c-1.6-1.6-3.5.3-2 2l4.5 6Q8 22 12 22h2a7 7 0 0 0 7-7V9a1.5 1.5 0 0 0-3 0v2-5a1.5 1.5 0 0 0-3 0v4-7a1.5 1.5 0 0 0-3 0v7-5a1.5 1.5 0 0 0-3 0"/></svg>
        {t('Use')}
      </button>
    </div>
  </div>
}
