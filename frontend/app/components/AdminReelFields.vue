<script setup lang="ts">
import type { FarmerReel } from '~/data/content'

const { video } = defineProps<{ video: FarmerReel }>()
const fields = defineModel<Record<string, string>>({ required: true })
const covers = useReelThumbnails()
const state = computed(() => covers.status[video.imageKey])
onBeforeUnmount(() => covers.uploadingImage(video.imageKey, false))
function setImage(value: string) {
  covers.keep(video.imageKey)
  fields.value[video.imageKey] = value
}
</script>

<template>
  <div class="reel-fields">
    <div class="reel-copy">
      <label class="admin-field">
        <span class="admin-label">Story video link</span>
        <input v-model.trim="fields[video.imageKey + 'Url']" class="admin-input" type="url"
          :placeholder="video.href || 'https://www.facebook.com/reel/…'" maxlength="2048" autocomplete="off">
      </label>
      <div class="reel-status">
        <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" :disabled="state?.loading || (!video.href && !fields[video.imageKey + 'Url'])" @click="covers.retry(video.imageKey)">
          <AdminIcon name="refresh" :size="14" :class="{ 'admin-spin': state?.loading }" />
          {{ state?.loading ? 'Getting thumbnail…' : state?.error ? 'Retry thumbnail' : 'Refresh thumbnail' }}
        </button>
        <button v-if="state?.error && (fields[video.imageKey] || video.image)" class="admin-btn admin-btn-ghost admin-btn-sm" type="button" @click="covers.keep(video.imageKey)">
          Keep current image
        </button>
        <span role="status" :class="state?.error ? 'admin-error' : 'admin-help'">{{ state?.error || state?.message }}</span>
      </div>
      <label class="admin-field">
        <span class="admin-label">Story title</span>
        <input v-model="fields[video.imageKey + 'Title']" class="admin-input" :placeholder="video.title || 'Optional caption'" maxlength="200">
      </label>
    </div>
    <AdminImageField :model-value="fields[video.imageKey] || video.image" label="Story thumbnail" @update:model-value="setImage"
      @uploading="covers.uploadingImage(video.imageKey, $event)" />
  </div>
</template>

<style scoped>
.reel-fields,.reel-copy { display: grid; min-width: 0; grid-template-columns: minmax(0,1fr); gap: 14px; align-content: start; }
.reel-status { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.reel-status span { overflow-wrap: anywhere; }
.reel-fields :deep(.admin-image-preview) { width: 112px; aspect-ratio: 9/16; }
.reel-fields :deep(.admin-image-controls) { min-width: 0; }
@media(min-width: 1000px) {
  .reel-card .reel-fields { grid-template-columns: 1.25fr 1fr; gap: 4%; }
}
</style>
