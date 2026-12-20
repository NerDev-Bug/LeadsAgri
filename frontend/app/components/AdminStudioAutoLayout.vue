<script setup lang="ts">
import type { AdminDestination } from '~/composables/useAdminDestinations'

defineProps<{ destinations: AdminDestination[], initialIndex?: number }>()
const fields = defineModel<Record<string, unknown>>({ required: true })
</script>

<template>
  <div class="layout-editor">
    <div class="options">
      <div class="admin-label">Columns</div>
      <div class="columns">
        <button v-for="n in 4" :key="n" type="button" :aria-label="n + (n === 1 ? ' column' : ' columns')"
          :aria-pressed="fields.columns === n" @click="fields.columns = n">
          <i v-for="i in n" :key="i" />
        </button>
      </div>
      <p class="admin-help">Cards wrap as the screen narrows. Choose one column to stack them.</p>
      <label v-for="key in ['gap', 'padding']" :key="key" class="slider">
        {{ key === 'gap' ? 'Gap' : 'Padding' }}
        <input v-model.number="fields[key]" type="range" min="0" max="64" step="2" :aria-label="key === 'gap' ? 'Card gap' : 'Card padding'">
        <output>{{ fields[key] }} px</output>
      </label>
    </div>
    <AdminStudioCarousel v-model="fields.slides" cards :initial-index="Math.max(0, initialIndex || 0)" :destinations="destinations" />
  </div>
</template>

<style scoped>
.layout-editor, .options { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
.options { gap: 8px; border-bottom: 1px solid var(--ag-line); padding-bottom: 16px; }
.columns, .columns button { display: flex; gap: 6px; }
.columns button { flex: 1; border-radius: 7px; border: 1px solid var(--ag-line); padding: 8px; gap: 3px; color: #87a49a; }
.columns button[aria-pressed=true] { border-color: var(--ag-green); color: var(--ag-green); background: var(--ag-soft); }
.columns i { height: 20px; flex: 1; background: currentColor; border-radius: 2px; }
.slider { display: grid; grid-template-columns: 54px minmax(0,1fr) 46px; align-items: center; gap: 8px; font-size: 12px; }
.slider input { min-width: 0; accent-color: var(--ag-green); }
output { text-align: right; font-variant-numeric: tabular-nums; }
</style>
