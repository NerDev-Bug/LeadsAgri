<script setup lang="ts">
defineProps<{ active?: boolean }>()
</script>

<template>
  <button type="button" class="open-advanced" aria-label="Advance options">
    <AdminIcon name="sparkle" :size="17" />
    Advance options
    <i v-if="active" aria-label="In use" />
    <AdminIcon name="chevronRight" :size="15" />
  </button>
</template>

<style scoped>
.open-advanced {
  display: flex; flex: none; align-items: center; gap: 8px; width: 100%;
  padding: 11px 16px; font-size: 13px; font-weight: 650; color: var(--ag-green);
  border-radius: 0; background: white; border-bottom: 1px solid var(--ag-line);
}
.open-advanced i { width: 7px; height: 7px; border-radius: 50%; background: var(--ag-lime); }
.open-advanced :deep(svg:last-child) { margin-left: auto; }
</style>
