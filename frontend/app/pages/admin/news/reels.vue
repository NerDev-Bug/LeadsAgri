<script setup lang="ts">
import { facebookReels, farmerVideos, studio } from '~/data/content'
import { websiteDestination } from '~/utils/siteFocus'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Real Farmers reels | LEADS Agri Admin' })

const { saveReels, saving } = useAdminContent()
const { push } = useAdminToast()
const published = () => Object.fromEntries(farmerVideos.flatMap(({ imageKey, href }) => {
  const home = studio.pages.home.fields
  return [[imageKey, home[imageKey] || ''], [imageKey + 'Title', home[imageKey + 'Title'] || ''],
    [imageKey + 'Url', home[imageKey + 'Url'] || href]]
}))
const fields = ref<Record<string, string>>(published())
const { dirty, savedAt, history, markPublished } = useModuleEdits(fields, saving)
const { pending, failed } = provideReelThumbnails(() => fields.value)
const runPublish = useAdminPublish(markPublished)

async function publish() {
  if (saving.value || pending.value) return
  if (failed.value >= 0) return push('Choose a thumbnail or keep the current image for reel ' + (failed.value + 1) + '.', 'error')
  const before = published()
  const changes: Record<string, string> = {}
  for (const [key, value] of Object.entries(fields.value)) {
    if (value === before[key]) continue
    if (key.endsWith('Url') && (!value.startsWith('https://') || !websiteDestination(value))) {
      return push('Enter a complete HTTPS video link for each reel.', 'error')
    }
    changes[key] = value.trim()
  }
  if (!Object.keys(changes).length) return
  await runPublish(() => saveReels(changes), {
    success: 'Real Farmers reels published to the homepage.',
    failure: 'Could not publish reels. Please try again.',
    conflict: 'The homepage changed. Reload and review the reels before publishing.',
  })
}
</script>

<template>
  <AdminModuleShell :saving="saving" title="Real Farmers reels"
    description="Edit the five handpicked stories. Paste a public Facebook video or Instagram reel link to preview its best available thumbnail.">
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/admin/news">Back to news</NuxtLink>
      <NuxtLink class="admin-btn admin-btn-soft" to="/#real-farmers" target="_blank">
        View on homepage <AdminIcon name="external" :size="14" />
      </NuxtLink>
    </template>
    <div class="reel-list">
      <p v-if="facebookReels.length" class="admin-help">
        The homepage also shows {{ facebookReels.length }} synced Facebook reels, newest first. Edit those reels on Facebook.
      </p>
      <article v-for="(video, index) in farmerVideos" :key="video.imageKey" class="admin-repeat-card reel-card">
        <h2><span class="admin-order-badge">{{ index + 1 }}</span>{{ fields[video.imageKey + 'Title'] || video.title }}</h2>
        <AdminReelFields v-model="fields" :video="video" />
      </article>
    </div>
    <AdminSaveBar :history="history" :dirty="dirty" :saving="saving" :disabled="pending || !dirty" :saved-at="savedAt"
      :label="pending ? 'Getting thumbnails…' : 'Publish reels'" @save="publish" />
  </AdminModuleShell>
</template>

<style scoped>
.reel-list { display: grid; gap: 16px; grid-template-columns: minmax(0,1fr); }
.reel-card h2 { display: flex; align-items: center; gap: 10px; font-size: 16px; font-weight: 650; overflow-wrap: anywhere; margin-bottom: 14px; }
</style>
