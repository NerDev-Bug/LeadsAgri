<script setup lang="ts">
import type { FooterLink, SocialLink } from '~/data/content'
import type { AdminDestination } from '~/composables/useAdminDestinations'
import { siteFocus } from '~/utils/siteFocus'

defineProps<{ destinations: AdminDestination[], group?: 'text' | 'links' }>()
const footer = defineModel<{ about: string, subscribe: string, quickLinks: FooterLink[], socials: SocialLink[] }>({ required: true })
</script>

<template>
  <template v-if="group !== 'links'">
    <label class="admin-field">
      <span class="admin-label">About LEADS Agri</span>
      <textarea v-model="footer.about" class="admin-textarea" />
    </label>
    <label v-if="!siteFocus.enabled" class="admin-field">
      <span class="admin-label">Newsletter text</span>
      <textarea v-model="footer.subscribe" class="admin-textarea" />
    </label>
  </template>
  <template v-if="group !== 'text'">
    <AdminNavLinksEditor v-model="footer.quickLinks" :destinations="destinations" title="Quick links" add-label="Add quick link" />
    <AdminSocialLinksEditor v-model="footer.socials" />
  </template>
</template>
