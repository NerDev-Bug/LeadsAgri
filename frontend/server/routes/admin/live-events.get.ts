import { stat } from 'node:fs/promises'
import { unwatchFile, watchFile } from 'node:fs'
import { resolve } from 'node:path'

// Hold the connection in Node so PHP workers remain available for API calls.
// Only a wake-up signal crosses this stream. All reads go through Sanctum.
export default defineEventHandler(async (event) => {
  const cookie = getRequestHeader(event, 'cookie')
  const referer = getRequestHeader(event, 'referer')
  if (!cookie || !referer || getRequestHeader(event, 'sec-fetch-site') === 'cross-site') {
    throw createError({ statusCode: 401 })
  }

  const config = useRuntimeConfig(event)
  const auth = await fetch(new URL('/api/user', config.public.apiBase), {
    headers: { cookie, referer, accept: 'application/json' },
    signal: AbortSignal.timeout(5000), redirect: 'error',
  })
  if (!auth.ok || !(await auth.json()).is_admin) throw createError({ statusCode: 403 })

  const path = resolve(config.adminSignal || '../backend/storage/framework/admin-live.signal')
  if (!await stat(path).then(file => file.isFile(), () => false)) {
    // A split deployment can use the revision API without shared storage.
    return sendNoContent(event)
  }
  if (event.node.res.destroyed) return
  const stream = createEventStream(event)
  const changed = () => { void stream.push('change') }
  watchFile(path, { interval: 250, persistent: false }, changed)
  const heartbeat = setInterval(() => { void stream.push('ping') }, 15000)
  const renew = setTimeout(() => { void stream.close() }, 300000)
  event.node.res.once('close', () => {
    unwatchFile(path, changed)
    clearInterval(heartbeat)
    clearTimeout(renew)
  })
  changed()
  return stream.send()
})
