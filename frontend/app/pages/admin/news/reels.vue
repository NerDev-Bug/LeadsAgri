<script setup lang="ts">
import { facebookReels, farmerVideos, manualReels, reelId, studio, type FarmerReel } from '~/data/content'
import { websiteDestination } from '~/utils/siteFocus'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Real Farmers reels' })

const { saveReels, saving } = useAdminContent()
const { push } = useAdminToast()
function published() {
  const home = studio.pages.home.fields
  const fields: Record<string, string> = {}
  for (const { imageKey, href } of farmerVideos) {
    fields[imageKey] = home[imageKey] || ''
    fields[imageKey + 'Title'] = home[imageKey + 'Title'] || ''
    fields[imageKey + 'Url'] = home[imageKey + 'Url'] || href
  }
  for (const { imageKey, image, title, href } of manualReels) {
    fields[imageKey] = image
    fields[imageKey + 'Title'] = title
    fields[imageKey + 'Url'] = href
  }
  return fields
}

const readReels = () => ({ keys: manualReels.map(item => item.imageKey), fields: published() })
const draft = ref(readReels())
const videos = computed<FarmerReel[]>(() => [
  ...draft.value.keys.map(imageKey => ({ imageKey, image: '', href: '', title: '' })),
  ...farmerVideos,
])
const { dirty, savedAt, history, markPublished, followPublished } = useModuleEdits(draft, saving, () => draft.value.keys.length)
const { pending, failed, uploading, resetObservers } = provideReelThumbnails(() => draft.value.fields, () => videos.value)
followPublished(['studio', 'manualReels'], () => {
  resetObservers()
  return readReels()
}, () => pending.value)
const runPublish = useAdminPublish(markPublished)
const savedKeys = computed(() => new Set(manualReels.map(item => item.imageKey)))

function focusLink(key: string) {
  nextTick(() => {
    const card = document.getElementById(key)
    scrollToAdminSection(card)
    card?.querySelector<HTMLInputElement>('input[type=url]')?.focus({ preventScroll: true })
  })
}

function addReel() {
  const key = 'manualReel-' + crypto.randomUUID()
  const { keys, fields } = draft.value
  keys.unshift(key)
  fields[key] = fields[key + 'Url'] = fields[key + 'Title'] = ''
  focusLink(key)
}

function removeReel(key: string) {
  if (savedKeys.value.has(key) && !window.confirm('Remove this manual entry when you publish? The original social media post will remain.')) return
  draft.value.keys = draft.value.keys.filter(id => id !== key)
  push(savedKeys.value.has(key) ? 'Reel removed from the draft. Publish to update the homepage.' : 'Reel draft discarded.', 'danger')
  for (const suffix of ['', 'Url', 'Title']) delete draft.value.fields[key + suffix]
}

function invalid(key: string, message: string) {
  focusLink(key)
  push(message, 'error')
}

