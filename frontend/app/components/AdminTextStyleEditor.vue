<script setup lang="ts">
import type { StudioTextStyle } from '~/data/content'
defineProps<{ modelValue: StudioTextStyle }>()
const emit = defineEmits<{ 'update:modelValue': [value: StudioTextStyle] }>()
const fonts = [
  ['Clean', 'Arial, Helvetica, sans-serif'],
  ['Modern', '"Segoe UI", system-ui, sans-serif'],
  ['Wide', 'Verdana, Geneva, sans-serif'],
  ['Book', 'Georgia, "Times New Roman", serif'],
  ['Friendly', '"Trebuchet MS", Arial, sans-serif'],
] as const
</script>

<template>
  <section class="studio-type">
    <h3>Text size</h3>
    <label class="size-track">
      <span>A</span>
      <input type="range" aria-label="Text size" min="10" max="96" :value="modelValue.fontSize ?? 16"
        @input="emit('update:modelValue', { fontSize: Number(($event.target as HTMLInputElement).value) })">
      <strong>A</strong>
    </label>
    <h3>Font</h3>
    <div class="sample-fonts">
      <button v-for="[name, fontFamily] in fonts" :key="name" type="button" :style="{ fontFamily }"
        :aria-pressed="modelValue.fontFamily === fontFamily" @click="emit('update:modelValue', { fontFamily })">Aa · {{ name }}</button>
    </div>
    <h3>Thickness</h3>
    <div class="sample-weights">
      <button v-for="weight in [400, 600, 700, 800, 900]" :key="weight" type="button"
        :aria-pressed="modelValue.fontWeight === weight" :style="{ fontWeight: weight }"
        :aria-label="({ 400: 'Normal', 600: 'Semi bold', 700: 'Bold', 800: 'Extra bold', 900: 'Heavy' } as Record<number, string>)[weight]"
        @click="emit('update:modelValue', { fontWeight: weight })">Aa</button>
    </div>
    <h3>Line spacing</h3>
    <label class="size-track">
      Close
      <input type="range" aria-label="Line spacing" min="1" max="2.2" step="0.05" :value="modelValue.lineHeight ?? 1.5"
        @input="emit('update:modelValue', { lineHeight: Number(($event.target as HTMLInputElement).value) })">
      Open
    </label>
  </section>
</template>

<style scoped>
.studio-type { display: grid; }
.size-track, .sample-weights { display: flex; align-items: center; gap: 6px; margin-bottom: 16px; font-size: 12px; color: #365545; }
.size-track strong { font-size: 21px; }
input { flex: 1; accent-color: #087348; }
.sample-fonts { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 16px; }
button { color: #224637; border: 1px solid #d8e5dc; border-radius: 8px; font-size: 14px; padding: 8px 4px; flex: 1; }
button[aria-pressed=true] { border-color: #087348; background: #eaf8ee; }
</style>
