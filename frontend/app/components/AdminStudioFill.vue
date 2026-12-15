<script setup lang="ts">
import type { StudioAdvanced, StudioElementStyle, StudioTheme } from '~/data/content'

defineProps<{ theme: StudioTheme, frame?: boolean, active?: StudioAdvanced['fill'] | StudioElementStyle['surface'] }>()
const emit = defineEmits<{ surface: [value: StudioElementStyle['surface']], fill: [value: StudioAdvanced['fill']] }>()
// Keep existing surface and frame keys compatible with saved pages.
const options = [
  { surface: 'none', fill: 'none', label: 'No fill' },
  { surface: 'paper', fill: 'paper', label: 'Page', color: 'pageBackground' },
  { surface: 'tint', fill: 'soft', label: 'Light', color: 'soft' },
  { surface: 'brand', fill: 'primary', label: 'Main', color: 'primary' },
  { surface: 'deep', fill: 'deep', label: 'Dark', color: 'deep' },
] as const
</script>

<template>
  <div class="fill-options" role="group" :aria-label="frame ? 'Frame color' : 'Background'">
    <button v-for="item in options" :key="item.fill" type="button"
      :aria-pressed="active === (frame ? item.fill : item.surface)"
      @click="frame ? emit('fill', item.fill) : emit('surface', item.surface)">
      <i v-if="'color' in item" :style="{ background: theme[item.color] }" />
      <i v-else class="studio-no-fill" />
      {{ item.label }}
    </button>
  </div>
</template>

<style scoped>
.fill-options { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; margin-top: 9px; }
button { display: grid; justify-items: center; gap: 6px; padding: 8px 1px; color: var(--ag-body); border: 1px solid var(--ag-line); border-radius: 9px; font-size: 12px; font-weight: 550; }
i { width: 28px; height: 22px; border-radius: 5px; border: 1px solid var(--ag-line); }
button[aria-pressed=true] { background: var(--ag-soft); color: var(--ag-deep); border-color: var(--ag-green); }
</style>
