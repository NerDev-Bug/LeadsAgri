<script setup lang="ts">
import { findProduct, seeds, studio, type StudioPageBlock } from '~/data/content'

defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const page = studio.pages.hybrid

const varieties = computed(() => seeds.filter(seed => findProduct(seed.to)).map(seed => ({
  ...seed,
  details: findProduct(seed.to)?.[10] || seed.text,
})))
</script>

<template>
  <section>
    <div v-if="page.image" class="reference-band">
      <img :src="page.image" :alt="page.fields.bannerAlt">
    </div>
    <h2>{{ page.fields.explore }}</h2>
    <div class="grid max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
      <NuxtLink v-for="seed in varieties" :key="seed.to" class="card transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_16px_30px_#17462b1f]" v-bind="studioRecordLink(pageKey, block.id, seed.to)">
        <div class="inside">
          <small>{{ page.fields.type }}</small>
          <h3>{{ seed.title }}</h3>
          <p>{{ seed.details }}</p>
          <b>{{ page.fields.viewDetails }}</b>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>
