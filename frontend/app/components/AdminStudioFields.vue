<script setup lang="ts">
import type { AdminDestination } from '~/composables/useAdminDestinations'

const props = defineProps<{
  values: Record<string, unknown>
  fields: { key: string, label: string, type?: string }[]
  destinations: AdminDestination[]
}>()

const emit = defineEmits<{ change: [key: string, value: string] }>()
function value(key: string) {
  const current = props.values[key]
  return typeof current === 'string' ? current : ''
}
const sorted = computed(() => [...props.fields].sort((a, b) => priority(a.key) - priority(b.key)))
function priority(key: string) {
  if (['image', 'backgroundImage', '$image', '$backgroundImage'].includes(key)) return 0
  if (key === 'imagePosition') return 1
  if (key === 'alt' || key === 'imageAlt') return 2
  return 3
}
</script>

<template>
  <template v-for="field in sorted" :key="field.key">
    <AdminImageField
      v-if="field.type === 'image'" :model-value="value(field.key)" :label="field.label"
      @update:model-value="emit('change', field.key, $event)"
    />
    <div v-else-if="field.key === 'imagePosition'" class="studio-sides" role="group" aria-label="Image position">
      <button
        v-for="side in ['left', 'right']" :key="side" type="button" :aria-pressed="(value(field.key) || 'right') === side"
        @click="emit('change', field.key, side)"
      >
        <span :class="side"><AdminIcon name="image" :size="18" /><i /></span>
        {{ side === 'left' ? 'Image on left' : 'Image on right' }}
      </button>
    </div>
    <AdminStudioList
      v-else-if="field.key === 'topics'" :label="field.label" item="topic" separator="|"
      :model-value="value(field.key)" @update:model-value="emit('change', field.key, $event)"
    />
    <template v-else-if="['ctaTo', '$ctaTo', 'linkTo', 'textLinkTo', 'backTo', 'buyTo'].includes(field.key)">
      <label class="admin-field">
        <span class="admin-label">{{ field.label }}</span>
        <AdminDestinationSelect :optional="['textLinkTo', 'linkTo'].includes(field.key)" :model-value="value(field.key)" :destinations="destinations" @update:model-value="emit('change', field.key, $event)" />
      </label>
      <details v-if="field.key === 'linkTo'" class="studio-optional">
        <summary>Other website</summary>
        <input type="url" aria-label="Website address" placeholder="https://" :value="value(field.key)" class="admin-input" @input="emit('change', field.key, ($event.target as HTMLInputElement).value)">
      </details>
    </template>
    <label v-else class="admin-field">
      <span class="admin-label">{{ field.label }}</span>
      <textarea v-if="field.type === 'textarea'" class="admin-textarea" :value="value(field.key)" @input="emit('change', field.key, ($event.target as HTMLTextAreaElement).value)" />
      <input v-else class="admin-input" type="text" :value="value(field.key)" @input="emit('change', field.key, ($event.target as HTMLInputElement).value)">
    </label>
  </template>
</template>

<style scoped>
.studio-sides { display: flex; gap: 8px; }
.studio-sides button { flex: 1; padding: 9px 6px; border-radius: 9px; border: 1px solid #d9e2dd; font-size: 12px; font-weight: 600; }
.studio-sides button[aria-pressed=true] { border-color: #087348; color: #08623e; background: #e8f7ee; }
.studio-sides span { display: flex; justify-content: center; align-items: center; gap: 6px; margin-bottom: 5px; }
.studio-sides .right { flex-direction: row-reverse; }
.studio-sides i { width: 24px; height: 13px; background: repeating-linear-gradient(currentColor 0 2px, transparent 2px 5px); opacity: .6; }
</style>
