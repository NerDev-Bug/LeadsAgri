<script setup lang="ts">
import { crops, setHomeCardLink, type CardItem } from '~/data/content'
import { clone } from '~/utils/clone'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'Crop Solutions | LEADS Agri Content Studio' })

const { save, saving } = useAdminContent()

const items = ref<CardItem[]>(clone(crops))
const cropDestinations = useAdminDestinations(() => items.value.map(item => ({
  label: item.title || 'Crop page',
  to: item.to,
})))
const { dirty, savedAt, history, markPublished } = useModuleEdits(items, saving)
const runPublish = useAdminPublish(markPublished)

async function publish() {
  await runPublish(() => save('crops', items.value), {
    success: 'Crop cards published to the website.',
    failure: 'Could not publish crop cards. Please try again.',
  })
}
</script>

<template>
  <AdminModuleShell
    :saving="saving"
    title="Crop Solutions"
    description="Edit the homepage cards and their links. Each crop keeps its own page with stage-by-stage guidance."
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

    <AdminRecordList noun="crop" :labels="items.map(item => item.title)">
      <article v-for="(item, index) in items" :key="index" class="admin-repeat-card">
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
            <AdminListActions v-model="items" :index="index" label="crop" />
          </div>
        </header>

        <div class="admin-repeat-grid">
          <div class="admin-repeat-copy">
            <label class="admin-field">
              <span class="admin-label">Crop name</span>
              <input v-model="item.title" class="admin-input" type="text">
            </label>

            <label class="admin-field">
                <span class="admin-label">Homepage card title</span>
                <input v-model="item.homeTitle" class="admin-input" :placeholder="item.title">
              </label>

              <label class="admin-field">
              <span class="admin-label">Text</span>
              <textarea v-model="item.text" class="admin-textarea" />
            </label>

            <label class="admin-field">
              <span class="admin-label">Homepage card link</span>
              <AdminDestinationSelect :model-value="item.homeTo || item.to" :destinations="cropDestinations"
                @update:model-value="setHomeCardLink(item, $event)" />
            </label>
          </div>

          <AdminImageField v-model="item.image" label="Crop image" />
        </div>
      </article>
    </AdminRecordList>

    <AdminSaveBar :history="history" :dirty="dirty" :saving="saving" :saved-at="savedAt" label="Publish crop cards" @save="publish" />
  </AdminModuleShell>
</template>
