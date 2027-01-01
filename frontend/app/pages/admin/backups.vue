<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Backups' })

interface Backup {
  name: string
  bytes: number
  created_at: string
}

const client = useSanctumClient()
const { push } = useAdminToast()
const pending = ref('list')
const files = ref<Backup[]>([])
const error = ref('')
const endpoint = '/api/admin/backups'

async function load(background = false) {
  if (!background) pending.value = 'list'
  try {
    const list = await client<Backup[]>(endpoint, { query: { sync: background ? 1 : undefined }, timeout: 10000 })
    if (background && pending.value) return false
    files.value = list
    error.value = ''
    return true
  }
  catch {
    if (!background) error.value = 'Could not load backups. Refresh to try again.'
    return false
  }
  finally {
    if (!background) pending.value = ''
  }
}
useLiveRefresh('tools', () => !!pending.value, () => load(true))

async function create() {
  if (pending.value) return
  pending.value = 'create'
  error.value = ''
  try {
    const file = await client<Backup>(endpoint, { method: 'POST', retry: 0, timeout: 150000 })
    files.value.unshift(file)
    push('Backup created and verified.')
  }
  catch (problem) {
    const status = (problem as { response?: { status?: number } }).response?.status
    error.value = status === 429
      ? 'Three backups have been requested recently. Please wait ten minutes before trying again.'
      : 'Backup could not be confirmed. Refresh the list and check the server log before retrying.'
  }
  finally {
    pending.value = ''
  }
}

async function download(file: Backup) {
  if (pending.value) return
  pending.value = file.name
  error.value = ''
  try {
    const data = await client(endpoint + '/' + encodeURIComponent(file.name), { responseType: 'blob', timeout: 120000 })
    if (!(data instanceof Blob) || data.size !== file.bytes) throw new Error('Incomplete backup')
    const url = URL.createObjectURL(data)
    const link = document.createElement('a')
    link.href = url
    link.download = file.name
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
  catch {
    error.value = 'Could not download the complete backup. Refresh the list and try again.'
  }
  finally {
    pending.value = ''
  }
}

onMounted(() => load())
</script>

<template>
  <AdminModuleShell title="Backups" description="Save an encrypted copy of the entire database, including the archive, images, accounts and inbox.">
    <template #actions>
      <button class="admin-btn admin-btn-primary" :aria-busy="pending === 'create'" :disabled="!!pending" @click="create">
        <AdminIcon name="database" :size="16" /> {{ pending === 'create' ? 'Creating backup…' : 'Create backup' }}
      </button>
    </template>
    <section class="admin-panel" :aria-busy="!!pending">
      <header class="admin-panel-head">
        <div>
          <h2>Saved backups</h2>
          <p>Download a copy to a separate device. Keep the ZIP password from the server configuration in a safe place.</p>
        </div>
        <button v-if="error" class="admin-btn admin-btn-ghost admin-btn-sm" :disabled="!!pending" @click="load()">
          <AdminIcon name="refresh" :size="15" /> Refresh
        </button>
      </header>
      <p v-if="error" class="admin-empty" role="alert">{{ error }}</p>
      <p v-else-if="pending === 'create'" class="admin-empty" role="status">Saving and verifying your database copy…</p>
      <p v-else-if="!files.length" class="admin-empty" role="status">
        {{ pending ? 'Checking for backups…' : 'No backups yet. Create a backup before making major changes.' }}
      </p>
      <article v-for="file in files" :key="file.name" class="backup-row">
        <span class="admin-master-thumb"><AdminIcon name="database" :size="18" /></span>
        <div>
          <strong>{{ new Date(file.created_at).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' }) }}</strong>
          <small>{{ file.name }} · {{ (file.bytes / 1048576).toFixed(1) }} MB</small>
        </div>
        <button class="admin-btn admin-btn-soft admin-btn-sm" :disabled="!!pending" @click="download(file)">
          <AdminIcon name="download" :size="15" /> {{ pending === file.name ? 'Downloading…' : 'Download ZIP' }}
        </button>
      </article>
    </section>
  </AdminModuleShell>
</template>

<style scoped>
.admin-panel-head, .backup-row { display: flex; align-items: center; flex-wrap: wrap; gap: 14px; }
.admin-panel-head > div, .backup-row > div { flex: 1 1 230px; min-width: 0; }
.backup-row { padding: 18px 22px; border-top: 1px solid var(--ag-line); }
.backup-row small { display: block; margin-top: 4px; font-size: 12px; overflow-wrap: anywhere; color: var(--ag-muted); }
</style>
