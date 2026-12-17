<script setup lang="ts">
import type { StudioHeader } from '~/data/content'
import type { AdminDestination } from '~/composables/useAdminDestinations'
import { siteFocus } from '~/utils/siteFocus'

defineProps<{ destinations: AdminDestination[], part?: string }>()
const header = defineModel<StudioHeader>({ required: true })
const background = defineModel<string>('background', { required: true })
</script>

<template>
  <AdminImageField v-if="!part || part === 'image'" v-model="header.logo" label="Top bar logo" />
  <label v-if="!part" class="admin-field">
    <span class="admin-label">Top bar color</span>
    <div class="builder-color-row">
      <input v-model="background" type="color">
    </div>
  </label>
  <AdminNavLinksEditor v-if="!part || part === 'link'" v-model="header.nav" :destinations="destinations" />
  <label v-if="!part || part === 'button'" class="admin-field">
    <span class="admin-label">Button text</span>
    <input v-model="header.ctaLabel" class="admin-input" type="text">
  </label>
  <label v-if="!siteFocus.enabled && (!part || part === 'button')" class="admin-field">
    <span class="admin-label">Button link</span>
    <AdminDestinationSelect v-model="header.ctaTo" :destinations="destinations" />
  </label>
</template>
