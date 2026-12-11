<script setup lang="ts">
import type { StudioTheme } from '~/data/content'

const theme = defineModel<StudioTheme>({ required: true })

withDefaults(defineProps<{
  compact?: boolean
}>(), {
  compact: false,
})

const fontPresets = [
  { label: 'Clean — Arial', value: 'Arial, Helvetica, sans-serif' },
  { label: 'Modern — Segoe UI', value: '"Segoe UI", system-ui, sans-serif' },
  { label: 'Wide — Verdana', value: 'Verdana, Geneva, sans-serif' },
  { label: 'Book — Georgia', value: 'Georgia, "Times New Roman", serif' },
  { label: 'Friendly — Trebuchet', value: '"Trebuchet MS", Arial, sans-serif' },
]

const headingFontPresets = [
  { label: 'Same as main text', value: '' },
  ...fontPresets,
]

const sizes = [
  { key: 'bodySize', label: 'Main text', min: 13, max: 22, step: 1 },
  { key: 'smallSize', label: 'Small text', min: 11, max: 17, step: 1 },
  { key: 'buttonSize', label: 'Buttons and links', min: 12, max: 19, step: 1 },
  { key: 'h1Size', label: 'Large heading', min: 30, max: 68, step: 1 },
  { key: 'h2Size', label: 'Medium heading', min: 24, max: 54, step: 1 },
  { key: 'h3Size', label: 'Small heading', min: 16, max: 34, step: 1 },
] as const

type SizeKey = typeof sizes[number]['key']

function sizeValue(key: SizeKey) {
  return Number(theme.value[key]) || 16
}

function setSize(key: SizeKey, value: number) {
  theme.value[key] = value
}
</script>

<template>
  <div class="admin-type-editor">
    <div class="builder-inspector-group">
      <h3>Font</h3>
      <p v-if="!compact" class="group-hint">
        This font applies to all pages and links. You can use a different font for headings.
      </p>
      <label class="admin-field">
        <span class="admin-label">Main text font</span>
        <select v-model="theme.bodyFont" class="admin-select">
          <option v-for="font in fontPresets" :key="font.value" :value="font.value">{{ font.label }}</option>
        </select>
      </label>
      <label class="admin-field">
        <span class="admin-label">Heading font</span>
        <select v-model="theme.headingFont" class="admin-select">
          <option v-for="font in headingFontPresets" :key="font.value" :value="font.value">{{ font.label }}</option>
        </select>
      </label>
      <label class="admin-field">
        <span class="admin-label">Heading thickness</span>
        <select v-model.number="theme.headingWeight" class="admin-select">
          <option :value="600">Semi bold</option>
          <option :value="700">Bold</option>
          <option :value="800">Extra bold</option>
          <option :value="900">Very heavy</option>
        </select>
      </label>
    </div>

    <div class="builder-inspector-group">
      <h3>Text sizes</h3>
      <p v-if="!compact" class="group-hint">
        These sizes apply to all pages and links. Text becomes smaller on phones.
      </p>
      <label v-for="control in sizes" :key="control.key" class="admin-type-size">
        <span class="admin-type-size-head">
          <span class="admin-label">{{ control.label }}</span>
          <output>{{ sizeValue(control.key) }} px</output>
        </span>
        <input
          type="range"
          :min="control.min"
          :max="control.max"
          :step="control.step"
          :value="sizeValue(control.key)"
          @input="setSize(control.key, Number(($event.target as HTMLInputElement).value))"
        >
      </label>
    </div>

    <div class="builder-inspector-group">
      <h3>Line spacing</h3>
      <label class="admin-type-size">
        <span class="admin-type-size-head">
          <span class="admin-label">Text line spacing</span>
          <output>{{ Number(theme.lineHeight).toFixed(2) }}</output>
        </span>
        <input
          type="range"
          min="1.3"
          max="1.9"
          step="0.05"
          :value="theme.lineHeight"
          @input="theme.lineHeight = Number(($event.target as HTMLInputElement).value)"
        >
      </label>
      <p v-if="!compact" class="admin-help">
        Open Live preview to see the font and sizes on the real site.
      </p>
    </div>
  </div>
</template>
