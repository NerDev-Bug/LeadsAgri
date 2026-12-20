import type { AdminUser } from '~/types/admin'
import type { StudioPage } from '~/data/content'
import { siteFocus } from '~/utils/siteFocus'

interface RecoveryCopy {
  state: string
  baseline: string
  view: string
  savedAt: number
}

// Only offer snapshots that can be opened by the current editor.
function readCopy(raw: string): RecoveryCopy {
  const copy: RecoveryCopy = JSON.parse(raw)
  const data = JSON.parse(copy.state)
  const pages: Record<string, StudioPage> = data.studio.pages
  if (typeof copy.baseline !== 'string' || typeof copy.view !== 'string'
    || !Number.isFinite(copy.savedAt) || !Number.isFinite(new Date(copy.savedAt).getTime())
    || !Array.isArray(data.layout) || !Array.isArray(data.slides) || !Array.isArray(data.cards.crops)
    || !Array.isArray(data.cards.tips) || !data.homepage.solutions || !Array.isArray(data.footer.quickLinks)
    || !Array.isArray(data.footer.socials) || !Array.isArray(data.studio.header.nav)
    || !data.studio.theme || !data.studio.footer || !data.studio.textStyles || !pages.home
    || !Object.values(pages).every(page => Array.isArray(page.shapes) && Array.isArray(page.structure)
      && page.structure.every(block => block.id && block.type && block.props))) {
    throw new Error('Incomplete Site Studio draft')
  }
  return copy
}

function studioDraftKey(userId: number) {
  return 'leads:studio-draft:' + (siteFocus.enabled ? 'focus:' : '') + 'v1:' + userId
}

export function useStudioDraft(snapshot: ComputedRef<string>, baseline: Ref<string>, view: Ref<string>) {
  const { user } = useSanctumAuth<AdminUser>()
  const { push } = useAdminToast()
  const recovery = shallowRef<RecoveryCopy | null>(null)
  const checking = ref(true)
  const savedInTab = ref(false)
  let key = ''
  let warned = false
  const client = useSanctumClient()
  let timer: ReturnType<typeof setTimeout> | undefined
  let queue = Promise.resolve()
  let pendingCopy: RecoveryCopy | null | undefined

  function flush() {
    clearTimeout(timer)
    if (pendingCopy === undefined) return
    const copy = pendingCopy
    pendingCopy = undefined
    queue = queue.then(async () => {
      try {
        await client('/api/admin/draft', { method: 'PUT', body: { copy } })
      }
      catch {
        if (!warned) push('Could not sync this draft to the database. Keep this tab open.', 'error')
        warned = true
      }
    })
  }

  function sync(copy: RecoveryCopy | null, immediate = false) {
    pendingCopy = copy
    clearTimeout(timer)
    if (immediate) flush()
    else timer = setTimeout(flush, 700)
  }
  onBeforeUnmount(flush)

  async function checkDraft() {
    if (!user.value?.id) return
    key = studioDraftKey(user.value.id)
    let raw: string | null = null
    try { raw = sessionStorage.getItem(key) }
    catch { /* The database copy is still available. */ }
    if (!raw) {
      try {
        const result = await client<{ copy?: RecoveryCopy }>('/api/admin/draft')
        if (result?.copy && snapshot.value === baseline.value) raw = JSON.stringify(result.copy)
      }
      catch { /* Local draft recovery works offline. */ }
    }
    if (!raw) return
    try {
      const copy = readCopy(raw)
      if (copy.state !== baseline.value) recovery.value = copy
      else discardCopy()
    }
    catch {
      discardCopy()
      push('The saved draft could not be read. Site Studio opened the published version.', 'error')
    }
  }
  onMounted(async () => {
    try { await checkDraft() }
    finally { checking.value = false }
  })

  function discardCopy() {
    recovery.value = null
    savedInTab.value = false
    warned = false
    if (!key) return
    sync(null, true)
    try { sessionStorage.removeItem(key) }
    catch { push('This tab could not clear the old draft.', 'error') }
  }

  function saveDraft(manual = false) {
    if (recovery.value) return
    if (snapshot.value === baseline.value) {
      if (savedInTab.value || warned) discardCopy()
      if (manual) push('No unpublished changes.', 'info')
      return
    }
    try {
      if (!key) throw new Error('No editor account')
      const copy: RecoveryCopy = {
        state: snapshot.value, baseline: baseline.value, view: view.value, savedAt: Date.now(),
      }
      sync(copy, manual)
      sessionStorage.setItem(key, JSON.stringify(copy))
      savedInTab.value = true
      warned = false
      if (manual) push('Draft saved in this tab. Visitors still see the published site.', 'info')
    }
    catch {
      savedInTab.value = false
      if (!warned || manual) push('Draft not saved. Keep this tab open to avoid losing changes.', 'error')
      warned = true
    }
  }

  // When a publish completes, only clear the copy if it matches what was sent.
  watch([snapshot, baseline, view], () => saveDraft())

  async function flushDraft() {
    flush()
    await queue
  }
  return { checking, recovery, savedInTab, saveDraft, discardCopy, flushDraft }
}