async function publish() {
  if (saving.value || pending.value) return
  if (failed.value >= 0) {
    const video = videos.value[failed.value]!
    const hasImage = draft.value.fields[video.imageKey] || video.image
    const hint = hasImage ? 'Choose a thumbnail or keep the current image' : 'Upload or choose a cover'
    return invalid(video.imageKey, hint + ' for reel ' + (failed.value + 1) + '.')
  }
  const { fields, keys } = draft.value
  const before = published()
  const changes: Record<string, string> = {}
  const seen = new Set<string>()
  for (const { imageKey } of farmerVideos) {
    const href = fields[imageKey + 'Url'] || ''
    seen.add(reelId(href))
    for (const key of [imageKey, imageKey + 'Title', imageKey + 'Url']) {
      const value = fields[key]?.trim() || ''
      if (value === before[key]) continue
      if (key.endsWith('Url') && (!value.startsWith('https://') || !websiteDestination(value))) {
        return invalid(imageKey, 'Enter a complete HTTPS video link for this reel.')
      }
      changes[key] = value
    }
  }

  const manual: FarmerReel[] = []
  for (const key of keys) {
    const href = fields[key + 'Url']?.trim() || ''
    const title = fields[key + 'Title']?.trim() || ''
    const image = fields[key] || ''
    if (!href.startsWith('https://') || !websiteDestination(href)) {
      return invalid(key, 'Paste a public Facebook or Instagram reel link.')
    }
    if (seen.has(reelId(href))) return invalid(key, 'This reel is already in the list. Use a different link.')
    if (!image) return invalid(key, 'Upload or choose a cover for this reel before publishing.')
    seen.add(reelId(href))
    manual.push({ imageKey: key, href, title, image })
  }
  const changed = manual.length !== manualReels.length || manual.some((item, index) => {
    const original = manualReels[index]
    return !original || item.imageKey !== original.imageKey || item.href !== original.href
      || item.image !== original.image || item.title !== original.title
  })
  if (!Object.keys(changes).length && !changed) {
    markPublished()
    return push('No changes to publish.', 'info')
  }
  await runPublish(() => saveReels(changes, changed ? manual : undefined), {
    success: 'Real Farmers reels published to the homepage.',
    failure: 'Could not publish reels. Please try again.',
    conflict: 'The homepage or reel list changed. Reload and review the reels before publishing.',
  })
}
</script>

<template>
  <AdminModuleShell :saving="saving" title="Real Farmers reels"
    description="Add a public Facebook or Instagram link. If the cover is unavailable, upload a portrait image.">
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/admin/news">Back to news</NuxtLink>
      <NuxtLink class="admin-btn admin-btn-soft" to="/#real-farmers" target="_blank">
        View on homepage <AdminIcon name="external" :size="14" />
      </NuxtLink>
      <button type="button" class="admin-btn admin-btn-primary" @click="addReel">
        <AdminIcon name="plus" :size="16" /> Add reel
      </button>
    </template>
    <div class="reel-list">
      <p v-if="facebookReels.length" class="admin-help synced">
        <AdminIcon name="refresh" :size="16" /> The homepage shows {{ facebookReels.length }} synced Facebook reels first, followed by manual entries. Edit synced posts on Facebook.
      </p>
      <article v-for="(video, index) in videos" :id="video.imageKey" :key="video.imageKey" class="admin-panel reel-card">
        <div class="admin-panel-head">
          <h2><span class="admin-order-badge">{{ index + 1 }}</span>{{ draft.fields[video.imageKey + 'Title'] || video.title || 'Manual reel' }}</h2>
          <button v-if="index < draft.keys.length" type="button" class="admin-btn admin-btn-danger admin-btn-sm"
            @click="removeReel(video.imageKey)">
            <AdminIcon name="trash" :size="14" /> {{ savedKeys.has(video.imageKey) ? 'Remove reel' : 'Discard draft' }}
          </button>
        </div>
        <div class="admin-panel-body">
          <AdminReelFields v-model="draft.fields" :video="video" />
        </div>
      </article>
    </div>
    <AdminSaveBar :history="history" :dirty="dirty" :saving="saving" :pending="pending" :disabled="pending || !dirty" :saved-at="savedAt"
      :label="uploading ? 'Uploading cover…' : pending ? 'Getting thumbnails…' : 'Publish reels'" @save="publish" />
  </AdminModuleShell>
</template>

<style scoped>
.reel-list { display: grid; gap: 16px; grid-template-columns: minmax(0,1fr); }
.reel-list > .admin-panel.reel-card { margin-top: 0; scroll-margin-top: 12px; }
.reel-card h2,.synced { display: flex; align-items: center; gap: 10px; overflow-wrap: anywhere; }
.synced { margin: 0; padding: 12px; color: #285d46; background: #e6f3eb; border-radius: 9px; }
.synced svg { flex: none; }
</style>
