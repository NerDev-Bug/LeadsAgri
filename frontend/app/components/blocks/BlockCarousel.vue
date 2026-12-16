<script setup lang="ts">
import type { StudioPageBlock } from '~/data/content'
import { carouselSlides } from '~/utils/studioCarousel'

const props = defineProps<{ block: StudioPageBlock, pageKey: string }>()
const slides = computed(() => carouselSlides(props.block.props.slides))
const index = ref(0)
const current = computed(() => slides.value[index.value])
const selection = useState<{ blockId: string, index: number } | null>('studio:carousel', () => null)

watch(selection, selected => {
  if (selected?.blockId === props.block.id) index.value = selected.index
})
watch(() => slides.value.length, count => {
  index.value = Math.max(0, Math.min(index.value, count - 1))
})

function shift(direction: number) {
  const count = slides.value.length
  index.value = (index.value + direction + count) % count
}
</script>

<template>
  <div v-if="current" class="block-carousel" role="region" aria-roledescription="carousel" aria-label="Highlights"
    :data-carousel-index="index" @keydown.left.prevent="shift(-1)" @keydown.right.prevent="shift(1)">
    <div class="slide" aria-live="polite" aria-atomic="true">
      <img v-if="current.image" :src="current.image" :alt="current.alt || ''">
      <div class="slide-copy">
        <span class="counter">{{ index + 1 }} / {{ slides.length }}</span>
        <h2 v-if="current.title">{{ current.title }}</h2>
        <p v-if="current.caption">{{ current.caption }}</p>
        <NuxtLink v-if="current.ctaLabel && current.ctaTo" class="btn" :to="current.ctaTo">{{ current.ctaLabel }}</NuxtLink>
      </div>
    </div>
    <div v-if="slides.length > 1" class="controls">
      <button type="button" aria-label="Previous slide" @click="shift(-1)">‹</button>
      <button type="button" aria-label="Next slide" @click="shift(1)">›</button>
    </div>
  </div>
</template>

<style scoped>
.block-carousel { position: relative; max-width: 1200px; width: 90%; margin: clamp(20px, 4vw, 60px) auto; background: var(--leads-soft); border-radius: 22px; }
.slide { display: flex; align-items: stretch; }
.slide img { width: 50%; object-fit: cover; border-radius: 22px 0 0 22px; max-height: 480px; }
.slide-copy { padding: clamp(24px, 5vw, 80px); padding-bottom: 94px; flex: 1; min-width: 0; overflow-wrap: anywhere; align-self: center; }
.counter { color: var(--leads-primary-dark); font-weight: 700; letter-spacing: .12em; font-size: .85rem; }
.block-carousel .slide-copy h2 { margin: 12px 0; font-size: clamp(24px, 3vw, 44px); color: var(--leads-heading); line-height: 1.1; }
.block-carousel .slide-copy p { font-size: 1rem; margin: 0; white-space: pre-line; }
.slide-copy .btn { margin-top: 18px; }
.controls { position: absolute; bottom: 22px; right: 24px; display: flex; gap: 8px; }
.controls button { width: 44px; height: 44px; padding: 0 0 4px; background: var(--leads-primary); border-radius: 50%; line-height: 1; font-size: 28px; }
.controls button:hover { background: var(--leads-primary-dark); }
@media (max-width: 700px) {
  .slide { flex-direction: column; }
  .slide img { width: 100%; aspect-ratio: 16/9; border-radius: 22px 22px 0 0; }
  .slide-copy { width: 100%; }
}
</style>
