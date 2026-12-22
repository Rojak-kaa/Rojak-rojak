import { useEffect, useRef, useState } from 'react'

// A phone's short edge stays small in both orientations, including fullscreen.
const phone = '(any-pointer: coarse) and (max-width: 600px), (any-pointer: coarse) and (max-height: 600px)'
const portrait = '(orientation: portrait)'
const needsRotation = () => matchMedia(phone).matches && matchMedia(portrait).matches

export function usePhoneLandscape(active: boolean) {
  const [vertical, setVertical] = useState(needsRotation)
  const [waiting, setWaiting] = useState(false)
  const requested = useRef(false)
  const full = useRef(false)
  const locked = useRef(false)

  useEffect(() => {
    if (!active) {
      setWaiting(false)
      return
    }
    const update = () => setVertical(needsRotation())
    update()
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('resize', update)
      requested.current = false
      if (locked.current) screen.orientation?.unlock?.()
      if (full.current && document.fullscreenElement === document.documentElement)
        void document.exitFullscreen().catch(() => {})
      full.current = locked.current = false
    }
  }, [active])

  // Start from the player's tap. Some mobile browsers only lock in fullscreen.
  async function lock() {
    const orientation = screen.orientation as ScreenOrientation & { lock?: (mode: 'landscape') => Promise<void> }
    if (requested.current) return
    requested.current = true
    try {
      if (!document.fullscreenElement && document.fullscreenEnabled) {
        await document.documentElement.requestFullscreen()
        if (!requested.current) {
          await document.exitFullscreen()
          return
        }
        full.current = true
      }
      if (!orientation?.lock || !matchMedia(phone).matches) return
      await orientation.lock('landscape')
      if (requested.current) locked.current = true
      else orientation.unlock()
    } catch {
      // The portrait screen stays in place until the player physically rotates.
      requested.current = false
    }
  }

  function ready() {
    void lock()
    setWaiting(true)
  }
  return { vertical, waiting, ready, cancel: () => setWaiting(false) }
}
