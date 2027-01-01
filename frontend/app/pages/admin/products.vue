<script setup lang="ts">
import { catalogProducts, cropNotes } from '~/data/content'
import { siteFocus } from '~/utils/siteFocus'
import { slugify } from '~/utils/slug'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'Products' })

const { save, saving } = useAdminContent()
const { push } = useAdminToast()

interface ProductDraft {
  uid: number
  originalPath: string
  notes: string[][]
  row: string[]
}

let counter = 0
const noteLabels = ['Description', 'Targets / spectrum', 'Rate', 'Timing', 'Crop stage', 'Safety notes']

function normalizeRow(row: (string | null)[]): string[] {
  return Array.from({ length: 17 }, (_, index) => String(row[index] ?? ''))
}

function readProducts(previous: ProductDraft[] = []): ProductDraft[] {
  const ids = new Map(previous.map(item => [item.originalPath, item.uid]))
  return catalogProducts.map(row => ({
    uid: ids.get(row[16]!) ?? ++counter,
    originalPath: row[16]!,
    notes: (cropNotes[row[16]!]?.crops || []).map(crop => crop.map(field => field || '')),
    row: normalizeRow(row),
  }))
}
const items = ref(readProducts())
const { dirty, savedAt, history, markPublished, followPublished } = useModuleEdits(items, saving)
followPublished(['products'], () => readProducts(items.value))
const runPublish = useAdminPublish(markPublished)

const selectedUid = ref<number | null>(items.value[0]?.uid ?? null)
const nameInput = useTemplateRef<HTMLInputElement>('nameInput')
const selected = computed(() => items.value.find(item => item.uid === selectedUid.value) || null)

const query = ref('')
const cropFilter = ref('')
const categoryFilter = ref('')

const productList = computed(() => items.value.map(({ uid, row, notes }) => {
  const crops = [row[0], ...notes.map(note => note[0])].filter(Boolean)
  const search = [crops.join(' '), row[1], row[2], row[10]].join(' ').toLowerCase()
  return { uid, row, crops, search }
}))
const crops = computed(() => [...new Set(productList.value.flatMap(item => item.crops))].sort())
const categories = computed(() => [...new Set(items.value.map(item => item.row[2]).filter(Boolean))].sort())

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase()
  return productList.value.filter(item =>
    (!cropFilter.value || item.crops.includes(cropFilter.value))
    && (!categoryFilter.value || item.row[2] === categoryFilter.value)
    && (!needle || item.search.includes(needle)))
})

watch(items, () => {
  if (!selected.value) selectedUid.value = filtered.value[0]?.uid ?? items.value[0]?.uid ?? null
})

function applyNameToPath() {
  if (!selected.value) return
  const row = selected.value.row
  if (row[16]?.startsWith('/hybrid-rice-seeds/')) return
  const slug = slugify(row[1] || 'new-product') || 'new-product'
  row[16] = `/products/${slug}`
}

function addProduct() {
  const uid = ++counter
  const row = Array.from({ length: 17 }, () => '')
  row[0] = crops.value[0] || 'Rice'
  row[2] = 'Herbicide'
  row[16] = `/products/new-product-${uid}`

  items.value.unshift({ uid, row, originalPath: '', notes: [] })
  selectedUid.value = uid
  query.value = ''
  cropFilter.value = ''
  categoryFilter.value = ''
  nextTick(() => nameInput.value?.focus())
}

function archiveProduct() {
  if (!selected.value) return
  const label = selected.value.row[1] || 'this product'
  if (!window.confirm(selected.value.originalPath ? `Archive “${label}” and all its crop details when you publish?` : 'Discard this unpublished product?')) return

  const index = items.value.findIndex(item => item.uid === selected.value?.uid)
  push(selected.value.originalPath ? 'Product removed from the draft. Publish to archive it.' : 'Product draft discarded.', 'danger')
  items.value.splice(index, 1)
  selectedUid.value = items.value[index]?.uid || items.value[index - 1]?.uid || items.value[0]?.uid || null
}

function selectFirstFiltered() {
  if (!filtered.value.some(item => item.uid === selectedUid.value)) {
    selectedUid.value = filtered.value[0]?.uid || null
  }
}

function clearFilters() {
  query.value = cropFilter.value = categoryFilter.value = ''
  selectFirstFiltered()
}

function chooseProduct(uid: number) {
  selectedUid.value = uid
  if (window.matchMedia('(max-width: 1040px)').matches) {
    nextTick(() => scrollToAdminSection(nameInput.value?.closest('.admin-editor')))
  }
}

