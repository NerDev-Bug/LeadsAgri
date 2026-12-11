<script setup lang="ts">
import { crops, type CardItem } from '~/data/content'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'Crop Solutions | LEADS Agri Content Studio' })

const { save, saving } = useAdminContent()
const { push } = useAdminToast()

const items = ref<CardItem[]>(JSON.parse(JSON.stringify(crops)))
const cropDestinations = useAdminDestinations(() => items.value.map(item => ({
  label: item.title || 'Crop page',
  to: item.to,
})))
const baseline = ref(JSON.stringify(items.value))
const savedAt = ref<string | null>(null)
const dirty = computed(() => JSON.stringify(items.value) !== baseline.value)

function move(index: number, direction: number) {
  const target = index + direction
  if (target < 0 || target >= items.value.length) return
  const [item] = items.value.splice(index, 1)
  if (item) items.value.splice(target, 0, item)
}

async function publish() {
  try {
    await save('crops', items.value)
    baseline.value = JSON.stringify(items.value)
    savedAt.value = 'just now'
    push('Crop cards published to the website.')
  }
  catch {
    push('Could not publish crop cards. Please try again.', 'error')
  }
}
</script>

<template>
  <AdminModuleShell
    title="Crop Solutions"
    description="Edit the six crop cards shown on the homepage. Each card opens an existing crop journey with stage-by-stage guidance."
    icon="sprout"
  >
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/#solutions-by-crop" target="_blank">
        View crop section
        <AdminIcon name="external" :size="14" />
      </NuxtLink>
    </template>

    <div class="admin-empty" style="margin-bottom: 14px; text-align: left; color: #596f5e;">
      <strong>Crop names connect to the bundled stage guide.</strong>
      Keep “Rice”, “Corn”, “Upland Vegetables”, “Lowland Vegetables”, “Mango”, and “Sugarcane” unchanged
      unless the crop-stage data has been updated as well.
    </div>

    <div class="admin-repeat-list">
      <article v-for="(item, index) in items" :key="item.title + index" class="admin-repeat-card">
        <header class="admin-repeat-head">
          <div class="admin-repeat-title">
            <span class="admin-order-badge">{{ index + 1 }}</span>
            <strong>{{ item.title || 'Untitled crop' }}</strong>
            <span class="admin-repeat-meta">{{ item.to }}</span>
          </div>
          <div class="admin-repeat-actions">
            <NuxtLink class="admin-btn admin-btn-ghost admin-btn-icon" :to="item.to" target="_blank" aria-label="Open crop page">
              <AdminIcon name="external" :size="15" />
            </NuxtLink>
            <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Move crop up" :disabled="index === 0" @click="move(index, -1)">
              <AdminIcon name="chevronLeft" :size="15" style="transform: rotate(90deg);" />
            </button>
            <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Move crop down" :disabled="index === items.length - 1" @click="move(index, 1)">
              <AdminIcon name="chevronRight" :size="15" style="transform: rotate(90deg);" />
            </button>
          </div>
        </header>

        <div class="admin-repeat-grid">
          <div class="admin-repeat-copy">
            <label class="admin-field">
              <span class="admin-label">Crop name</span>
              <input v-model="item.title" class="admin-input" type="text">
            </label>

            <label class="admin-field">
              <span class="admin-label">Text</span>
              <textarea v-model="item.text" class="admin-textarea" />
            </label>

            <label class="admin-field">
              <span class="admin-label">Link</span>
              <AdminDestinationSelect v-model="item.to" :destinations="cropDestinations" />
            </label>
          </div>

          <AdminImageField v-model="item.image" label="Crop image" />
        </div>
      </article>
    </div>

    <AdminSaveBar :dirty="dirty" :saving="saving" :saved-at="savedAt" label="Publish crop cards" @save="publish" />
  </AdminModuleShell>
</template>
