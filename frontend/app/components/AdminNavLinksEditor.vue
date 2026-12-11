<script setup lang="ts">
import type { FooterLink } from '~/data/content'

const props = withDefaults(defineProps<{
  modelValue: FooterLink[]
  destinations: Array<{ label: string, to: string }>
  title?: string
  description?: string
  addLabel?: string
}>(), {
  title: 'Menu links',
  description: 'Select a page name. You do not need to remember the web address.',
  addLabel: 'Add link',
})

const emit = defineEmits<{
  'update:modelValue': [value: FooterLink[]]
}>()

function updateItem(index: number, patch: Partial<FooterLink>) {
  emit('update:modelValue', props.modelValue.map((item, itemIndex) =>
    itemIndex === index ? { ...item, ...patch } : item,
  ))
}

function addLink() {
  emit('update:modelValue', [...props.modelValue, { label: 'New link', to: '/' }])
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

function isExternal(link: FooterLink) {
  return /^https?:\/\//i.test(link.to)
}
</script>

<template>
  <div class="admin-link-editor">
    <div class="admin-link-editor-head">
      <div>
        <strong>{{ title }}</strong>
        <small>{{ description }}</small>
      </div>
      <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="addLink">
        <AdminIcon name="plus" :size="13" />
        {{ addLabel }}
      </button>
    </div>

    <div class="admin-link-list">
      <div v-for="(link, index) in modelValue" :key="index" class="admin-link-row">
        <span class="admin-link-handle"><AdminIcon name="grid" :size="13" /></span>
        <span class="admin-link-icon" :class="{ external: isExternal(link) }">
          <AdminIcon :name="isExternal(link) ? 'external' : 'link'" :size="14" />
        </span>

        <div class="admin-link-fields">
          <input
            class="admin-input"
            type="text"
            :value="link.label"
            placeholder="Link label"
            aria-label="Link label"
            @input="updateItem(index, { label: ($event.target as HTMLInputElement).value })"
          >
          <AdminDestinationSelect
            :model-value="link.to"
            :destinations="destinations"
            @update:model-value="updateItem(index, { to: $event })"
          />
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

    <div v-if="!modelValue.length" class="admin-link-empty">
      No links yet. Add the first link.
    </div>
  </div>
</template>