async function publish() {
  for (const item of items.value) {
    const row = item.row
    if (!item.originalPath || row[16]?.startsWith('/products/')) {
      const slug = slugify(row[1] || 'new-product') || 'new-product'
      row[16] = `/products/${slug}`
    }
  }

  const names = items.value.map(item => item.row[1]?.trim() || '')
  const records = items.value.map(item => item.row)
  const paths = records.map(row => row[16]?.trim() || '')

  if (names.some(name => !slugify(name))) {
    push('Every product needs a name before publishing.', 'error')
    return
  }
  if (paths.some(path => siteFocus.enabled ? !/^\/products\/[\w-]+$/.test(path)
    : !path.startsWith('/products/') && !path.startsWith('/hybrid-rice-seeds/'))) {
    push('Every product needs a page link. Check the product name.', 'error')
    return
  }
  if (new Set(names.map(slugify)).size !== names.length || new Set(paths).size !== paths.length) {
    push('Product names and links must be unique. Edit the existing product or use a different name.', 'error')
    return
  }

  await runPublish(async () => {
    await save('products', records, {
      originalPaths: items.value.map(item => item.originalPath),
      notes: items.value.map(item => item.notes),
    })
    items.value.forEach((item, index) => { item.originalPath = paths[index]! })
  }, {
    success: 'Product catalog published to the website.',
    failure: 'Could not publish products. Please try again.',
  })
}
</script>

