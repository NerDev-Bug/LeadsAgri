<script setup lang="ts">
import { studio } from '~/data/content'

const props = withDefaults(defineProps<{
  pageKey?: string
}>(), {
  pageKey: '',
})

const page = computed(() => studio.pages[props.pageKey])
const blocks = computed(() => (page.value?.structure || []).filter(block => !block.hidden))
</script>

<template>
  <div class="studio-page" :data-studio-page="pageKey">
    <div
      v-for="block in blocks"
      :key="block.id"
      class="studio-block-host"
      :id="'section-' + block.id"
      :data-studio-block="block.id"
      :data-studio-block-type="block.type"
      :data-studio-block-page="pageKey"
    >
      <slot :name="block.id" :block="block">
        <StudioBlockRenderer :block="block" :page-key="pageKey" />
      </slot>
      <StudioShapes :page-key="pageKey" :block-id="block.id" />
    </div>
    <p v-if="!blocks.length" class="studio-empty-page">
      This page has no visible blocks. Open Site Studio to add a block.
    </p>
  </div>
</template>
