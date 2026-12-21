import { useEffect, useRef } from 'react'
import { t } from './i18n'

type Props = {
  image: string
  clock: string | null
  team: boolean
  stay: () => void
  leave: () => void
}

export default function LeaveKitchen({ image, clock, team, stay, leave }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    return () => panel.close()
  }, [])

  return <dialog ref={dialog} className="dialog leave-kitchen" aria-labelledby="leave-title"
    aria-describedby="leave-description" onCancel={stay}>
    <div className="leave-scene" style={{ backgroundImage: `url("${image}")` }}>
      <button className="icon-btn" aria-label={t('Close')} onClick={stay}>×</button>
      {clock && <span role="timer">◷ {clock}</span>}
    </div>
    <div className="leave-copy">
      <h2 id="leave-title">{t('Return to town?')}</h2>
      <p id="leave-description">{t(!clock ? 'Leaving will end this training session.' :
        team ? 'Your team will keep cooking without you.' : 'Leaving will end this round. You keep the coins you earned.')}</p>
      <div className="leave-options">
        <button className="button primary" autoFocus onClick={stay}>{t('Keep cooking')}</button>
        <button className="button secondary" onClick={leave}>{t('Return to town')}</button>
      </div>
    </div>
  </dialog>
}
