// Only the deployment build specifies a separate HTTPS game server.
export const backend = import.meta.env.VITE_GAME_SERVER || ''
export const friends = !backend && location.hostname === 'rojak-rojak.appwrite.network'
if (backend && new URL(backend).protocol !== 'https:') throw new Error('HTTPS required')
export const sessionKey = 'kitchen-session:' + backend
export const session = () => backend && sessionStorage.getItem(sessionKey)
