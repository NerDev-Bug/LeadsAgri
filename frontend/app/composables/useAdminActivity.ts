import type { AdminUser } from '~/types/admin'

type Interaction = 'view' | 'filter' | 'preview' | 'input' | 'select' | 'pin'
  | 'edit' | 'add' | 'remove' | 'undo' | 'redo' | 'restore' | 'discard'
interface Entry { action: Interaction, module: string }

const activityKey: InjectionKey<ReturnType<typeof provideAdminActivity>> = Symbol('admin activity')

export function provideAdminActivity() {
  const client = useSanctumClient()
  const route = useRoute()
  const { user } = useSanctumAuth<AdminUser>()
  const queue: Entry[] = []
  const missed = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let pending = Promise.resolve()
  let mounted = false

  function flush() {
    clearTimeout(timer)
    if (!queue.length) return pending
    const events = queue.splice(0)
    const owner = user.value?.id
    pending = pending.then(async () => {
      if (!owner || owner !== user.value?.id) return
      try {
        await client('/api/admin/activity', {
          method: 'POST', body: { events }, retry: 0, timeout: 2500, keepalive: true,
        })
      }
      catch {
        // Unavailable interaction reporting must not prevent editing or signing out.
        missed.value = true
      }
    })
    return pending
  }

  function record(action: Interaction) {
    if (!mounted || !user.value?.is_admin) return
    const path = route.path.replace(/\/$/, '')
    const module = path === '/admin' ? 'dashboard' : path === '/admin-builder' ? 'builder' : path.split('/').at(-1)
    if (!module || module === 'login') return
    queue.push({ action, module })
    if (queue.length >= 30) void flush()
    else if (queue.length === 1) timer = setTimeout(flush, 450)
  }

  function fieldChanged(event: Event) {
    const field = event.target
    if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) return
    if (field.closest('.activity-log') || ['password', 'hidden', 'file'].includes(field.type)) return
    // Capture the kind of interaction once per committed change, never the value.
    if (field.type === 'search' || field.closest('.admin-table-toolbar,.quick-dialog,.inbox-tools')) record('filter')
    else if (field instanceof HTMLSelectElement || ['radio', 'checkbox'].includes(field.type)) record('select')
    else record('input')
  }

  onMounted(() => {
    mounted = true
    record('view')
    window.addEventListener('pagehide', flush)
  })
  watch(() => route.path, () => record('view'))
  onBeforeUnmount(() => {
    mounted = false
    window.removeEventListener('pagehide', flush)
    void flush()
  })
  const activity = { record, flush, missed, fieldChanged }
  provide(activityKey, activity)
  return activity
}

export function useAdminActivity() {
  return inject(activityKey)!
}
