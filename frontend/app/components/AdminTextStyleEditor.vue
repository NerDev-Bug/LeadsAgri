<script setup lang="ts">
import type { StudioTextStyle } from '~/data/content'

const props = withDefaults(defineProps<{
  modelValue: StudioTextStyle
  label: string
  hasOverride?: boolean
}>(), {
  hasOverride: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: StudioTextStyle]
  'reset': []
}>()

const fontPresets = [
  { label: 'Clean — Arial', value: 'Arial, Helvetica, sans-serif' },
  { label: 'Modern — Segoe UI', value: '"Segoe UI", system-ui, sans-serif' },
  { label: 'Wide — Verdana', value: 'Verdana, Geneva, sans-serif' },
  { label: 'Book — Georgia', value: 'Georgia, "Times New Roman", serif' },
  { label: 'Friendly — Trebuchet', value: '"Trebuchet MS", Arial, sans-serif' },
]

const draft = ref<StudioTextStyle>({ ...props.modelValue })

watch(() => props.modelValue, (value) => {
  draft.value = { ...value }
}, { deep: true })

const fontOptions = computed(() => {
  const current = draft.value.fontFamily
  if (!current || fontPresets.some(font => font.value === current)) return fontPresets
  return [{ label: 'Current font', value: current }, ...fontPresets]
})

function patch(value: Partial<StudioTextStyle>) {
  draft.value = { ...draft.value, ...value }
  emit('update:modelValue', { ...draft.value })
}
</script>

<template>
  <div class="admin-selection-style">
    <div class="builder-inspector-group">
      <h3>{{ label }} style</h3>
      <p class="group-hint">Only the text you selected changes.</p>
      <label class="admin-field">
        <span class="admin-label">Font for this text</span>
        <select class="admin-select" :value="draft.fontFamily" @change="patch({ fontFamily: ($event.target as HTMLSelectElement).value })">
          <option v-for="font in fontOptions" :key="font.value" :value="font.value">{{ font.label }}</option>
        </select>
      </label>
      <label class="admin-type-size">
        <span class="admin-type-size-head">
          <span class="admin-label">Text size</span>
          <output>{{ Math.round(draft.fontSize || 16) }} px</output>
        </span>
        <input
          type="range"
          min="10"
          max="96"
          step="1"
          :value="draft.fontSize || 16"
          @input="patch({ fontSize: Number(($event.target as HTMLInputElement).value) })"
        >
      </label>
      <label class="admin-field">
        <span class="admin-label">Thickness</span>
        <select class="admin-select" :value="draft.fontWeight || 400" @change="patch({ fontWeight: Number(($event.target as HTMLSelectElement).value) })">
          <option :value="400">Normal</option>
          <option :value="600">Semi bold</option>
          <option :value="700">Bold</option>
          <option :value="800">Extra bold</option>
          <option :value="900">Very heavy</option>
        </select>
      </label>
      <label class="admin-type-size">
        <span class="admin-type-size-head">
          <span class="admin-label">Line spacing</span>
          <output>{{ Number(draft.lineHeight || 1.5).toFixed(2) }}</output>
        </span>
        <input
          type="range"
          min="1"
          max="2.2"
          step="0.05"
          :value="draft.lineHeight || 1.5"
          @input="patch({ lineHeight: Number(($event.target as HTMLInputElement).value) })"
        >
      </label>
      <button v-if="hasOverride" class="admin-btn admin-btn-ghost admin-btn-sm" type="button" @click="emit('reset')">
        Use site style
      </button>
    </div>
  </div>
</template>
