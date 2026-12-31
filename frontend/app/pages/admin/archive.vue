<script setup lang="ts">
import type { AdminUser } from '~/types/admin'
import { applyContentOverrides, resetContentOverrides } from '~/data/content'
import { errorMessage } from '~/utils/errors'

definePageMeta({ layout: 'admin', middleware: 'admin', alias: '/admin-builder/archive' })
useHead({ title: 'Archive | LEADS Agri Admin' })

interface ArchiveItem {
  id: number
  module: string
  kind: string
  label: string
  created_at: string
}

const { inBuilder } = useAdminModules()
const { user } = useSanctumAuth<AdminUser>()
const client = useSanctumClient()
const { push } = useAdminToast()
const revisions = useState<Record<string, number>>('content-revisions')
const items = ref<ArchiveItem[]>([])
const busy = ref(false)
const error = ref('')
const query = ref('')
const kind = ref('')
const kinds = computed(() => [...new Set(items.value.map(item => item.kind))].sort())
const matches = computed(() => items.value.filter(item =>
  (!kind.value || kind.value === item.kind)
  && item.label.toLowerCase().includes(query.value.toLowerCase().trim())))
const selected = ref<ArchiveItem>()
const permanent = ref(false)
const confirmation = ref('')
const dialog = useTemplateRef('dialog')

async function load() {
  busy.value = true
  error.value = ''
  try {
    const all = await client<ArchiveItem[]>('/api/admin/archives')
    items.value = inBuilder.value ? all : all.filter(item => ['products', 'focus:products', 'news', 'dealers'].includes(item.module))
  }
  catch {
    error.value = 'Could not load archived items.'
  }
  finally {
    busy.value = false
  }
}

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
    push(permanent.value ? 'Archived item permanently deleted.' : 'Item restored to the website.')
    if (!permanent.value) {
      try {
        const current = await client<Record<string, unknown>>('/api/content')
        resetContentOverrides()
        applyContentOverrides(current)
        revisions.value = current._revisions as Record<string, number>
      }
      catch { window.location.reload() }
    }
  }
  catch (problem) {
    push(errorMessage(problem, 'This action failed. Refresh the archive and try again.'), 'error')
  }
  finally {
    busy.value = false
    dialog.value?.close()
  }
}
onMounted(load)
</script>

<template>
  <AdminModuleShell title="Archive" description="Restore published items to the live website. Only a superadmin can permanently delete an archived item.">
    <template #actions>
      <button class="admin-btn admin-btn-ghost" :disabled="busy" @click="load"><AdminIcon name="refresh" :size="15" /> Refresh</button>
    </template>
    <div class="admin-panel">
      <div class="admin-table-toolbar">
        <label class="admin-field grow">
          <span class="admin-label">Search archive</span>
          <input v-model="query" class="admin-input" type="search" placeholder="Search by name or title">
        </label>
        <label class="admin-field">
          <span class="admin-label">Content type</span>
          <select v-model="kind" class="admin-select">
            <option value="">All types</option>
            <option v-for="type in kinds" :key="type">{{ type }}</option>
          </select>
        </label>
      </div>
      <p v-if="error" class="admin-empty" role="alert">{{ error }}</p>
      <p v-else-if="!matches.length" class="admin-empty" role="status">
        {{ busy ? 'Loading archive…' : items.length ? 'No items match your filters.' : 'The archive is empty. Items appear here after you publish.' }}
      </p>
      <article v-for="item in matches" :key="item.id" class="archive-row">
        <span class="admin-master-thumb"><AdminIcon name="archive" :size="18" /></span>
        <div class="archive-label">
          <strong>{{ item.label }}</strong>
          <small>{{ item.kind }} · Archived {{ new Date(item.created_at).toLocaleString('en-PH') }}</small>
        </div>
        <div class="archive-actions">
          <button class="admin-btn admin-btn-soft admin-btn-sm" :disabled="busy" @click="choose(item)">
            <AdminIcon name="undo" :size="15" /> Restore
          </button>
          <button v-if="user?.is_superadmin" class="admin-btn admin-btn-danger admin-btn-sm" :disabled="busy" @click="choose(item, true)">
            <AdminIcon name="trash" :size="15" /> Delete permanently
          </button>
        </div>
      </article>
    </div>
    <dialog ref="dialog" class="archive-dialog" aria-labelledby="archive-title" @cancel="busy && $event.preventDefault()">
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
.archive-row, .archive-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
.archive-row { padding: 18px; border-top: 1px solid var(--ag-line); }
.archive-label { display: grid; flex: 1 1 180px; gap: 4px; min-width: 0; overflow-wrap: anywhere; }
.archive-label small { font-size: 12px; color: var(--ag-muted); }
.archive-dialog { margin: auto; border: 0; width: min(440px, 94vw); border-radius: 18px; background: white; padding: 24px; }
.archive-dialog::backdrop { background: #002e2177; }
.archive-dialog form { display: grid; gap: 20px; }
.archive-dialog h2 { color: var(--ag-deep); font-size: 20px; font-weight: 700; overflow-wrap: anywhere; }
.archive-dialog .archive-actions { justify-content: end; }
</style>
