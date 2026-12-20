import { clone } from '~/utils/clone'
import { errorMessage, isConflict } from '~/utils/errors'
import { readSite, records, validate, type Site } from './document'
import { resolveInstances } from './components'

// The journal keeps property changes. An array edit replaces only that list
// so insertions, deletions and reorders can be replayed in either direction.
interface Change { path: string[], before: unknown, after: unknown }
interface Entry { changes: Change[], page: string, label: string }

function changes(before: unknown, after: unknown, path: string[], out: Change[]) {
  if (before === after) return
  if (before && after && typeof before === 'object' && typeof after === 'object') {
    if (JSON.stringify(before) === JSON.stringify(after)) return
    const a = before as Record<string, unknown>
    const b = after as Record<string, unknown>
    if (Array.isArray(a) === Array.isArray(b) && (!Array.isArray(a) || a.length === b.length)) {
      for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) changes(a[key], b[key], [...path, key], out)
      return
    }
  }
  out.push({ path, before, after })
}
function replay(site: Site, entry: Entry, reverse: boolean) {
  for (const change of entry.changes) {
    const path = change.path.slice()
    const property = path.pop()!
    let target = site as unknown as Record<string, unknown>
    for (const key of path) target = target[key] as Record<string, unknown>
    const value = reverse ? change.before : change.after
    if (value === undefined) delete target[property]
    else target[property] = clone(value)
  }
}

export function useSession() {
  const site = ref(readSite())
  const pageId = ref('home')
  const snapshot = computed(() => JSON.stringify(site.value))
  const baseline = ref(snapshot.value)
  const dirty = computed(() => snapshot.value !== baseline.value)
  const { checking, recovery, flushDraft, saveDraft, savedInTab, discardCopy } = useStudioDraft(snapshot, baseline, pageId)
  const { saveMany, saving } = useAdminContent()
  const { push } = useAdminToast()
  const journal = shallowRef<Entry[]>([])
  const cursor = ref(0)
  const published = ref(false)
  let lastField: Element | null = null
  let lastTime = 0
  let previous = snapshot.value
  let description = ''
  function command(label: string, mutate: () => void) {
    commit()
    description = label
    mutate()
    commit()
  }
  function commit() {
    if (snapshot.value !== previous) resolveInstances(site.value.studio)
    const current = snapshot.value
    if (current === previous) { description = ''; return }
    const edits: Change[] = []
    changes(JSON.parse(previous), JSON.parse(current), [], edits)
    previous = current
    const field = import.meta.client && document.activeElement?.matches('input,textarea') ? document.activeElement : null
    const now = Date.now()
    const entries = journal.value.slice(0, cursor.value)
    const last = entries.at(-1)
    if (edits.length) {
      if (!description && field && field === lastField && now - lastTime < 850 && last?.changes.length === 1 &&
          edits.length === 1 && JSON.stringify(last.changes[0]!.path) === JSON.stringify(edits[0]!.path)) {
        last.changes[0]!.after = edits[0]!.after
      } else {
        entries.push({ changes: edits, page: pageId.value, label: description || 'Edit ' + edits[0]!.path.at(-1) })
      }
      journal.value = entries.slice(-100)
      cursor.value = journal.value.length
    }
    lastTime = now
    lastField = description ? null : field
    description = ''
  }
  watch(snapshot, commit)
  function travel(step: -1 | 1) {
    commit()
    const entry = journal.value[cursor.value + (step < 0 ? -1 : 0)]
    if (!entry) return
    replay(site.value, entry, step < 0)
    cursor.value += step
    previous = snapshot.value
    lastField = null
    if (!site.value.studio.pages[pageId.value]) pageId.value = 'home'
    else if (site.value.studio.pages[entry.page]) pageId.value = entry.page
  }
  function restore() {
    const saved = recovery.value
    if (!saved) return
    recovery.value = null
    command('Restore draft', () => {
      site.value = JSON.parse(saved.state)
      pageId.value = Object.hasOwn(site.value.studio.pages, saved.view) ? saved.view : 'home'
    })
  }
  async function publish() {
    if (!dirty.value || recovery.value || saving.value) return
    commit()
    const problem = validate(site.value)
    if (problem) return push(problem, 'error')
    const submitted = snapshot.value
    const payload = records(JSON.parse(submitted))
    const original: Record<string, unknown> = records(JSON.parse(baseline.value))
    const entries = Object.entries(payload).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(original[key]))
    try {
      if (entries.length) await saveMany(entries.map(([key, value]) => ({ key, value })))
      baseline.value = submitted
      published.value = true
      lastField = null
      push(dirty.value ? 'Published. Your newer edits are still in the draft.' : 'Published just now')
    } catch (error) {
      push(isConflict(error) ? 'Another editor published changes. Reload and review your draft before publishing.' :
        errorMessage(error, 'Unable to publish. Your changes are still here.'), 'error')
    }
  }
  const { isAuthenticated } = useSanctumAuth()
  onBeforeRouteLeave(() => !isAuthenticated.value || !dirty.value || window.confirm(savedInTab.value ? 'Leave with unpublished changes? Your draft is saved in this tab.' : 'Leave without saving your changes?'))
  function guard(event: BeforeUnloadEvent) {
    if (!dirty.value) return
    event.preventDefault()
    event.returnValue = true
  }
  onMounted(() => window.addEventListener('beforeunload', guard))
  onUnmounted(() => window.removeEventListener('beforeunload', guard))
  return { site, pageId, snapshot, baseline, dirty, checking, recovery, flushDraft, restore, saveDraft, discardCopy, savedInTab,
    journal, cursor, travel, command, saving, publish, published }
}
