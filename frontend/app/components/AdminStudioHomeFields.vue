<script setup lang="ts">
import type { HomepageSettings, StudioTheme } from '~/data/content'
import type { AdminDestination } from '~/composables/useAdminDestinations'

const props = defineProps<{ section: string, destinations: AdminDestination[] }>()
const homepage = defineModel<Omit<HomepageSettings, 'seedCards'>>({ required: true })
const fields = defineModel<Record<string, string>>('fields', { required: true })
const theme = defineModel<StudioTheme>('theme', { required: true })
const intro = computed(() => {
  const key = props.section
  if (key === 'solutions' || key === 'seeds' || key === 'tips' || key === 'farmers' || key === 'dealer' || key === 'news') {
    return homepage.value[key]
  }
})
const band = computed(() => {
  switch (props.section) {
    case 'seeds': return 'seedBand'
    case 'tips': return 'tipsBand'
    case 'dealer': return 'dealerBand'
    case 'digisaka': return 'digisakaBand'
  }
})
</script>

<template>
  <AdminImageField v-if="band" :key="band" v-model="theme[band]" :label="section === 'digisaka' ? 'Banner image' : 'Background image'" />
  <template v-if="section === 'search'">
    <label class="admin-field">
      <span class="admin-label">Search box text</span>
      <input v-model="homepage.searchPlaceholder" class="admin-input" type="text">
    </label>
    <label class="admin-field">
      <span class="admin-label">Search help text</span>
      <input v-model="fields.searchHelper" class="admin-input" type="text">
    </label>
    <label class="admin-field">
      <span class="admin-label">Popular searches title</span>
      <input v-model="fields.popularLabel" class="admin-input" type="text">
    </label>
    <AdminStudioList v-model="fields.popular" label="Popular searches" item="search" separator="," />
    <label class="admin-field">
      <span class="admin-label">No result text</span>
      <input v-model="fields.noSuggestions" class="admin-input" type="text">
    </label>
  </template>
  <template v-if="intro">
    <label class="admin-field">
      <span class="admin-label">Title</span>
      <input v-model="intro.title" class="admin-input" type="text">
    </label>
    <label class="admin-field">
      <span class="admin-label">Text</span>
      <textarea v-model="intro.text" class="admin-textarea" />
    </label>
  </template>
  <template v-if="section === 'seeds' || section === 'dealer'">
    <label class="admin-field">
      <span class="admin-label">Button text</span>
      <input v-model="homepage[section].cta" class="admin-input" type="text">
    </label>
    <label class="admin-field">
      <span class="admin-label">Button link</span>
      <AdminDestinationSelect v-model="fields[section === 'seeds' ? 'seedsCtaTo' : 'dealerCtaTo']" :destinations="destinations" />
    </label>
  </template>
  <template v-if="section === 'dealer'">
    <label class="admin-field">
      <span class="admin-label">Dealer question</span>
      <input v-model="fields.dealerSelect" class="admin-input" type="text">
    </label>
    <label class="admin-field">
      <span class="admin-label">Select location button text</span>
      <input v-model="fields.dealerChoose" class="admin-input" type="text">
    </label>
    <label class="admin-field">
      <span class="admin-label">Select location button link</span>
      <AdminDestinationSelect v-model="fields.dealerChooseTo" :destinations="destinations" />
    </label>
  </template>
  <template v-else-if="section === 'farmers'">
    <label class="admin-field">
      <span class="admin-label">Farmers button text</span>
      <input v-model="fields.farmersCta" class="admin-input" type="text">
    </label>
    <label class="admin-field">
      <span class="admin-label">Farmers button link</span>
      <AdminDestinationSelect v-model="fields.farmersCtaUrl" :destinations="destinations" />
    </label>
  </template>
  <template v-else-if="section === 'news'">
    <label class="admin-field">
      <span class="admin-label">View all news text</span>
      <input v-model="fields.viewAllNews" class="admin-input" type="text">
    </label>
    <label class="admin-field">
      <span class="admin-label">View all news link</span>
      <AdminDestinationSelect v-model="fields.viewAllNewsTo" :destinations="destinations" />
    </label>
  </template>
</template>
