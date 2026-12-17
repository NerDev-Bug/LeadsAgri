<script setup lang="ts">
import { catalogProducts, cropNotes } from '~/data/content'
import { siteFocus } from '~/utils/siteFocus'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'Products | LEADS Agri Content Studio' })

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

const items = ref<ProductDraft[]>(catalogProducts.map(row => ({
  uid: ++counter,
  originalPath: row[16]!,
  notes: (cropNotes[row[16]!]?.crops || []).map(crop => crop.map(field => field || '')),
  row: normalizeRow(row),
})))

const baseline = ref(JSON.stringify(items.value))
const savedAt = ref<string | null>(null)
const dirty = computed(() => JSON.stringify(items.value) !== baseline.value)

const selectedUid = ref<number | null>(items.value[0]?.uid ?? null)
const selected = computed(() => items.value.find(item => item.uid === selectedUid.value) || null)

const query = ref('')
const cropFilter = ref('')
const categoryFilter = ref('')

function itemCrops(item: ProductDraft) {
  return [item.row[0], ...item.notes.map(notes => notes[0])].filter(Boolean)
}
const crops = computed(() => [...new Set(items.value.flatMap(itemCrops))].sort())
const categories = computed(() => [...new Set(items.value.map(item => item.row[2]).filter(Boolean))].sort())

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase()

  return items.value.filter((item) => {
    const row = item.row
    if (cropFilter.value && !itemCrops(item).includes(cropFilter.value)) return false
    if (categoryFilter.value && row[2] !== categoryFilter.value) return false
    if (!needle) return true
    return `${itemCrops(item).join(' ')} ${row[1]} ${row[2]} ${row[10]}`.toLowerCase().includes(needle)
  })
})

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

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
  row[1] = 'New product'
  row[2] = 'Herbicide'
  row[16] = `/products/new-product-${uid}`

  items.value.unshift({ uid, row, originalPath: '', notes: [] })
  selectedUid.value = uid
  query.value = ''
  cropFilter.value = ''
  categoryFilter.value = ''
  push('New product draft added. Fill in the details, then publish.', 'info')
}

function archiveProduct() {
  if (!selected.value) return
  const label = selected.value.row[1] || 'this product'
  if (!window.confirm(selected.value.originalPath ? `Archive “${label}” and all its crop details when you publish?` : 'Discard this unpublished product?')) return

  const index = items.value.findIndex(item => item.uid === selected.value?.uid)
  items.value.splice(index, 1)
  selectedUid.value = items.value[index]?.uid || items.value[index - 1]?.uid || items.value[0]?.uid || null
}

function selectFirstFiltered() {
  if (filtered.value.length && !filtered.value.some(item => item.uid === selectedUid.value)) {
    selectedUid.value = filtered.value[0]?.uid || null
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

  try {
    await save('products', records, {
      originalPaths: items.value.map(item => item.originalPath),
      notes: items.value.map(item => item.notes),
    })
    items.value.forEach((item, index) => { item.originalPath = paths[index]! })
    baseline.value = JSON.stringify(items.value)
    savedAt.value = 'just now'
    push('Product catalog published to the website.')
  }
  catch (error) {
    push((error as { data?: { message?: string } }).data?.message || 'Could not publish products. Please try again.', 'error')
  }
}
</script>

<template>
  <AdminModuleShell
    title="Products"
    description="Manage the product catalog. Changes appear across search, crop-stage recommendations, and product pages."
    icon="package"
  >
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/products" target="_blank">
        View catalog
        <AdminIcon name="external" :size="14" />
      </NuxtLink>
      <button class="admin-btn admin-btn-soft" type="button" :disabled="saving" @click="addProduct">
        <AdminIcon name="plus" :size="15" />
        Add product
      </button>
    </template>

    <div class="admin-empty" style="margin-bottom: 14px; text-align: left; color: #596f5e;">
      <strong>One product can cover several crops.</strong>
      Archive a published product to hide it everywhere. Restore it from the archive at any time.
    </div>

    <div class="admin-split" :inert="saving">
      <aside class="admin-master">
        <div class="admin-master-head">
          <label class="admin-field" style="position: relative;">
            <span class="admin-label">Find a product</span>
            <AdminIcon name="search" :size="14" style="position: absolute; left: 11px; bottom: 12px; color: #829786;" />
            <input v-model="query" class="admin-input" style="padding-left: 32px;" type="search" placeholder="Search name, crop, category…" @input="selectFirstFiltered">
          </label>
          <div class="admin-grid-2">
            <select v-model="cropFilter" class="admin-select" @change="selectFirstFiltered">
              <option value="">All crops</option>
              <option v-for="crop in crops" :key="crop" :value="crop">{{ crop }}</option>
            </select>
            <select v-model="categoryFilter" class="admin-select" @change="selectFirstFiltered">
              <option value="">All types</option>
              <option v-for="category in categories" :key="category" :value="category">{{ category }}</option>
            </select>
          </div>
        </div>

        <div class="admin-master-list">
          <button
            v-for="item in filtered"
            :key="item.uid"
            class="admin-master-item"
            :class="{ active: item.uid === selectedUid }"
            type="button"
            @click="selectedUid = item.uid"
          >
            <span class="admin-master-thumb">{{ (item.row[1] || '?').slice(0, 1).toUpperCase() }}</span>
            <span class="admin-master-copy">
              <strong>{{ item.row[1] || 'Untitled product' }}</strong>
              <small>{{ itemCrops(item).join(', ') }} · {{ item.row[2] }}</small>
            </span>
            <AdminIcon name="chevronRight" :size="13" style="color: #9aab9f;" />
          </button>

          <div v-if="!filtered.length" class="admin-empty" style="margin: 8px;">
            No products match those filters.
          </div>
        </div>

        <div class="admin-master-foot">
          Showing {{ filtered.length }} of {{ items.length }} products
        </div>
      </aside>

      <section v-if="selected" class="admin-editor">
        <div class="admin-panel">
          <div class="admin-panel-head">
            <div>
              <h2>{{ selected.row[1] || 'Untitled product' }}</h2>
              <p>{{ selected.row[0] || 'No crop' }} · {{ selected.row[2] || 'No category' }}</p>
            </div>
            <div style="display: flex; gap: 6px;">
              <NuxtLink v-if="selected.originalPath" class="admin-btn admin-btn-ghost admin-btn-sm" :to="selected.originalPath" target="_blank">
                View page
                <AdminIcon name="external" :size="13" />
              </NuxtLink>
              <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="archiveProduct">
                <AdminIcon name="archive" :size="14" />
                {{ selected.originalPath ? 'Archive' : 'Discard draft' }}
              </button>
            </div>
          </div>

          <div class="admin-panel-body">
            <div class="admin-form-section">
              <h3>Product identity</h3>
              <div class="admin-grid-2">
                <label class="admin-field">
                  <span class="admin-label">Product name</span>
                  <input v-model="selected.row[1]" class="admin-input" type="text" placeholder="Product name" @change="applyNameToPath">
                  <span class="admin-help">The page link is made from the product name.</span>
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
              <h3>Label and formulation</h3>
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
              <h3>Agronomic reference notes</h3>
              <p class="section-hint">
                These reference fields support the crop-stage guide and internal product knowledge. Keep them
                consistent with approved labels.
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
        <div class="admin-empty">
          Select a product from the list or add a new product to begin.
        </div>
      </section>
    </div>

    <AdminSaveBar :dirty="dirty" :saving="saving" :saved-at="savedAt" label="Publish products" @save="publish" />
  </AdminModuleShell>
</template>
