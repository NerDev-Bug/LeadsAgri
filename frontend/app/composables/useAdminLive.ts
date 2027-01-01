import { applyContentOverrides } from '~/data/content'
import type { AdminUser } from '~/types/admin'

interface LiveState {
  revisions: Record<string, number>
  activity: number
  archive: string
  tools: number
  inbox?: string
  arrivals?: { inquiries: number, subscriptions: number }
  unread?: number
}
interface Editor {
  keys: string[]
  dirty: Ref<boolean>
  busy: Ref<boolean>
  replace: () => void
}
type Changes = Record<string, unknown> & { _revisions: Record<string, number> }
const liveKey: InjectionKey<ReturnType<typeof provideAdminLive>> = Symbol('admin updates')

// The public content cache and the revision used for publishing must advance
// together. Stage remote changes while the editor owns an unpublished draft.
function contentQueue() {
  const revisions = useState<Record<string, number>>('content-revisions', () => ({}))
  const editor = shallowRef<Editor>()
  const pending = new Map<string, { revision: number, data: Record<string, unknown> }>()
  const waiting = ref(false)
  const busy = computed(() => editor.value?.busy.value ?? false)
  const dirty = computed(() => editor.value?.dirty.value ?? false)

  function apply(discard = false) {
    const updates: Record<string, unknown> = {}
    let replace = false
    for (const [key, change] of pending) {
      const active = editor.value?.keys.includes(key)
      if (change.revision > (revisions.value[key] ?? 0)) {
        if (active && (busy.value || (dirty.value && !discard))) continue
        if (active) replace = true
        Object.assign(updates, change.data)
        revisions.value[key] = change.revision
      }
      pending.delete(key)
    }
    if (Object.keys(updates).length) applyContentOverrides(updates)
    if (replace) editor.value?.replace()
    waiting.value = pending.size > 0
  }

  function stage(changes: Changes) {
    for (const [key, revision] of Object.entries(changes._revisions)) {
      const data: Record<string, unknown> = { [key]: changes[key] }
      if (key === 'products') {
        data.cropNotes = changes.cropNotes
        data.references = changes.references
      }
      pending.set(key, { revision, data })
    }
    apply()
  }
  function missing(latest: LiveState['revisions']) {
    return Object.keys(latest).filter(key =>
      latest[key]! > Math.max(revisions.value[key] ?? 0, pending.get(key)?.revision ?? 0))
  }
  function attach(form: Editor) {
    editor.value = form
    onScopeDispose(() => {
      if (editor.value === form) editor.value = undefined
    })
  }
  watch([editor, busy, dirty], () => apply(), { flush: 'post' })
  return { stage, missing, attach, waiting, busy, discard: () => apply(true) }
}

