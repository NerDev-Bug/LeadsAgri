<script setup lang="ts">
import type { StudioPageBlock } from '~/data/content'

const props = defineProps<{ block: StudioPageBlock, pageKey: string }>()
const fields = computed(() => props.block.props as Record<string, string>)
</script>

<template>
  <div class="studio-action">
    <NuxtLink v-if="fields.ctaTo && fields.ctaLabel" :to="fields.ctaTo" :class="block.type === 'button' ? 'btn' : 'studio-text-link'">
      {{ fields.ctaLabel }}
    </NuxtLink>
  </div>
</template>

<style scoped>
.studio-action { padding: 16px 6%; max-width: 1200px; margin: auto; text-align: center; overflow-wrap: anywhere; }
</style>
