<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Media library | LEADS Agri Content Studio' })

const { query, library, filter, loading, loadError, refresh, uploadImage } = useAdminMedia()
const { push } = useAdminToast()
const uploading = ref(false)
const selected = ref('')
const current = computed(() => library.value.find(item => item.url === selected.value) || library.value[0])
const fileInput = useTemplateRef('fileInput')
const urlField = useTemplateRef('urlField')

onMounted(refresh)
async function upload(files?: FileList | null) {
  if (!files?.length || uploading.value || loading.value) return
  uploading.value = true
  const failed: string[] = []
  for (const file of Array.from(files)) {
    try {
      selected.value = await uploadImage(file)
      query.value = ''
      filter.value = 'Uploads'
    }
    catch { failed.push(file.name) }
  }
  if (failed.length) push('Could not upload ' + failed.join(', ') + '. Use JPG, PNG or WebP files under 5 MB.', 'error')
  else push('Images are ready to use in the editor.')
  uploading.value = false
  if (fileInput.value) fileInput.value.value = ''
}
async function copyUrl() {
  if (!urlField.value) return
  urlField.value.select()
  try {
    await navigator.clipboard.writeText(urlField.value.value)
    push('Image address copied.')
  }
  catch { push('Select Copy in your browser to copy the address.', 'info') }
}
</script>

<template>
  <AdminModuleShell title="Media library" icon="image" description="Upload JPG, PNG or WebP files up to 5 MB each. Choose these images from any image field.">
    <template #actions>
      <input ref="fileInput" type="file" accept="image/png,image/jpeg,image/webp" multiple hidden @change="upload(fileInput?.files)">
      <button class="admin-btn admin-btn-primary" type="button" :disabled="uploading || loading" @click="fileInput?.click()">
        <AdminIcon name="upload" :size="16" /> {{ uploading ? 'Uploading…' : 'Upload images' }}
      </button>
    </template>
    <div class="media-workspace" @dragover.prevent @drop.prevent="upload($event.dataTransfer?.files)">
      <div class="admin-panel">
        <div class="media-head">
          <input v-model="query" type="search" class="admin-input" aria-label="Search images" placeholder="Search images">
          <select v-model="filter" aria-label="Image source" class="admin-select">
            <option>All images</option><option>Uploads</option><option>Site images</option>
          </select>
          <span role="status">{{ loading ? 'Loading…' : library.length + ' images' }}</span>
        </div>
        <p v-if="loadError" class="admin-error">Uploads unavailable. <button type="button" @click="refresh">Retry</button></p>
        <div v-if="library.length" class="media-grid">
          <button v-for="item in library" :key="item.url" type="button" :aria-pressed="item.url === current?.url" @click="selected = item.url">
            <img :src="item.url" loading="lazy" alt="">
            <span>{{ item.name }}</span>
          </button>
        </div>
        <p v-else-if="!loading" class="admin-panel-body">No matching images. Try another search or drop a file here.</p>
      </div>
      <aside v-if="current" class="admin-panel">
        <div class="admin-panel-body">
          <img :src="current.url" :alt="current.name">
          <h2>{{ current.name }}</h2>
          <p>{{ current.uploaded ? 'Upload' : 'Site image' }} · {{ current.mime || current.url.split('.').pop()?.toUpperCase() }}</p>
          <input ref="urlField" class="admin-input" aria-label="Image address" :value="current.url" readonly @focus="urlField?.select()">
          <button type="button" class="admin-btn admin-btn-soft" @click="copyUrl"><AdminIcon name="copy" :size="16" /> Copy address</button>
        </div>
      </aside>
    </div>
  </AdminModuleShell>
</template>

<style scoped>
.media-workspace { display: grid; grid-template-columns: minmax(0,1fr) 260px; gap: 18px; align-items: start; }
.media-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 16px; color: var(--ag-muted); font-size: 13px; }
.media-head input { flex: 1 1 170px; }
.media-head select { width: 146px; }
.media-grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(115px,1fr)); padding: 0 16px 16px; }
.media-grid button { min-width: 0; border: 1px solid var(--ag-line); border-radius: 10px; overflow: hidden; color: var(--ag-ink); }
.media-grid button[aria-pressed=true] { border-color: var(--ag-green); outline: 2px solid var(--ag-green); background: var(--ag-soft); }
.media-grid button:hover { border-color: var(--ag-green); }
.media-grid img { width: 100%; aspect-ratio: 1.25; object-fit: contain; background: #f5f7f4; }
.media-grid span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 8px; font-size: 12px; font-weight: 550; }
aside { position: sticky; top: 16px; overflow-wrap: anywhere; }
aside .admin-panel-body { display: grid; gap: 12px; grid-template-columns: minmax(0,1fr); }
aside img { width: 100%; height: 172px; object-fit: contain; }
aside h2 { font-size: 16px; font-weight: 650; margin: 0; }
aside p { margin: 0; color: var(--ag-muted); font-size: 12px; }
@media (max-width: 780px) {
  .media-workspace { grid-template-columns: minmax(0,1fr); }
  aside { position: static; grid-row: 1; }
  aside img { height: 88px; }
  .media-grid { gap: 9px; padding: 0 10px 10px; }
}
</style>
