<script setup lang="ts">
import { asset, farmerVideos, type HomepageSettings, type StudioTheme } from '~/data/content'
import { siteFocus } from '~/utils/siteFocus'
import type { AdminDestination } from '~/composables/useAdminDestinations'

const props = defineProps<{ section: string, destinations: AdminDestination[], part?: string, field?: string }>()
const homepage = defineModel<Omit<HomepageSettings, 'seedCards'>>({ required: true })
const fields = defineModel<Record<string, string>>('fields', { required: true })
const theme = defineModel<StudioTheme>('theme', { required: true })
const intro = computed(() => {
  const key = props.section
  if (key === 'solutions' || key === 'seeds' || key === 'tips' || key === 'farmers' || key === 'dealer' || key === 'news') {
    return homepage.value[key]
  }
})
const action = computed(() => !props.part || props.part === 'button' || props.part === 'link')
const story = computed(() => props.section === 'farmers' && props.part
  ? farmerVideos.find(video => video.imageKey === props.field) : undefined)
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
  <AdminImageField v-if="band && (!part || (section === 'digisaka' && part === 'image'))" :key="band" v-model="theme[band]" :label="section === 'digisaka' ? 'Banner image' : 'Background image'" />
  <AdminImageField v-if="!story && part === 'image' && field && asset(field)" :key="field" :model-value="fields[field] || asset(field)"
    label="Image" @update:model-value="fields[field] = $event" />
  <label v-if="section === 'digisaka' && (!part || part === 'link')" class="admin-field">
    <span class="admin-label">Banner link</span>
    <AdminDestinationSelect :model-value="fields.digisakaTo || 'https://digisaka.app'"
      :destinations="[{ label: 'Digisaka', to: 'https://digisaka.app' }, ...destinations]" @update:model-value="fields.digisakaTo = $event" />
  </label>
  <template v-if="section === 'search'">
    <label class="admin-field">
      <span class="admin-label">Search box text</span>
      <input v-model="homepage.searchPlaceholder" class="admin-input" type="text">
    </label>
    <label class="admin-field">
      <span class="admin-label">{{ siteFocus.enabled ? 'Products link text' : 'Search help text' }}</span>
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
    <label v-if="!part || part === 'heading'" class="admin-field">
      <span class="admin-label">Title</span>
      <input v-model="intro.title" class="admin-input" type="text">
    </label>
    <label v-if="!part || part === 'text'" class="admin-field">
      <span class="admin-label">Text</span>
      <textarea v-model="intro.text" class="admin-textarea" />
    </label>
  </template>
  <template v-if="action && (!part || field !== 'dealerChoose') && (section === 'seeds' || section === 'dealer')">
    <label class="admin-field">
      <span class="admin-label">Button text</span>
      <input v-model="homepage[section].cta" class="admin-input" type="text">
    </label>
    <label class="admin-field">
      <span class="admin-label">Button link</span>
      <AdminDestinationSelect v-model="fields[section === 'seeds' ? 'seedsCtaTo' : 'dealerCtaTo']" :destinations="destinations" />
    </label>
  </template>
  <template v-if="section === 'dealer' && (!part || field === 'dealerChoose')">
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
  <template v-else-if="story">
    <AdminImageField :model-value="fields[story.imageKey] || story.image" label="Story thumbnail" @update:model-value="fields[story.imageKey] = $event" />
    <label class="admin-field">
      <span class="admin-label">Story title</span>
      <input v-model="fields[story.imageKey + 'Title']" class="admin-input" :placeholder="story.title">
    </label>
    <label class="admin-field">
      <span class="admin-label">Story video link</span>
      <input v-model="fields[story.imageKey + 'Url']" class="admin-input" type="url" :placeholder="story.href">
    </label>
  </template>
  <template v-else-if="action && section === 'farmers'">
    <label class="admin-field">
      <span class="admin-label">Farmers button text</span>
      <input v-model="fields.farmersCta" class="admin-input" type="text">
    </label>
    <label class="admin-field">
      <span class="admin-label">Farmers button link</span>
      <input v-if="siteFocus.enabled" v-model="fields.farmersCtaUrl" class="admin-input" type="url">
      <AdminDestinationSelect v-else v-model="fields.farmersCtaUrl" :destinations="destinations" />
    </label>
    <template v-if="!part">
      <details v-for="(video, index) in farmerVideos" :key="video.imageKey" class="admin-form-section">
        <summary class="cursor-pointer text-sm font-semibold">Story {{ index + 1 }} · {{ fields[video.imageKey + 'Title'] || video.title }}</summary>
        <AdminImageField :model-value="fields[video.imageKey] || video.image" label="Story thumbnail" @update:model-value="fields[video.imageKey] = $event" />
        <label class="admin-field">
          <span class="admin-label">Story title</span>
          <input v-model="fields[video.imageKey + 'Title']" class="admin-input" :placeholder="video.title">
        </label>
        <label class="admin-field">
          <span class="admin-label">Story video link</span>
          <input v-model="fields[video.imageKey + 'Url']" class="admin-input" type="url" :placeholder="video.href">
        </label>
      </details>
    </template>
  </template>
  <template v-else-if="action && section === 'news'">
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
