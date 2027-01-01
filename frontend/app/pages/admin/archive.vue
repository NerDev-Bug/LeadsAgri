<script setup lang="ts">
import type { AdminUser } from '~/types/admin'
import { applyContentOverrides, resetContentOverrides } from '~/data/content'
import { errorMessage } from '~/utils/errors'

definePageMeta({ layout: 'admin', middleware: 'admin', alias: '/admin-builder/archive' })
useHead({ title: 'Archive' })

interface ArchiveItem {
  id: number
  module: string
  kind: string
  label: string
  created_at: string
}

const { inBuilder } = useAdminModules()
const live = useAdminLive()
const { user } = useSanctumAuth<AdminUser>()
const client = useSanctumClient()
const { push } = useAdminToast()
const revisions = useState<Record<string, number>>('content-revisions')
const items = ref<ArchiveItem[]>([])
const busy = ref(true)
const error = ref('')
const query = ref('')
const kind = ref('')
const archivedAt = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
})
const kindIcons: Record<string, string> = { Product: 'package', 'News article': 'news', Dealer: 'pin' }
const kinds = computed(() => [...new Set(items.value.map(item => item.kind))].sort())
const matches = computed(() => items.value.filter(item =>
  (!kind.value || kind.value === item.kind)
  && item.label.toLowerCase().includes(query.value.toLowerCase().trim())))
const selected = ref<ArchiveItem>()
const permanent = ref(false)
const confirmation = ref('')
const dialog = useTemplateRef('dialog')

async function load(background = false) {
  if (!background) busy.value = true
  try {
    const all = await client<ArchiveItem[]>('/api/admin/archives', {
      query: { sync: background ? 1 : undefined }, retry: 0, timeout: 10000,
    })
    if (background && (busy.value || selected.value)) return false
    error.value = ''
    items.value = inBuilder.value ? all : all.filter(item => ['products', 'focus:products', 'news', 'dealers'].includes(item.module))
    if (!kinds.value.includes(kind.value)) kind.value = ''
    return true
  }
  catch {
    if (!background) error.value = 'Could not load archived items.'
    return false
  }
  finally {
    if (!background) busy.value = false
  }
}
useLiveRefresh('archive', () => busy.value || !!selected.value, () => load(true))

function choose(item: ArchiveItem, purge = false) {
  selected.value = item
  permanent.value = purge
  confirmation.value = ''
  dialog.value?.showModal()
}

async function submit() {
  if (busy.value || !selected.value) return
  const id = selected.value.id
  const url = '/api/admin/archives/' + id
  busy.value = true
  try {
    if (permanent.value) {
      if (!user.value?.is_superadmin || confirmation.value !== 'DELETE') return
      await client(url, { method: 'DELETE', body: { confirmation: confirmation.value } })
    }
    else {
      await client(url + '/restore', { method: 'POST' })
    }
    items.value = items.value.filter(item => item.id !== id)
    if (!kinds.value.includes(kind.value)) kind.value = ''
    if (permanent.value) push('Archived item permanently deleted.', 'danger')
    else push('Item restored to the website.')
    if (!inBuilder.value) await live.check()
    else if (!permanent.value) {
      try {
        const current = await client<Record<string, unknown>>('/api/content')
        resetContentOverrides()
        applyContentOverrides(current)
        revisions.value = current._revisions as Record<string, number>
      }
      catch { push('The item was restored. The site editor could not retrieve the new version.', 'error') }
    }
  }
  catch (problem) {
    push(errorMessage(problem, 'This action failed. Please try again.'), 'error')
  }
  finally {
    busy.value = false
    dialog.value?.close()
  }
}
onMounted(() => load())
</script>

