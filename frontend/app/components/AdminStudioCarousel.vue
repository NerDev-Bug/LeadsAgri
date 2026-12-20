<script setup lang="ts">
import type { AdminDestination } from '~/composables/useAdminDestinations'
import { carouselSlides, newSlide, type CarouselSlide } from '~/utils/studioCarousel'
import { moveItem } from '~/utils/adminList'

const props = defineProps<{ destinations: AdminDestination[], initialIndex?: number, part?: string, cards?: boolean }>()
const unit = computed(() => props.cards ? 'card' : 'slide')
const model = defineModel<unknown>({ required: true })
const emit = defineEmits<{ select: [index: number] }>()
const slides = computed(() => carouselSlides(model.value))
const index = ref(props.initialIndex ?? 0)
const current = computed(() => slides.value[index.value])
watch(() => slides.value.length, length => { index.value = Math.max(0, Math.min(index.value, length - 1)) })
watch(() => props.initialIndex, next => { index.value = next ?? 0 })

function select(next: number) {
  index.value = next
  emit('select', next)
}

function update(patch: Partial<CarouselSlide>) {
  model.value = slides.value.map((slide, i) => i === index.value ? { ...slide, ...patch } : slide)
}

function add() {
  const next = [...slides.value, { ...newSlide(), title: 'New ' + unit.value }]
  model.value = next
  select(next.length - 1)
}

function remove() {
  if (slides.value.length <= 1) return
  const next = slides.value.filter((_, i) => i !== index.value)
  model.value = next
  select(Math.min(index.value, next.length - 1))
}

function move(direction: number) {
  const copy = [...slides.value]
  if (!moveItem(copy, index.value, index.value + direction)) return
  model.value = copy
  select(index.value + direction)
}
</script>

<template>
  <div class="carousel-editor">
    <div class="slide-picker" role="group" :aria-label="cards ? 'Cards' : 'Slides'">
      <button v-for="(slide, i) in slides" :key="i" type="button" :aria-label="(cards ? 'Card ' : 'Slide ') + (i + 1)"
        :aria-pressed="index === i" @click="select(i)">
        <img v-if="slide.image" :src="slide.image" alt="">
        <span>{{ i + 1 }}</span>
      </button>
    </div>
    <div v-if="!part" class="slide-actions">
      <button type="button" class="admin-btn admin-btn-soft admin-btn-sm" @click="add">
        <AdminIcon name="plus" :size="14" /> Add {{ unit }}
      </button>
      <button type="button" class="admin-btn admin-btn-ghost admin-btn-icon" :aria-label="'Move ' + unit + ' earlier'" :disabled="!index" @click="move(-1)">
        <AdminIcon name="chevronLeft" :size="16" />
      </button>
      <button type="button" class="admin-btn admin-btn-ghost admin-btn-icon" :aria-label="'Move ' + unit + ' later'" :disabled="index >= slides.length - 1" @click="move(1)">
        <AdminIcon name="chevronRight" :size="16" />
      </button>
      <button type="button" class="admin-btn admin-btn-soft admin-btn-icon" :aria-label="'Archive ' + unit" :disabled="slides.length <= 1" @click="remove">
        <AdminIcon name="archive" :size="15" />
      </button>
    </div>
    <template v-if="current">
      <template v-if="!part || part === 'image'">
        <AdminImageField :key="index" :model-value="current.image" :label="cards ? 'Card image' : 'Slide image'" @update:model-value="update({ image: $event })" />
        <label class="admin-field">
          <span class="admin-label">Image description</span>
          <input class="admin-input" type="text" :value="current.alt" @input="update({ alt: ($event.target as HTMLInputElement).value })">
        </label>
      </template>
      <label v-if="!part || part === 'heading'" class="admin-field">
        <span class="admin-label">{{ cards ? 'Card title' : 'Slide title' }}</span>
        <input class="admin-input" type="text" :value="current.title" @input="update({ title: ($event.target as HTMLInputElement).value })">
      </label>
      <label v-if="!part || part === 'text'" class="admin-field">
        <span class="admin-label">Caption</span>
        <textarea class="admin-textarea" :value="current.caption" @input="update({ caption: ($event.target as HTMLTextAreaElement).value })" />
      </label>
      <template v-if="!part || part === 'button'">
        <label class="admin-field">
          <span class="admin-label">Button text</span>
          <input class="admin-input" type="text" :value="current.ctaLabel" @input="update({ ctaLabel: ($event.target as HTMLInputElement).value })">
        </label>
        <label class="admin-field">
          <span class="admin-label">Button link</span>
          <AdminDestinationSelect optional :model-value="current.ctaTo" :destinations="destinations" @update:model-value="update({ ctaTo: $event })" />
        </label>
      </template>
    </template>
  </div>
</template>

<style scoped>
.carousel-editor { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); }
.slide-actions, .slide-picker { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }
.slide-picker button { position: relative; border: 2px solid transparent; border-radius: 9px; overflow: hidden; width: 54px; height: 43px; background: #e6f5eb; }
.slide-picker button[aria-pressed=true] { border-color: #078450; box-shadow: 0 0 0 1px #078450; }
.slide-picker img { width: 100%; height: 100%; object-fit: cover; }
.slide-picker span { position: absolute; bottom: 2px; left: 2px; background: #103e30e6; color: white; padding: 1px 5px; border-radius: 4px; font-size: 11px; }
.slide-actions button:first-child { margin-right: auto; }
</style>