export function provideAdminLive() {
  const client = useSanctumClient()
  const { user } = useSanctumAuth<AdminUser>()
  const route = useRoute()
  const enabled = computed(() => !!user.value?.is_admin && /^\/admin(?:\/|$)/.test(route.path))
  const state = shallowRef<LiveState>()
  const content = contentQueue()
  const connected = ref(false)
  const unavailable = ref(false)
  const { push } = useAdminToast()
  watch(() => state.value?.arrivals, (latest, previous) => {
    if (!latest || !previous || !enabled.value) return
    if (latest.inquiries > previous.inquiries) push('New inquiry received.', 'info', 7000, 'inquiries')
    if (latest.subscriptions > previous.subscriptions) push('New newsletter subscriber.', 'info', 7000, 'subscriptions')
  })
  watch(unavailable, offline => {
    if (!enabled.value || document.hidden) return
    if (offline) push('Live updates paused. Reconnecting automatically.', 'error')
    else push('Updates are back online.')
  })
  let source: EventSource | undefined
  let timer: ReturnType<typeof setTimeout>
  let reconnect: ReturnType<typeof setTimeout>
  let watchdog: ReturnType<typeof setTimeout>
  let active = false
  let request: AbortController | undefined
  let again = false
  let failures = 0

  function schedule(ms: number) {
    clearTimeout(timer)
    if (active) timer = setTimeout(check, ms)
  }
  async function check() {
    if (!active) return
    if (request) {
      again = true
      return
    }
    const controller = new AbortController()
    request = controller
    const options = { signal: controller.signal, retry: 0, timeout: 10000 }
    try {
      const data = await client<LiveState>('/api/admin/live', options)
      if (controller.signal.aborted || !data?.revisions) return
      state.value = data
      const keys = content.missing(data.revisions)
      if (keys.length) {
        const changes = await client<Changes>('/api/admin/live/content', { ...options, query: { 'keys[]': keys } })
        if (!controller.signal.aborted) content.stage(changes)
      }
      failures = 0
      unavailable.value = false
    }
    catch {
      if (!controller.signal.aborted) {
        failures++
        unavailable.value = true
      }
    }
    finally {
      if (request === controller) {
        request = undefined
        schedule(failures ? Math.min(30000, 2000 * 2 ** failures) : again ? 100 : connected.value ? 30000 : 3000)
        again = false
      }
    }
  }

  function connect() {
    if (!active || source || !window.EventSource) return
    const stream = new EventSource('/admin/live-events')
    source = stream
    function lost() {
      if (source !== stream) return
      stream.close()
      clearTimeout(watchdog)
      source = undefined
      const retry = connected.value ? 1000 : 30000
      connected.value = false
      schedule(250)
      reconnect = setTimeout(connect, retry)
    }
    watchdog = setTimeout(lost, 10000)
    stream.onmessage = event => {
      if (source !== stream) return
      clearTimeout(watchdog)
      watchdog = setTimeout(lost, 35000)
      connected.value = true
      if (event.data === 'change') schedule(80)
    }
    stream.onerror = lost
  }
  function stop() {
    active = false
    clearTimeout(timer)
    clearTimeout(watchdog)
    clearTimeout(reconnect)
    source?.close()
    source = undefined
    connected.value = false
    request?.abort()
    request = undefined
    again = false
  }
  function resume() {
    if (!enabled.value || document.hidden || !navigator.onLine) {
      stop()
      unavailable.value = !navigator.onLine
      return
    }
    active = true
    connect()
    schedule(0)
  }
  onMounted(() => {
    resume()
    document.addEventListener('visibilitychange', resume)
    window.addEventListener('online', resume)
    window.addEventListener('offline', resume)
    window.addEventListener('focus', resume)
    window.addEventListener('pageshow', resume)
    window.addEventListener('pagehide', stop)
    watch(enabled, resume)
  })
  onBeforeUnmount(() => {
    stop()
    document.removeEventListener('visibilitychange', resume)
    window.removeEventListener('online', resume)
    window.removeEventListener('offline', resume)
    window.removeEventListener('focus', resume)
    window.removeEventListener('pageshow', resume)
    window.removeEventListener('pagehide', stop)
  })
  const live = { state, connected, unavailable, check, attach: content.attach,
    waiting: content.waiting, busy: content.busy, discard: content.discard }
  provide(liveKey, live)
  return live
}

export function useAdminLive() {
  return inject(liveKey)!
}

// Queue a missed update until a dialog closes or the current write finishes.
// A failed background read is retried on the next successful revision check.
export function useLiveRefresh(topic: 'activity' | 'inbox' | 'archive' | 'tools',
  blocked: () => boolean, reload: () => Promise<boolean>) {
  const { state } = useAdminLive()
  let seen = state.value?.[topic]
  let failed: LiveState | undefined
  let running = false
  let disposed = false
  onScopeDispose(() => { disposed = true })
  watch([state, blocked], async () => {
    if (running) return
    running = true
    try {
      // Another publish may arrive while this read is still in flight.
      while (!disposed && !blocked()) {
        const snapshot = state.value
        const version = snapshot?.[topic]
        if (version === undefined || version === seen || snapshot === failed) break
        if (!await reload()) {
          failed = snapshot
          break
        }
        failed = undefined
        seen = version
      }
    }
    finally { running = false }
  })
}
