<script setup lang="ts">
import type { StudioHeader } from '~/data/content'
import type { AdminDestination } from '~/composables/useAdminDestinations'

defineProps<{ destinations: AdminDestination[] }>()
const header = defineModel<StudioHeader>({ required: true })
const background = defineModel<string>('background', { required: true })
</script>

<template>
  <AdminImageField v-model="header.logo" label="Top bar logo" />
  <label class="admin-field">
    <span class="admin-label">Top bar color</span>
    <div class="builder-color-row">
      <input v-model="background" type="color">
    </div>
  </label>
  <AdminNavLinksEditor v-model="header.nav" :destinations="destinations" />
  <label class="admin-field">
    <span class="admin-label">Button text</span>
    <input v-model="header.ctaLabel" class="admin-input" type="text">
  </label>
  <label class="admin-field">
    <span class="admin-label">Button link</span>
    <AdminDestinationSelect v-model="header.ctaTo" :destinations="destinations" />
  </label>
</template>
