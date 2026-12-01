<script setup lang="ts">
defineProps<{
  title: string
  summary?: string
}>()
</script>

<template>
  <div class="pagehead max-[860px]:px-[5%] max-[860px]:py-7">
    <NuxtLink to="/">Home</NuxtLink> / {{ title }}
    <h1 class="max-[860px]:text-[32px]">{{ title }}</h1>
    <p v-if="summary">{{ summary }}</p>
  </div>
</template>