<template>
  <AdminModuleShell
    :saving="saving"
    title="Products"
    description="Choose a product to update its details, photo and crop guides."
  >
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/products" target="_blank">
        View catalog
        <AdminIcon name="external" :size="14" />
      </NuxtLink>
      <button class="admin-btn admin-btn-primary" type="button" :disabled="saving" @click="addProduct">
        <AdminIcon name="plus" :size="15" />
        Add product
      </button>
    </template>

    <div class="admin-split" :inert="saving">
      <aside class="admin-master">
        <div class="admin-master-head">
          <AdminSearchField v-model="query" label="Find a product" placeholder="Name, crop or category" @update:model-value="selectFirstFiltered" />
          <div class="product-filters">
            <select v-model="cropFilter" class="admin-select" aria-label="Filter by crop" @change="selectFirstFiltered">
              <option value="">All crops</option>
              <option v-for="crop in crops" :key="crop" :value="crop">{{ crop }}</option>
            </select>
            <select v-model="categoryFilter" class="admin-select" aria-label="Filter by category" @change="selectFirstFiltered">
              <option value="">All types</option>
              <option v-for="category in categories" :key="category" :value="category">{{ category }}</option>
            </select>
          </div>
          <div class="result-info">
            <span role="status">{{ filtered.length }} of {{ items.length }} products</span>
            <button v-if="query || cropFilter || categoryFilter" type="button" @click="clearFilters">Clear filters</button>
          </div>
        </div>

        <div class="admin-master-list">
          <button
            v-for="item in filtered"
            :key="item.uid"
            class="admin-master-item"
            :class="{ active: item.uid === selectedUid }"
            type="button"
            :aria-pressed="item.uid === selectedUid"
            @click="chooseProduct(item.uid)"
          >
            <span class="admin-master-thumb">
              <img v-if="/^(https?:\/\/|\/)/.test(item.row[3] || '')" :src="item.row[3]" loading="lazy" decoding="async" alt="">
              <AdminIcon v-else name="package" :size="18" />
            </span>
            <span class="admin-master-copy">
              <strong>{{ item.row[1] || 'Untitled product' }}</strong>
              <small>{{ item.crops.join(', ') }} · {{ item.row[2] }}</small>
            </span>
            <AdminIcon name="chevronRight" :size="13" style="color: #9aab9f;" />
          </button>

          <div v-if="!filtered.length" class="admin-empty" style="margin: 8px;">
            No products match those filters.
          </div>
        </div>

      </aside>

      <section v-if="selected" class="admin-editor">
        <div class="admin-panel">
          <div class="admin-panel-head">
            <div>
              <h2>{{ selected.row[1] || 'Untitled product' }}</h2>
              <p>{{ selected.originalPath ? selected.row[0] || 'No crop' : 'New draft' }} · {{ selected.row[2] || 'No category' }}</p>
            </div>
            <div class="record-actions">
              <NuxtLink v-if="selected.originalPath" class="admin-btn admin-btn-ghost admin-btn-sm" :to="selected.originalPath" target="_blank">
                View page
                <AdminIcon name="external" :size="13" />
              </NuxtLink>
              <button class="admin-btn admin-btn-danger admin-btn-sm" type="button" @click="archiveProduct">
                <AdminIcon :name="selected.originalPath ? 'archive' : 'trash'" :size="14" />
                {{ selected.originalPath ? 'Archive' : 'Discard draft' }}
              </button>
            </div>
          </div>

          <div class="admin-panel-body">
            <div class="admin-form-section">
              <h3><AdminIcon name="package" :size="18" />Product details</h3>
              <div class="admin-grid-2">
                <label class="admin-field admin-field-full">
                  <span class="admin-label">Product name</span>
                  <input ref="nameInput" v-model="selected.row[1]" class="admin-input" type="text" placeholder="Product name" @change="applyNameToPath">
                  <span v-if="!selected.originalPath.startsWith('/hybrid-rice-seeds/')" class="admin-help">The page link is made from the product name.</span>
                </label>
                <label class="admin-field">
                  <span class="admin-label">Crop</span>
                  <input v-model="selected.row[0]" class="admin-input" type="text" list="product-crops" placeholder="Rice">
                  <datalist id="product-crops">
                    <option v-for="crop in crops" :key="crop" :value="crop" />
                  </datalist>
                </label>
                <label class="admin-field">
                  <span class="admin-label">Category</span>
                  <input v-model="selected.row[2]" class="admin-input" type="text" list="product-categories" placeholder="Herbicide">
                  <datalist id="product-categories">
                    <option v-for="category in categories" :key="category" :value="category" />
                  </datalist>
                </label>
              </div>
              <AdminImageField label="Product photo" :model-value="/^(https?:\/\/|\/)/.test(selected.row[3] || '') ? selected.row[3] : ''"
                @update:model-value="selected.row[3] = $event" />
            </div>

            <div class="admin-form-section">
              <h3><AdminIcon name="news" :size="18" />Label and formulation</h3>
              <div class="admin-grid-2">
                <label class="admin-field">
                  <span class="admin-label">Registration</span>
                  <input v-model="selected.row[4]" class="admin-input" type="text" placeholder="NSIC / FPA registration">
                </label>
                <label class="admin-field">
                  <span class="admin-label">Available sizes</span>
                  <input v-model="selected.row[5]" class="admin-input" type="text" placeholder="1 L, 3 kg…">
                </label>
                <label class="admin-field">
                  <span class="admin-label">Mode of action</span>
                  <input v-model="selected.row[6]" class="admin-input" type="text">
                </label>
                <label class="admin-field">
                  <span class="admin-label">MoA group</span>
                  <input v-model="selected.row[7]" class="admin-input" type="text" placeholder="HRAC 15">
                </label>
                <label class="admin-field">
                  <span class="admin-label">Active ingredient / variety</span>
                  <input v-model="selected.row[8]" class="admin-input" type="text">
                </label>
                <label class="admin-field">
                  <span class="admin-label">Formulation</span>
                  <input v-model="selected.row[9]" class="admin-input" type="text">
                </label>
              </div>

              <label class="admin-field">
                <span class="admin-label">Description</span>
                <textarea v-model="selected.row[10]" class="admin-textarea tall" placeholder="Approved product description and key benefits." />
              </label>
            </div>

            <div class="admin-form-section">
              <h3><AdminIcon name="sprout" :size="18" />Crop use and application</h3>
              <p class="section-hint">
                Use the approved product label when updating the crop guide.
              </p>
              <div class="admin-grid-2">
                <label class="admin-field">
                  <span class="admin-label">Targets / spectrum</span>
                  <textarea v-model="selected.row[11]" class="admin-textarea" />
                </label>
                <label class="admin-field">
                  <span class="admin-label">Rate</span>
                  <textarea v-model="selected.row[12]" class="admin-textarea" />
                </label>
                <label class="admin-field">
                  <span class="admin-label">Timing</span>
                  <textarea v-model="selected.row[13]" class="admin-textarea" />
                </label>
                <label class="admin-field">
                  <span class="admin-label">Crop stage</span>
                  <textarea v-model="selected.row[14]" class="admin-textarea" />
                </label>
                <label class="admin-field admin-field-full">
                  <span class="admin-label">Safety notes</span>
                  <textarea v-model="selected.row[15]" class="admin-textarea" />
                </label>
              </div>
            </div>
            <details v-for="notes in selected.notes" :key="notes[0]" class="admin-form-section">
              <summary class="cursor-pointer text-sm font-semibold">Additional crop details · {{ notes[0] }}</summary>
              <div class="admin-grid-2 mt-3">
                <label v-for="(label, index) in noteLabels" :key="label" class="admin-field">
                  <span class="admin-label">{{ label }}</span>
                  <textarea v-model="notes[index + 1]" class="admin-textarea" />
                </label>
              </div>
            </details>
          </div>
        </div>
      </section>

      <section v-else class="admin-editor">
        <div v-if="filtered.length || !items.length" class="admin-empty">
          {{ items.length ? 'Select a product from the list.' : 'Add your first product to start the catalog.' }}
        </div>
      </section>
    </div>

    <AdminSaveBar :history="history" :dirty="dirty" :saving="saving" :disabled="!dirty" :saved-at="savedAt" label="Publish products" @save="publish" />
  </AdminModuleShell>
</template>

<style scoped>
.admin-split { grid-template-columns: clamp(300px,27%,360px) minmax(0,1fr); gap: 20px; }
.admin-master-head { padding: 16px; gap: 12px; border-color: var(--ag-line); }
.product-filters { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 8px; }
.product-filters select { text-overflow: ellipsis; }
.admin-master-item { min-width: 0; padding-block: 11px; gap: 11px; }
.admin-master-item.active { background: #edf8f1; border-color: #b9dec9; }
.admin-master-thumb { color: #307653; background: #f3f8f5; }
.admin-master-thumb img { object-fit: contain; background: white; }
.admin-master-copy strong { font-size: 14px; font-weight: 620; }
.admin-master-copy small { margin-top: 3px; font-size: 12px; }
.admin-editor { scroll-margin-top: 12px; }
@media(max-width:1040px) {
  .admin-split { grid-template-columns: minmax(0,1fr); gap: 15px; }
  .admin-master-head { padding: 12px 14px; gap: 9px; }
}
</style>
