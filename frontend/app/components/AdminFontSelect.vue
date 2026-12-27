<script setup lang="ts">
const family = defineModel<string>({ required: true })
defineProps<{ inherit?: boolean }>()

// Web-safe families with local fallbacks, shared by Theme and individual text.
const families = [
  ['Arial', 'Arial, Helvetica, sans-serif'],
  ['Calibri', 'Calibri, Arial, sans-serif'],
  ['Cambria', 'Cambria, Georgia, serif'],
  ['Courier New', '"Courier New", Courier, monospace'],
  ['Georgia', 'Georgia, "Times New Roman", serif'],
  ['Impact', 'Impact, Haettenschweiler, sans-serif'],
  ['Palatino', '"Palatino Linotype", Palatino, serif'],
  ['Segoe UI', '"Segoe UI", system-ui, sans-serif'],
  ['System UI', 'system-ui, sans-serif'],
  ['Tahoma', 'Tahoma, Geneva, sans-serif'],
  ['Times New Roman', '"Times New Roman", Times, serif'],
  ['Trebuchet MS', '"Trebuchet MS", Arial, sans-serif'],
  ['Verdana', 'Verdana, Geneva, sans-serif'],
] as const
</script>

<template>
  <select v-model="family" class="admin-select" :style="{ fontFamily: family || undefined }">
    <option v-if="inherit" value="">Use site font</option>
    <option v-if="!families.some(([, stack]) => stack === family) && (!inherit || family)" :value="family" disabled>
      {{ family || 'Mixed fonts' }}
    </option>
    <option v-for="[label, stack] in families" :key="label" :value="stack" :style="{ fontFamily: stack }">{{ label }}</option>
  </select>
</template>
