import { moduleEditsKey } from './useAdminSignOut'

export const mediaLocksKey: InjectionKey<Set<symbol>> = Symbol('active image fields')

// Standalone modules publish independently. History ends at the last successful
// publish so undo cannot accidentally reintroduce archived records or stale IDs.
export function useModuleEdits<T>(model: Ref<T>, saving: Ref<boolean>, countItems = () => Array.isArray(model.value) ? model.value.length : 0) {
  const activity = useAdminActivity()
  const { push } = useAdminToast()
  const live = useAdminLive()
  const mediaLocks = reactive(new Set<symbol>())
  provide(mediaLocksKey, mediaLocks)
  let itemCount = countItems()
  const current = computed(() => JSON.stringify(model.value))
  const baseline = ref(current.value)
  const dirty = computed(() => current.value !== baseline.value)
  const { isAuthenticated } = useSanctumAuth()
  provide(moduleEditsKey, reactive({ dirty, saving }))
  const savedAt = ref<string | null>(null)
  const past = ref<string[]>([])
  const future = ref<string[]>([])
  let restoring: string | undefined
  let typing: Element | null = null
  let lastInput = 0

  watch(current, (value, previous) => {
    const count = countItems()
    const difference = count - itemCount
    itemCount = count
    if (restoring === value) {
      restoring = undefined
      return
    }
    const field = document.activeElement?.closest('textarea,input:not([type=checkbox],[type=radio])') || null
    const now = Date.now()
    if (difference) activity.record(difference > 0 ? 'add' : 'remove')
    else if (!document.activeElement?.matches('input,textarea,select')) activity.record('edit')
    if (!field || field !== typing || now - lastInput > 600) {
      past.value.push(previous)
      if (past.value.length > 30) past.value.shift()
    }
    typing = field
    lastInput = now
    future.value = []
  })

  function travel(from: string[], to: string[]) {
    if (saving.value || !from.length) return
    activity.record(from === past.value ? 'undo' : 'redo')
    typing = null
    to.push(current.value)
    restoring = from.pop()!
    model.value = JSON.parse(restoring)
  }
  const history = reactive({
    canUndo: computed(() => past.value.length > 0),
    canRedo: computed(() => future.value.length > 0),
    undo: () => travel(past.value, future.value),
    redo: () => travel(future.value, past.value),
  })

  function markPublished() {
    baseline.value = current.value
    past.value = []
    future.value = []
    typing = null
    savedAt.value = 'just now'
  }

  function followPublished(keys: string[], read: () => T, paused = () => false) {
    live.attach({
      keys, dirty,
      busy: computed(() => saving.value || paused() || mediaLocks.size > 0),
      replace() {
        const before = current.value
        model.value = read()
        restoring = current.value === before ? undefined : current.value
        itemCount = countItems()
        markPublished()
        savedAt.value = null
      },
    })
  }

  function shortcut(event: KeyboardEvent) {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.defaultPrevented || saving.value) return
    if ((event.target as Element)?.closest('input,textarea,select,[contenteditable]')) return
    if (document.querySelector('dialog[open],.admin-modal-backdrop,.admin-image-gallery-backdrop')) return
    const key = event.key.toLowerCase()
    if (key !== 'z' && key !== 'y') return
    event.preventDefault()
    if (key === 'y' || event.shiftKey) history.redo()
    else history.undo()
  }

  function beforeUnload(event: BeforeUnloadEvent) {
    if (!dirty.value && !saving.value) return
    event.preventDefault()
    event.returnValue = true
  }
  onBeforeRouteLeave(() => {
    if (!isAuthenticated.value) return true
    if (saving.value) return false
    if (!dirty.value) return true
    if (!window.confirm('Leave this module and discard its unpublished changes?')) return false
    activity.record('discard')
    push('Unpublished changes discarded.', 'danger')
    return true
  })
  onMounted(() => {
    window.addEventListener('beforeunload', beforeUnload)
    window.addEventListener('keydown', shortcut)
  })
  onUnmounted(() => {
    window.removeEventListener('beforeunload', beforeUnload)
    window.removeEventListener('keydown', shortcut)
  })
  return { dirty, savedAt, history, markPublished, followPublished }
}
