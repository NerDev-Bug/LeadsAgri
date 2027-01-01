<script setup lang="ts">
import { dealerList, type Dealer } from '~/data/content'
import { branchPin, dealerArea, parseBranchPin } from '~/data/dealer-locations'
import { whereToBuyFilters } from '~/data/where-to-buy-page'
import { clone } from '~/utils/clone'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'Dealers' })

const { save, saving } = useAdminContent()
const { push } = useAdminToast()

const items = ref<Dealer[]>(clone(dealerList))
const { dirty, savedAt, history, markPublished, followPublished } = useModuleEdits(items, saving)
const runPublish = useAdminPublish(markPublished)

const query = ref('')
const regionFilter = ref('')
const provinceFilter = ref('')
const locationFilter = ref('')
const page = ref(1)
const pageSize = 25
const hasFilters = computed(() => Boolean(query.value || regionFilter.value || provinceFilter.value || locationFilter.value))
function clearFilters() {
  query.value = regionFilter.value = provinceFilter.value = locationFilter.value = ''
}

const regions = computed(() => [...new Set(items.value.map(item => item.region).filter(Boolean))].sort())
const provinces = computed(() => [...new Set(items.value
  .filter(item => !regionFilter.value || item.region === regionFilter.value)
  .map(item => item.province)
  .filter(Boolean))].sort())
const cities = computed(() => [...new Set(items.value.map(item => item.city).filter(Boolean))].sort())

const searchText = computed(() => items.value.map(dealer =>
  [dealer.name, dealer.address, dealer.city, dealer.province, dealer.region].join(' ').toLowerCase()))

function locationStatus(dealer: Dealer) {
  if (branchPin(dealer)) return 'Branch pin'
  return dealerArea(dealer) ? 'Area only' : 'List only'
}

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase()

  return items.value.filter((dealer, index) => {
    if (regionFilter.value && dealer.region !== regionFilter.value) return false
    if (provinceFilter.value && dealer.province !== provinceFilter.value) return false
    if (locationFilter.value && locationFilter.value !== locationStatus(dealer)) return false
    return !needle || searchText.value[index]!.includes(needle)
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const pageItems = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))

