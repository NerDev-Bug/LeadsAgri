<script setup lang="ts">
import type { SocialLink } from '~/data/content'

const props = defineProps<{
  modelValue: SocialLink[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: SocialLink[]]
}>()

const knownChannels = ['Facebook', 'YouTube', 'TikTok', 'Instagram', 'X']

function updateItem(index: number, patch: Partial<SocialLink>) {
  emit('update:modelValue', props.modelValue.map((item, itemIndex) =>
    itemIndex === index ? { ...item, ...patch } : item,
  ))
}

function addLink() {
  emit('update:modelValue', [...props.modelValue, { label: 'Facebook', href: 'https://' }])
}

</script>

<template>
  <div class="admin-link-editor">
    <div class="admin-link-editor-head">
      <div>
        <strong>Social media links</strong>
        <small>Choose a site. Paste the profile link.</small>
      </div>
      <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="addLink">
        <AdminIcon name="plus" :size="13" />
        Add link
      </button>
    </div>

    <AdminLinkList :items="modelValue" @change="emit('update:modelValue', $event)">
      <template #default="{ link, index }">
        <div class="admin-link-fields">
          <input
            class="admin-input"
            type="text"
            :value="link.label"
            list="admin-social-channels"
            placeholder="Site name"
            aria-label="Social site"
            @input="updateItem(index, { label: ($event.target as HTMLInputElement).value })"
          >
          <input
            class="admin-input"
            type="url"
            :value="link.href"
            placeholder="https://facebook.com/…"
            aria-label="Profile link"
            @input="updateItem(index, { href: ($event.target as HTMLInputElement).value })"
          >
        </div>

      </template>
    </AdminLinkList>

    <datalist id="admin-social-channels">
      <option v-for="channel in knownChannels" :key="channel" :value="channel" />
    </datalist>

    <div v-if="!modelValue.length" class="admin-link-empty">
      No social channels yet.
    </div>
  </div>
</template>
