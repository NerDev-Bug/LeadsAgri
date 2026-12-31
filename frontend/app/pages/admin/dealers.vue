<script setup lang="ts">
import { dealerList, type Dealer } from '~/data/content'
import { whereToBuyFilters } from '~/data/where-to-buy-page'
import { clone } from '~/utils/clone'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'Dealers | LEADS Agri Admin' })

const { save, saving } = useAdminContent()
const { push } = useAdminToast()

const items = ref<Dealer[]>(clone(dealerList))
const { dirty, savedAt, history, markPublished } = useModuleEdits(items, saving)
const runPublish = useAdminPublish(markPublished)

const query = ref('')
const regionFilter = ref('')
const provinceFilter = ref('')
const page = ref(1)
const pageSize = 25

const regions = computed(() => [...new Set(items.value.map(item => item.region).filter(Boolean))].sort())
const provinces = computed(() => [...new Set(items.value
  .filter(item => !regionFilter.value || item.region === regionFilter.value)
  .map(item => item.province)
  .filter(Boolean))].sort())
const cities = computed(() => [...new Set(items.value.map(item => item.city).filter(Boolean))].sort())

const searchText = computed(() => items.value.map(dealer =>
  [dealer.name, dealer.address, dealer.city, dealer.province, dealer.region].join(' ').toLowerCase()))

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase()

  return items.value.filter((dealer, index) => {
    if (regionFilter.value && dealer.region !== regionFilter.value) return false
    if (provinceFilter.value && dealer.province !== provinceFilter.value) return false
    return !needle || searchText.value[index]!.includes(needle)
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const pageItems = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))

watch([query, regionFilter, provinceFilter], () => {
  page.value = 1
})

watch(regionFilter, () => {
  if (provinceFilter.value && !provinces.value.includes(provinceFilter.value)) {
    provinceFilter.value = ''
  }
})

watch(totalPages, (value) => {
  if (page.value > value) page.value = value
})

const editorOpen = ref(false)
const editingIndex = ref(-1)
const draft = ref<Dealer | null>(null)
const editorError = ref('')

function openAdd() {
  editingIndex.value = -1
  draft.value = {
    id: crypto.randomUUID(),
    region: regionFilter.value || '',
    province: provinceFilter.value || '',
    city: '',
    name: '',
    address: '',
  }
  editorError.value = ''
  editorOpen.value = true
}

function openEdit(dealer: Dealer) {
  editingIndex.value = items.value.indexOf(dealer)
  draft.value = clone(dealer)
  editorError.value = ''
  editorOpen.value = true
}

function closeEditor() {
  editorOpen.value = false
  draft.value = null
  editingIndex.value = -1
  editorError.value = ''
}

function applyDealer() {
  if (!draft.value) return
  if (!draft.value.name.trim()) {
    editorError.value = 'A dealer name is required.'
    return
  }

  if (editingIndex.value >= 0) {
    items.value.splice(editingIndex.value, 1, { ...draft.value })
    push('Dealer updated in the draft. Publish to make it live.', 'info')
  }
  else {
    items.value.unshift({ ...draft.value })
    page.value = 1
    push('Dealer added to the draft. Publish to make it live.', 'info')
  }

  closeEditor()
}

function archiveDealer(dealer: Dealer) {
  if (!window.confirm(`Archive “${dealer.name}” when you publish?`)) return
  const index = items.value.indexOf(dealer)
  if (index >= 0) items.value.splice(index, 1)
  push('Publish to archive this dealer.', 'info')
}

async function publish() {
  if (items.value.some(item => !item.name.trim())) {
    push('Every dealer needs a name before publishing.', 'error')
    return
  }

  await runPublish(() => save('dealers', items.value), {
    success: 'Dealer directory published to the website.',
    failure: 'Could not publish dealers. Please try again.',
  })
}
</script>

