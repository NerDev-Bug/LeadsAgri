<script setup lang="ts">
import { slides, type Slide } from '~/data/content'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'Hero Slides | LEADS Agri Content Studio' })

const { save, saving } = useAdminContent()
const { push } = useAdminToast()

const items = ref<Slide[]>(JSON.parse(JSON.stringify(slides)))
const baseline = ref(JSON.stringify(items.value))
const savedAt = ref<string | null>(null)
const dirty = computed(() => JSON.stringify(items.value) !== baseline.value)

function addSlide() {
  items.value.push({
    image: '/leads/banner-1.webp',
    label: 'New homepage banner',
    title: 'A new story for Filipino farmers',
    description: 'Add a short, farmer-friendly supporting line here.',
    cta: 'Learn more',
    to: '/',
    external: false,
  })
}

function move(index: number, direction: number) {
  const target = index + direction
  if (target < 0 || target >= items.value.length) return
  const [item] = items.value.splice(index, 1)
  if (item) items.value.splice(target, 0, item)
}

function remove(index: number) {
  const item = items.value[index]
  if (!item) return
  if (!window.confirm(`Remove “${item.title || item.label || 'this slide'}” from the carousel?`)) return
  items.value.splice(index, 1)
}

function syncExternal(item: Slide) {
  item.external = /^https?:\/\//i.test(item.to)
}

async function publish() {
  if (!items.value.length) {
    push('Keep at least one hero slide in the carousel.', 'error')
    return
  }

  for (const item of items.value) {
    syncExternal(item)
  }

  try {
    await save('hero', { slides: items.value })
    baseline.value = JSON.stringify(items.value)
    savedAt.value = 'just now'
    push('Hero slides published to the website.')
  }
  catch {
    push('Could not publish hero slides. Please check your connection and try again.', 'error')
  }
}
</script>

<template>
  <AdminModuleShell
    title="Hero Slides"
    description="Control the five rotating banners at the top of the homepage. Keep headlines short and destinations accurate."
    icon="slides"
  >
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/" target="_blank">
        View homepage
        <AdminIcon name="external" :size="14" />
      </NuxtLink>
      <button class="admin-btn admin-btn-soft" type="button" @click="addSlide">
        <AdminIcon name="plus" :size="15" />
        Add slide
      </button>
    </template>

    <div class="admin-repeat-list">
      <article v-for="(item, index) in items" :key="index" class="admin-repeat-card">
        <header class="admin-repeat-head">
          <div class="admin-repeat-title">
            <span class="admin-order-badge">{{ index + 1 }}</span>
            <strong>{{ item.title || item.label || 'Untitled slide' }}</strong>
            <span class="admin-pill" :class="item.external ? 'warn' : ''">
              {{ item.external ? 'External link' : 'Internal page' }}
            </span>
          </div>
          <div class="admin-repeat-actions">
            <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Move slide up" :disabled="index === 0" @click="move(index, -1)">
              <AdminIcon name="chevronLeft" :size="15" style="transform: rotate(90deg);" />
            </button>
            <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Move slide down" :disabled="index === items.length - 1" @click="move(index, 1)">
              <AdminIcon name="chevronRight" :size="15" style="transform: rotate(90deg);" />
            </button>
            <button class="admin-btn admin-btn-danger admin-btn-icon" type="button" aria-label="Remove slide" @click="remove(index)">
              <AdminIcon name="trash" :size="15" />
            </button>
          </div>
        </header>

        <div class="admin-repeat-grid">
          <div class="admin-repeat-copy">
            <label class="admin-field">
              <span class="admin-label">Headline</span>
              <input v-model="item.title" class="admin-input" type="text" placeholder="Main banner headline">
            </label>

            <label class="admin-field">
              <span class="admin-label">Supporting copy</span>
              <textarea v-model="item.description" class="admin-textarea" placeholder="One or two short sentences." />
            </label>

            <div class="admin-grid-2">
              <label class="admin-field">
                <span class="admin-label">Button label</span>
                <input v-model="item.cta" class="admin-input" type="text" placeholder="Learn more">
              </label>

              <label class="admin-field">
                <span class="admin-label">Destination</span>
                <input v-model="item.to" class="admin-input" type="text" placeholder="/about-us or https://…" @input="syncExternal(item)">
              </label>
            </div>

            <label class="admin-field">
              <span class="admin-label">Accessibility label <span class="optional">optional</span></span>
              <input v-model="item.label" class="admin-input" type="text" placeholder="Short description of the slide">
              <span class="admin-help">Read by screen readers. Defaults to the button label.</span>
            </label>
          </div>

          <AdminImageField v-model="item.image" label="Slide image" />
        </div>
      </article>

      <div v-if="!items.length" class="admin-empty">
        No slides yet. Add a slide to start building the homepage carousel.
      </div>
    </div>

    <button class="admin-btn admin-btn-ghost" type="button" style="margin-top: 14px;" @click="addSlide">
      <AdminIcon name="plus" :size="15" />
      Add another slide
    </button>

    <AdminSaveBar :dirty="dirty" :saving="saving" :saved-at="savedAt" label="Publish hero slides" @save="publish" />
  </AdminModuleShell>
</template>
