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

function removeLink(index: number) {
  emit('update:modelValue', props.modelValue.filter((_, itemIndex) => itemIndex !== index))
}

function move(index: number, direction: number) {
  const target = index + direction
  if (target < 0 || target >= props.modelValue.length) return
  const next = [...props.modelValue]
  const [item] = next.splice(index, 1)
  if (item) next.splice(target, 0, item)
  emit('update:modelValue', next)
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

    <div class="admin-link-list">
      <div v-for="(link, index) in modelValue" :key="index" class="admin-link-row social">
        <span class="admin-link-handle"><AdminIcon name="grid" :size="13" /></span>
        <span class="admin-link-icon social"><AdminIcon name="users" :size="14" /></span>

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

        <span class="admin-link-actions">
          <button type="button" aria-label="Move link up" :disabled="index === 0" @click="move(index, -1)">
            <AdminIcon name="chevronLeft" :size="12" style="transform: rotate(90deg);" />
          </button>
          <button type="button" aria-label="Move link down" :disabled="index === modelValue.length - 1" @click="move(index, 1)">
            <AdminIcon name="chevronRight" :size="12" style="transform: rotate(90deg);" />
          </button>
          <button type="button" aria-label="Remove link" @click="removeLink(index)">
            <AdminIcon name="trash" :size="12" />
          </button>
        </span>
      </div>
    </div>

    <datalist id="admin-social-channels">
      <option v-for="channel in knownChannels" :key="channel" :value="channel" />
    </datalist>

    <div v-if="!modelValue.length" class="admin-link-empty">
      No social channels yet.
    </div>
  </div>
</template>
