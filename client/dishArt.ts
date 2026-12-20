import { RECIPES } from '../shared/kitchen.mjs'

// A single illustration per recipe, shared by tickets and the Phaser texture cache.
function dish(id: string) {
  const { color, vessel } = RECIPES[id]
  const path = (fill: string, d: string) => '<path fill="' + fill + '" d="' + d + '"/>'
  const oval = (fill: string, x: number, y: number, rx: number, ry: number) =>
    '<ellipse fill="' + fill + '" cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"/>'
  const plate = oval('#a6d9d2',32,39,30,17) + oval('#fffdf2',32,35,30,17)
  const bowl = path('#e75634','M4 31Q8 58 32 58T60 31Z') + oval('#fff5cf',32,31,28,14)
  const egg = oval('#fffcee',22,31,13,10) + oval('#ffb814',22,30,6,6)
  const greens = oval('#85ce57',44,26,8,7) + oval('#e0ed87',48,32,8,7)
  if (vessel === 'cup') {
    const iced = id === 'icedLiangTeh' || id === 'barleyWater'
    return oval('#fff8dd',32,51,26,8) + oval('none',50,33,11,10) +
      path('#fef8df','M9 19H51L47 46Q30 58 13 46Z') + oval(color,30,19,21,9) +
      (iced ? path('#b9f1ff','M15 14L26 11L29 21L18 23ZM33 14H44V23H33Z') :
        path('none','M20 21Q33 13 39 20Q39 24 28 21M26 11Q21 6 26 2M35 10Q31 6 36 2')) +
      path(color,'M12 31Q29 40 49 31L48 38Q30 47 13 38Z')
  }
  switch (id) {
    case 'aisKacang': return bowl + path('#e7fcff','M8 32Q31 -22 56 32Q34 47 8 32Z') +
      path('#ff4e86','M14 22Q32 -10 50 22L42 19L37 30L29 19L23 26L22 18Z') +
      oval('#a32c4e',17,34,6,4) + oval('#ffbc1b',43,35,7,4)
    case 'rotiTissue': return plate + path('#f4b852','M11 42L37 3L51 41Q32 52 11 42Z') + path('#fff2b4','M26 44L37 3L41 42')
    case 'rotiCanai': return plate + oval('#d47632',29,36,21,11) + oval('#ffda83',27,29,21,11) + path('none','M12 31Q20 19 37 27L22 32') + oval('#e95123',49,39,9,6)
    case 'kayaToast': return plate + path('#6c9b41','M8 30L37 18L55 31V39L25 49L8 39Z') + path('#ed993d','M8 29L37 14L56 28L26 41Z') + path('#ffe768','M22 25L34 20L43 26L30 32Z')
    case 'halfBoiledEgg': return bowl + egg + '<g transform="translate(21 4)">'+egg+'</g>'
    case 'rojak': case 'ayamPaprik': return bowl + greens + path(color,'M9 32L14 16L29 20L35 13L46 24L35 39L21 32Z') + path('#ffd24b','M18 32L25 21L35 34Z')
    case 'satay': return plate + [0,12,24].map(x=>'<g transform="translate('+x+' 0)">'+path('#db802f','M6 49L28 10L35 16L18 42L12 39Z')+'</g>').join('')
    case 'laksa': case 'banMee': case 'meeGoreng': case 'charKwayTeow':
      return bowl + oval(color,32,31,24,11) + path('#ffde6b','M13 32Q20 21 29 28T51 27L49 34Q41 42 28 34T15 37Z') +
        path('none','M21 29L51 5M28 30L59 11') + oval('#76b74d',17,24,7,5) + oval('#ff9362',42,35,7,5)
    default: return plate + greens + path('#fff7da','M8 34Q10 9 25 10Q42 10 42 34Q26 43 8 34Z') +
      (id === 'nasiLemak' ? egg : '') + [0,8,16].map(x=>path(color,'M'+(20+x)+' 40l10 -13 8 6 -9 13Z')).join('')
  }
}

export const dishArt = Object.fromEntries(Object.keys(RECIPES).map(id => [id,
  'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 64 64" stroke="#562e24" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">' + dish(id) + '</svg>')
]))