<template>
  <AdminModuleShell title="Archive" description="Restoring an item makes it visible on the website immediately.">
    <template v-if="inBuilder || error" #actions>
      <button class="admin-btn admin-btn-ghost" :disabled="busy" @click="load()"><AdminIcon name="refresh" :size="15" /> {{ error ? 'Try again' : 'Refresh' }}</button>
    </template>
    <div class="admin-panel">
      <div class="admin-table-toolbar">
        <AdminSearchField v-model="query" label="Search archive" placeholder="Search by name or title" />
        <label class="admin-field">
          <span class="admin-label">Content type</span>
          <select v-model="kind" class="admin-select">
            <option value="">All types</option>
            <option v-for="type in kinds" :key="type">{{ type }}</option>
          </select>
        </label>
        <div v-if="!error" class="result-info">
          <span role="status">{{ busy ? 'Loading…' : matches.length + ' of ' + items.length + (items.length === 1 ? ' archived item' : ' archived items') }}</span>
          <button v-if="query || kind" type="button" @click="query = kind = ''">Clear filters</button>
        </div>
      </div>
      <p v-if="error" class="admin-empty" role="alert">{{ error }}</p>
      <AdminLoadingRows v-else-if="busy && !items.length" />
      <div v-else-if="!matches.length" class="archive-empty" role="status">
        <AdminIcon :name="items.length ? 'search' : 'archive'" :size="28" />
        <strong>{{ busy ? 'Loading archive…' : items.length ? 'No matching items' : 'The archive is empty' }}</strong>
        <p v-if="!busy">{{ items.length ? 'Try another name or content type.' : 'Archived items appear here once you publish your changes.' }}</p>
      </div>
      <table v-else class="admin-table">
        <thead>
          <tr><th>Archived item</th><th>Archived on</th><th>Actions</th></tr>
        </thead>
        <tbody>
          <tr v-for="item in matches" :key="item.id" class="archive-row">
            <td>
              <div class="archive-label">
                <span class="admin-master-thumb" :data-module="kindIcons[item.kind] || 'archive'">
                  <AdminIcon :name="kindIcons[item.kind] || 'archive'" :size="18" />
                </span>
                <div><strong>{{ item.label }}</strong><small>{{ item.kind }}</small></div>
              </div>
            </td>
            <td><time :datetime="item.created_at"><span>Archived </span>{{ archivedAt.format(new Date(item.created_at)) }} PHT</time></td>
            <td>
              <div class="row-actions">
                <button class="admin-btn admin-btn-soft admin-btn-sm" :disabled="busy" @click="choose(item)">
                  <AdminIcon name="undo" :size="15" /> Restore
                </button>
                <button v-if="user?.is_superadmin" class="admin-btn admin-btn-danger admin-btn-sm" :disabled="busy" @click="choose(item, true)">
                  <AdminIcon name="trash" :size="15" /> Delete permanently
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <dialog ref="dialog" class="archive-dialog" aria-labelledby="archive-title" @close="selected = undefined" @cancel="busy && $event.preventDefault()">
      <form @submit.prevent="submit">
        <h2 id="archive-title">{{ permanent ? 'Permanently delete' : 'Restore' }} “{{ selected?.label }}”?</h2>
        <label v-if="permanent" class="admin-field">
          <span>This cannot be undone. Type <strong>DELETE</strong> to confirm.</span>
          <input v-model="confirmation" class="admin-input" autocomplete="off" required>
        </label>
        <p v-else>Visitors will see the restored item immediately.</p>
        <div class="archive-actions">
          <button type="button" class="admin-btn admin-btn-ghost" :disabled="busy" @click="dialog?.close()">Cancel</button>
          <button type="submit" class="admin-btn" :class="permanent ? 'admin-btn-danger' : 'admin-btn-primary'"
            :disabled="busy || (permanent && confirmation !== 'DELETE')">
            {{ permanent ? 'Delete permanently' : 'Restore item' }}
          </button>
        </div>
      </form>
    </dialog>
  </AdminModuleShell>
</template>

<style scoped>
.admin-table-toolbar { display: grid; grid-template-columns: minmax(0,2fr) minmax(200px,1fr); }
.result-info { grid-column: 1/-1; }
.archive-actions,.archive-label { display: flex; align-items: center; gap: 12px; }
.archive-actions { flex-wrap: wrap; }
.archive-label { overflow-wrap: anywhere; }
.archive-label small { display: block; margin-top: 4px; color: var(--ag-muted); }
.admin-master-thumb { color: var(--accent); background: var(--tint); border: none; }
.archive-row time { font-size: 13px; color: var(--ag-muted); }
.archive-row time span { display: none; }
.archive-empty { display: grid; justify-items: center; text-align: center; padding: 48px 16px; color: var(--ag-muted); gap: 8px; }
.archive-empty strong { color: var(--ag-ink); font-weight: 650; font-size: 17px; }
.archive-empty p { margin: 0; }
@media(max-width:900px) {
  .admin-table { min-width: 0; }
  .admin-table thead { display: none; }
  .admin-table,.admin-table tbody { display: block; }
  .archive-row { display: grid; grid-template-columns: minmax(0,1fr) auto; gap: 7px 15px; padding: 16px; }
  .archive-row + .archive-row { border-top: 1px solid var(--ag-line); }
  .admin-table tbody .archive-row td { padding: 0; border: 0; }
  .archive-row time { font-size: 12px; }
  .archive-row time span { display: inline; }
  .archive-row td:last-child { grid-column: 2; grid-row: 1/3; align-self: center; }
}
@media(max-width:670px) {
  .admin-table-toolbar { grid-template-columns: minmax(0,1fr); }
  .archive-row { grid-template-columns: minmax(0,1fr); padding: 13px; }
  .archive-row td:last-child { grid-area: auto; margin-top: 4px; }
  .archive-row .row-actions { justify-content: start; flex-wrap: wrap; }
  .archive-row .admin-btn { padding-inline: 7px; gap: 5px; }
}
.archive-dialog { margin: auto; border: 0; width: min(440px, 94vw); border-radius: 18px; background: white; padding: 24px; }
.archive-dialog::backdrop { background: #002e2177; }
.archive-dialog form { display: grid; gap: 20px; }
.archive-dialog h2 { color: var(--ag-deep); font-size: 20px; font-weight: 700; overflow-wrap: anywhere; }
.archive-dialog .archive-actions { justify-content: end; }
</style>
