<script setup lang="ts">
import type { StudioPageBlock } from '~/data/content'

const props = defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const propsData = computed(() => props.block.props as Record<string, string>)
const imageRight = computed(() => (propsData.value.imagePosition || 'right') === 'right')
</script>

<template>
  <section class="studio-rich-block">
    <div class="studio-rich-inner" :class="{ 'image-left': !imageRight }">
      <div class="studio-rich-copy">
        <small v-if="propsData.eyebrow" class="studio-eyebrow">{{ propsData.eyebrow }}</small>
        <h2 v-if="propsData.title">{{ propsData.title }}</h2>
        <p v-if="propsData.body || propsData.textLinkLabel" class="studio-rich-body">{{ propsData.body }}<template v-if="propsData.textLinkLabel && propsData.textLinkTo"> <NuxtLink class="studio-text-link" :to="propsData.textLinkTo">{{ propsData.textLinkLabel }}</NuxtLink></template></p>
        <NuxtLink v-if="propsData.ctaLabel && propsData.ctaTo" class="btn studio-rich-cta" :to="propsData.ctaTo">
          {{ propsData.ctaLabel }}
          <span aria-hidden="true">›</span>
        </NuxtLink>
      </div>
      <img
        v-if="propsData.image"
        class="studio-rich-image"
        :src="propsData.image"
        :alt="propsData.imageAlt || propsData.title || ''"
      >
    </div>
  </section>
</template>
