import { useState } from 'react'
import { FINISH, INGREDIENTS, RECIPES } from '../shared/kitchen.mjs'
import type { Recipe } from '../shared/kitchen.mjs'
import type { Player, Room } from './model'
import { t } from './i18n'

export function isRoti(id: string) {
  return RECIPES[id].ingredients.includes('dough')
}

// A shared grill can only make one roti at a time. Follow the actual batch
// before suggesting ingredients for the next ticket.
export function rotiGuide(room: Room, chef: Player | undefined, touch: boolean, preferredOrder?: number) {
  const game = room.game
  const grill = game?.stations.grill
  if (!game || !grill || !chef) return
  const held = chef.item
  const orders = game.orders.filter(o => o.accepted && isRoti(o.recipe))
    .sort((a,b) => Number(b.id === preferredOrder) - Number(a.id === preferredOrder))
  const order = orders.find(o => held?.kind === 'dish' && held.name === o.recipe)
    ?? orders.find(o => grill.recipe === o.recipe)
    ?? orders.find(o => grill.ingredients.length && grill.ingredients.every(id => RECIPES[o.recipe].ingredients.includes(id)))
    ?? orders[0]
  if (!order) return
  const use = touch ? t('Use') : 'E'
  const work = touch ? t('Work') : 'Space'
  const hint = (target: string, action: string, key = use) =>
    ({ order: order.id, target, text: key ? action + ' · ' + key : action })
  if (held?.kind === 'dish' && held.name === order.recipe) return hint('serve', t('SERVE'))
  if (grill.status === 'burned') return hint('grill', t('Clear grill'), work)
  if (grill.recipe && grill.recipe !== order.recipe) return
  if (grill.status === 'firstSide') return hint('grill', t('Wait for Flip'), '')
  if (grill.status === 'finish') return hint('grill', t('Flip') + ' · ' + t('GRILL'), work)
  if (grill.status === 'cooking' || grill.status === 'cooked') {
    if (!held) return game.clean ? hint('plates', t('PLATES')) : hint('dirty', t('Wash a plate first'), '')
    if (held.kind !== 'plate') return
    return grill.status === 'cooking' ? hint('grill', t('Wait until ready'), '') : hint('grill', t('Collect at grill'))
  }
  const ingredients = RECIPES[order.recipe].ingredients
  if (grill.ingredients.some(id => !ingredients.includes(id))) return held ? undefined : hint('grill', t('Remove extra ingredient'))
  const missing = ingredients.filter(id => !grill.ingredients.includes(id))
  if (!missing.length) return hint('grill', t('Start grilling'), work)
  if (held?.name && missing.includes(held.name)) return hint('grill', t(INGREDIENTS[held.name].name) + ' → ' + t('GRILL'))
  if (!held) return hint(missing[0], t('Pick up') + ' ' + t(INGREDIENTS[missing[0]].name))
}

const stations: Record<string, string> = { grill: 'GRILL', pot: 'STOVE', mix: 'MIX', shave: 'ICE STATION' }

export function RecipeHelp({ id, recipe, touch }: { id: string; recipe: Recipe; touch: boolean }) {
  const [open, setOpen] = useState(false)
  const use = touch ? t('Use') : 'E'
  const work = touch ? t('Work') : 'Space'
  const station = t(stations[recipe.station])
  const coffee = id === 'blackCoffee' || id === 'whiteCoffee'
  return <div className="recipe-help">
    <button type="button" aria-expanded={open} onClick={event => {
      setOpen(!open)
      if (event.detail) event.currentTarget.blur()
    }}>{t(open ? 'Hide recipe' : 'View recipe')} {open ? '▴' : '▾'}</button>
    {open && <ol>
      {recipe.ingredients.map(name => {
        const prep = name === 'crushedIce' ? 'CRUSH' : name === 'roastedChicken' ? 'OVEN' :
          name === 'bilis' ? 'FRYER' : INGREDIENTS[name].chop ? 'CHOP' : ''
        const raw = name === 'crushedIce' ? 'ice' : name === 'roastedChicken' ? 'chicken' : name
        return <li key={name}>{t(INGREDIENTS[raw].name)} <kbd>{use}</kbd> →
          {prep && <> {t(prep)} <kbd>{use}</kbd> <kbd>{work}{name === 'crushedIce' && ' ×3'}</kbd> <kbd>{use}</kbd> →</>}
          {' '}{station} <kbd>{use}</kbd></li>
      })}
      <li>{t('Start cooking')} · {station} <kbd>{work}</kbd></li>
      {coffee && <li>{t('CUPS')} <kbd>{use}</kbd></li>}
      {FINISH[id] && <li>{t('When prompted')} · {t(FINISH[id]!)} <kbd>{work}{id === 'tehTarik' && ' ×3'}</kbd></li>}
      <li>{t('Wait until ready')}. {!coffee && <>{t(recipe.vessel === 'cup' ? 'CUPS' : 'PLATES')} <kbd>{use}</kbd> → </>}
        {station} <kbd>{use}</kbd> → {t('SERVE')} <kbd>{use}</kbd></li>
    </ol>}
  </div>
}