<template>
  <AdminModuleShell
    :saving="saving"
    title="Dealers"
    description="Maintain the dealer directory behind Where to Buy. Search, edit, add, or archive entries, then publish."
  >
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/where-to-buy" target="_blank">
        View Where to Buy
        <AdminIcon name="external" :size="14" />
      </NuxtLink>
      <button class="admin-btn admin-btn-soft" type="button" @click="openAdd">
        <AdminIcon name="plus" :size="15" />
        Add dealer
      </button>
    </template>

    <div class="admin-panel">
      <div class="admin-table-toolbar">
        <label class="admin-field grow">
          <span class="admin-label">Search dealers</span>
          <input v-model="query" class="admin-input" type="search" placeholder="Name, city, province, or address">
        </label>
        <label class="admin-field">
          <span class="admin-label">Region</span>
          <select v-model="regionFilter" class="admin-select">
            <option value="">All regions</option>
            <option v-for="region in regions" :key="region" :value="region">{{ region }}</option>
          </select>
        </label>
        <label class="admin-field">
          <span class="admin-label">Province</span>
          <select v-model="provinceFilter" class="admin-select">
            <option value="">All provinces</option>
            <option v-for="province in provinces" :key="province" :value="province">{{ province }}</option>
          </select>
        </label>
        <button class="admin-btn admin-btn-soft" type="button" @click="openAdd">
          <AdminIcon name="plus" :size="14" />
          Add
        </button>
      </div>

      <div class="admin-table-wrap" style="border: 0; border-radius: 0;">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Dealer</th>
              <th>City / Municipality</th>
              <th>Province</th>
              <th>Region</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="dealer in pageItems" :key="dealer.id || dealer.name + dealer.address + dealer.city">
              <td>
                <strong>{{ dealer.name }}</strong>
                <div style="margin-top: 2px; color: #6b7f72; font-size: 11.5px;">{{ dealer.address || 'No address recorded' }}</div>
              </td>
              <td>{{ dealer.city || '—' }}</td>
              <td>{{ dealer.province || '—' }}</td>
              <td>{{ dealer.region || '—' }}</td>
              <td>
                <div class="row-actions">
                  <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" @click="openEdit(dealer)">
                    Edit
                  </button>
                  <button class="admin-btn admin-btn-soft admin-btn-icon" type="button" aria-label="Archive dealer" title="Archive dealer" @click="archiveDealer(dealer)">
                    <AdminIcon name="archive" :size="14" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="!filtered.length" class="admin-empty" style="margin: 16px;">
          No dealers match those filters.
        </div>
      </div>

      <div class="admin-pagination">
        <span>{{ filtered.length }} dealers · Page {{ page }} of {{ totalPages }}</span>
        <div class="admin-pagination-controls">
          <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" :disabled="page <= 1" @click="page--">
            <AdminIcon name="chevronLeft" :size="14" />
            Previous
          </button>
          <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" :disabled="page >= totalPages" @click="page++">
            Next
            <AdminIcon name="chevronRight" :size="14" />
          </button>
        </div>
      </div>
    </div>

    <AdminSaveBar :history="history" :dirty="dirty" :saving="saving" :saved-at="savedAt" label="Publish dealers" @save="publish" />

    <div v-if="editorOpen && draft" class="admin-modal-backdrop" @click.self="closeEditor">
      <div class="admin-modal" role="dialog" aria-modal="true" aria-labelledby="dealer-editor-title">
        <div class="admin-modal-head">
          <h2 id="dealer-editor-title">{{ editingIndex >= 0 ? 'Edit dealer' : 'Add dealer' }}</h2>
          <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Close" @click="closeEditor">
            <AdminIcon name="close" :size="15" />
          </button>
        </div>

        <div class="admin-modal-body">
          <label class="admin-field">
            <span class="admin-label">Dealer name</span>
            <input v-model="draft.name" class="admin-input" type="text" placeholder="Business or dealer name">
          </label>

          <div class="admin-grid-2">
            <label class="admin-field">
              <span class="admin-label">Region</span>
              <input v-model="draft.region" class="admin-input" type="text" list="dealer-regions" placeholder="Region">
              <datalist id="dealer-regions">
                <option v-for="region in regions" :key="region" :value="region" />
              </datalist>
            </label>
            <label class="admin-field">
              <span class="admin-label">Province</span>
              <input v-model="draft.province" class="admin-input" type="text" list="dealer-provinces" placeholder="Province">
              <datalist id="dealer-provinces">
                <option v-for="province in provinces" :key="province" :value="province" />
              </datalist>
            </label>
            <label class="admin-field">
              <span class="admin-label">City / Municipality</span>
              <input v-model="draft.city" class="admin-input" type="text" list="dealer-cities" placeholder="City or municipality">
              <datalist id="dealer-cities">
                <option v-for="city in cities" :key="city" :value="city" />
              </datalist>
            </label>
            <label class="admin-field">
              <span class="admin-label">Address</span>
              <input v-model="draft.address" class="admin-input" type="text" placeholder="Complete branch address">
            </label>
            <label class="admin-field">
              <span class="admin-label">Phone (optional)</span>
              <input v-model="draft.phone" type="tel" class="admin-input" maxlength="64">
            </label>
            <label class="admin-field">
              <span class="admin-label">Dealer type (optional)</span>
              <select v-model="draft.type" class="admin-select">
                <option :value="undefined">Unspecified</option>
                <option v-for="type in whereToBuyFilters.types" :key="type">{{ type }}</option>
              </select>
            </label>
          </div>

          <p v-if="editorError" class="admin-error">
            <AdminIcon name="alert" :size="14" />
            {{ editorError }}
          </p>
        </div>

        <div class="admin-modal-foot">
          <button class="admin-btn admin-btn-ghost" type="button" @click="closeEditor">Cancel</button>
          <button class="admin-btn admin-btn-primary" type="button" @click="applyDealer">
            <AdminIcon name="check" :size="15" />
            {{ editingIndex >= 0 ? 'Update dealer' : 'Add dealer' }}
          </button>
        </div>
      </div>
    </div>
  </AdminModuleShell>
</template>
