<script setup lang="ts">
import { studio, type StudioPageBlock } from '~/data/content'

defineProps<{
  block: StudioPageBlock
  pageKey: string
}>()

const page = studio.pages.careers
</script>

<template>
  <section>
    <p>{{ page.body }}</p>
    <NuxtLink class="btn transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0" :to="page.ctaTo">{{ page.ctaLabel }}</NuxtLink>
  </section>
</template>
