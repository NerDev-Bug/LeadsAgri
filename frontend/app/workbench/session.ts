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
    const a = before as Record<string, unknown>
    const b = after as Record<string, unknown>
    if (Array.isArray(a) === Array.isArray(b) && (!Array.isArray(a) || a.length === b.length)) {
      // Both inputs are plain JSON. Reuse the traversal path and copy it only
      // for actual edits, instead of serializing every subtree to compare it.
      for (const key of Object.keys(a)) {
        path.push(key)
        changes(a[key], Object.hasOwn(b, key) ? b[key] : undefined, path, out)
        path.pop()
      }
      for (const key of Object.keys(b)) {
        if (!Object.hasOwn(a, key)) out.push({ path: [...path, key], before: undefined, after: b[key] })
      }
      return
    }
  }
  out.push({ path: path.slice(), before, after })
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
  const activity = useAdminActivity()
  const site = ref(readSite())
  const { pending: loadingCovers, failed: failedCover } = provideReelThumbnails(() => site.value.studio.pages.home.fields)
  const pageId = ref('home')
  const snapshot = computed(() => JSON.stringify(site.value))
  // One immutable copy per revision for history, preview frames and publishing.
  const parsed = computed<Site>(() => JSON.parse(snapshot.value))
  const previewPayload = computed(() => markRaw(records(parsed.value)))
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
  let previous = parsed.value
  let description = ''
  function command(label: string, mutate: () => void) {
    commit()
    description = label
    mutate()
    commit()
  }
  function commit() {
    if (parsed.value !== previous) resolveInstances(site.value.studio)
    const current = parsed.value
    if (current === previous) { description = ''; return }
    const edits: Change[] = []
    changes(previous, current, [], edits)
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
        if (description === 'Restore draft') activity.record('restore')
        else if (description || !field) activity.record('edit')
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
    activity.record(step < 0 ? 'undo' : 'redo')
    replay(site.value, entry, step < 0)
    cursor.value += step
    previous = parsed.value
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
    if (loadingCovers.value) return push('Wait for the reel thumbnail to finish loading.', 'info')
    if (failedCover.value >= 0) return push('Choose a thumbnail or keep the current image for Real Farmers reel ' + (failedCover.value + 1) + '.', 'error')
    const submitted = snapshot.value
    const payload = previewPayload.value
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
  return { site, pageId, snapshot, previewPayload, baseline, dirty, checking, recovery, flushDraft, restore, saveDraft, discardCopy, savedInTab,
    journal, cursor, travel, command, saving, loadingCovers, publish, published }
}