watch([query, regionFilter, provinceFilter, locationFilter], () => {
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
followPublished(['dealers'], () => clone(dealerList), () => editorOpen.value)
const editingIndex = ref(-1)
const draft = ref<Dealer | null>(null)
const coordinates = ref('')
const editorError = ref('')

function openAdd() {
  editingIndex.value = -1
  coordinates.value = ''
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
  coordinates.value = branchPin(dealer)?.join(', ') || ''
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

  const pin = parseBranchPin(coordinates.value)
  if (coordinates.value.trim() && !pin) {
    document.getElementById('dealer-coordinates')?.focus()
    return
  }
  if (pin) {
    draft.value.lat = pin[0]
    draft.value.lng = pin[1]
  }
  else {
    delete draft.value.lat
    delete draft.value.lng
  }

  if (editingIndex.value >= 0) {
    items.value.splice(editingIndex.value, 1, { ...draft.value })
    push('Dealer updated in the draft. Publish to make it live.', 'pending')
  }
  else {
    items.value.unshift({ ...draft.value })
    clearFilters()
    page.value = 1
    push('Dealer added to the draft. Publish to make it live.', 'pending')
  }

  closeEditor()
}

function archiveDealer(dealer: Dealer) {
  if (!window.confirm(`Archive “${dealer.name}” when you publish?`)) return
  const index = items.value.indexOf(dealer)
  if (index >= 0) items.value.splice(index, 1)
  push('Dealer removed from the draft. Publish to archive it.', 'danger')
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
    description="Update branch details and map pins for the Where to Buy page."
  >
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/where-to-buy" target="_blank">
        View Where to Buy
        <AdminIcon name="external" :size="14" />
      </NuxtLink>
      <button class="admin-btn admin-btn-primary" type="button" @click="openAdd">
        <AdminIcon name="plus" :size="15" />
        Add dealer
      </button>
    </template>

    <div class="admin-panel">
      <div class="admin-table-toolbar">
        <AdminSearchField v-model="query" label="Search dealers" placeholder="Name, city, province or address" />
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
        <label class="admin-field location-filter">
          <span class="admin-label">Map location</span>
          <select v-model="locationFilter" class="admin-select">
            <option value="">All locations</option>
            <option>Branch pin</option>
            <option>Area only</option>
            <option>List only</option>
          </select>
        </label>
        <div class="result-info">
          <span role="status">{{ filtered.length }} of {{ items.length }} dealers</span>
          <button v-if="hasFilters" type="button" @click="clearFilters">Clear filters</button>
        </div>
      </div>

      <div class="admin-table-wrap" style="border: 0; border-radius: 0;">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Dealer</th>
              <th>City, province and region</th>
              <th>Map location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="dealer in pageItems" :key="dealer.id || dealer.name + dealer.address + dealer.city">
              <td>
                <strong>{{ dealer.name }}</strong>
                <small>{{ dealer.address || 'No address recorded' }}</small>
              </td>
              <td>
                {{ [dealer.city, dealer.province].filter(Boolean).join(', ') || '—' }}
                <small>{{ dealer.region || '—' }}</small>
              </td>
              <td>
                <div class="location-status" :data-location="locationStatus(dealer)">
                  <AdminIcon name="pin" :size="12" /> {{ locationStatus(dealer) }}
                </div>
              </td>
              <td>
                <div class="row-actions">
                  <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="openEdit(dealer)">
                    <AdminIcon name="edit" :size="14" /> Edit
                  </button>
                  <button class="admin-btn admin-btn-danger admin-btn-sm" type="button" aria-label="Archive dealer" @click="archiveDealer(dealer)">
                    <AdminIcon name="archive" :size="14" /> Archive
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

      <div v-if="totalPages > 1" class="admin-pagination">
        <span>Page {{ page }} of {{ totalPages }}</span>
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

    <AdminSaveBar :history="history" :dirty="dirty" :saving="saving" :disabled="!dirty" :saved-at="savedAt" label="Publish dealers" @save="publish" />

    <div v-if="editorOpen && draft" class="admin-modal-backdrop" @click.self="closeEditor">
      <div class="admin-modal" role="dialog" aria-modal="true" aria-labelledby="dealer-editor-title">
        <div class="admin-modal-head">
          <h2 id="dealer-editor-title">{{ editingIndex >= 0 ? 'Edit dealer' : 'Add dealer' }}</h2>
          <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Close" @click="closeEditor">
            <AdminIcon name="close" :size="15" />
          </button>
        </div>

        <div class="admin-modal-body">
          <div class="admin-form-section">
            <h3><AdminIcon name="users" :size="18" />Dealer details</h3>
            <label class="admin-field">
              <span class="admin-label">Dealer name</span>
              <input v-model="draft.name" class="admin-input" type="text" placeholder="Business or dealer name">
            </label>

            <div class="admin-grid-2">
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
          </div>
          <div class="admin-form-section">
            <h3><AdminIcon name="pin" :size="18" />Branch location</h3>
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
              <label class="admin-field admin-field-full">
                <span class="admin-label">City / Municipality</span>
                <input v-model="draft.city" class="admin-input" type="text" list="dealer-cities" placeholder="City or municipality">
                <datalist id="dealer-cities">
                  <option v-for="city in cities" :key="city" :value="city" />
                </datalist>
              </label>
              <label class="admin-field admin-field-full">
                <span class="admin-label">Address</span>
                <input v-model="draft.address" class="admin-input" type="text" placeholder="Complete branch address">
              </label>
            </div>

            <AdminDealerPin v-model="coordinates" :dealer="draft" />
          </div>
          <p v-if="editorError" class="admin-error">
            <AdminIcon name="alert" :size="14" />
            {{ editorError }}
          </p>
        </div>

        <div class="admin-modal-foot">
          <span class="admin-help">Publish dealers to show changes on the website.</span>
          <button class="admin-btn admin-btn-ghost" type="button" @click="closeEditor">Cancel</button>
          <button class="admin-btn admin-btn-primary" type="button" @click="applyDealer">
            <AdminIcon name="check" :size="15" />
            {{ editingIndex >= 0 ? 'Update dealer' : 'Add to draft' }}
          </button>
        </div>
      </div>
    </div>
  </AdminModuleShell>
</template>

<style scoped>
.admin-table-toolbar { grid-template-columns: minmax(0,1.6fr) minmax(0,1.15fr) minmax(0,1fr) minmax(155px,.75fr); }
.admin-table-toolbar select { text-overflow: ellipsis; }
.result-info { grid-column: 1/-1; }
.admin-table { table-layout: fixed; }
.admin-table th:nth-child(3) { width: 158px; }
.admin-table th:last-child { width: 226px; }
.admin-table td { overflow-wrap: anywhere; }
.location-status { display: inline-flex; align-items: center; gap: 5px; padding: 5px 9px; border-radius: 20px; color: #3e6179; background: #edf5fb; font-weight: 600; font-size: 12px; white-space: nowrap; }
.location-status[data-location="Branch pin"] { color: #07653d; background: #e4f5e9; }
.location-status[data-location="List only"] { color: #8a540a; background: #fff3db; }
.admin-modal-backdrop { padding: 12px; }
.admin-modal { border-radius: 16px; max-height: 93dvh; }
.admin-modal-body { gap: 0; grid-template-columns: minmax(0,1fr); padding: var(--panel-pad); }
.admin-modal-body .admin-error { margin-top: 12px; }
.admin-modal-head,.admin-modal-foot { padding: 14px var(--panel-pad); }
.admin-modal-foot { position: sticky; bottom: 0; background: white; z-index: 1; align-items: center; flex-wrap: wrap; }
.admin-modal-foot .admin-help { margin-right: auto; flex: 1 1 205px; max-width: 295px; }
@media(max-width:960px) {
  .admin-table-toolbar { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .admin-table { min-width: 0; }
  .admin-table thead { display: none; }
  .admin-table tbody,.admin-table { display: block; }
  .admin-table tr { display: grid; grid-template-columns: 1fr auto; gap: 10px; align-items: center; padding: var(--panel-pad); }
  .admin-table tr + tr { border-top: 1px solid var(--ag-line); }
  .admin-table tbody td { padding: 0; border: 0; }
  .admin-table td:nth-child(-n+2) { grid-column: 1/-1; }
}
@media(max-width:560px) {
  .admin-table-toolbar .search-field,.location-filter { grid-column: 1/-1; }
  .admin-table-toolbar .location-filter { flex-direction: row; align-items: center; gap: 10px; }
  .location-filter .admin-select { flex: 1; }
  .admin-modal-foot .admin-help { flex-basis: 100%; max-width: none; }
}
@media(max-width:400px) {
  .admin-table td:last-child { grid-column: 1/-1; }
  .admin-table .row-actions .admin-btn { flex: 1; }
}
</style>
