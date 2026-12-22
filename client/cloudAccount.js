import { Account, Client, ID } from 'appwrite'
import { AYU_OUTFIT, lockSignatureOutfit } from '../shared/profile.mjs'
import { coinsPerDish, furniture, upgrades, newHome } from '../shared/home.mjs'
import { layoutChanged, validPlan } from '../shared/kitchen.mjs'

const account = new Account(new Client().setEndpoint('https://sgp.cloud.appwrite.io/v1').setProject('rojak-rojak'))
let profile, writes = Promise.resolve()
export const currentChef = () => profile

function save(next) {
  profile = structuredClone(next)
  writes = writes.catch(() => {}).then(() => account.updatePrefs({prefs: {chef: next}}))
  return writes.then(() => structuredClone(next))
}

export async function cloudAccount(path, method, data) {
  if (path === 'logout') {
    await writes.catch(() => {})
    await account.deleteSession({sessionId:'current'})
    profile = null
    return
  }
  if (path === 'register' || path === 'login') {
    const {username,password,name,language} = data
    if (!/^[a-z0-9_-]{3,24}$/i.test(username)) throw Error('Check your username.')
    const email = username.toLowerCase() + '@players.rojak-rojak.invalid'
    if (path === 'register') await account.create({userId:ID.unique(),email,password,name})
    await account.createEmailPasswordSession({email,password})
    const user = await account.get()
    return save(user.prefs.chef ?? {id:user.$id, username, name:user.name, language, outfit:AYU_OUTFIT,
      coins:0, served:0, totalScore:0, rounds:0, gear:{knife:0,pan:0}, layouts:{}, edits:0,
      home:newHome, owned:[], outfitConfigured:false})
  }
  if (path === 'me' && method === 'GET') {
    if (!profile) {
      try { profile = (await account.get()).prefs.chef }
      catch (err) { if (err.code !== 401) throw err }
    }
    return structuredClone(profile ?? null)
  }
  const next = structuredClone(profile)
  if (path === 'buy') {
    const {item,level} = data
    const price = upgrades[item] ? upgrades[item].prices[next.gear[item]] : furniture[item]?.price
    if (!price || price > next.coins || next.owned.includes(item)) throw Error('Purchase unavailable.')
    if (upgrades[item]) next.gear[item]++
    else next.owned.push(item)
    next.coins -= price
  } else if (path === 'layout') {
    const {shop,plan,buy} = data
    if (!validPlan(shop,plan) || !layoutChanged(shop,next.layouts[shop],plan) ||
      buy !== !next.edits || (buy && next.coins < 50)) throw Error('Purchase unavailable.')
    if (buy) { next.coins -= 50; next.edits = 3 }
    next.edits--
    next.layouts[shop] = plan
  } else if (path === 'me' && method === 'PATCH') {
    Object.assign(next,{name:data.name,language:data.language,home:data.home,
      outfit:lockSignatureOutfit(data.outfit),outfitConfigured:true})
  }
  return save(next)
}

export function earn(orders,served,score) {
  if (!profile) return
  return save({...profile,coins:profile.coins+orders*coinsPerDish,served:profile.served+served,
    rounds:profile.rounds+Number(score!==undefined),totalScore:profile.totalScore+(score??0)})
}
