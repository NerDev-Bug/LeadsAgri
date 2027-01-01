<script setup lang="ts">
defineProps<{ label: string, placeholder: string }>()
const term = defineModel<string>({ required: true })
</script>

<template>
  <label class="admin-field search-field">
    <span class="admin-label">{{ label }}</span>
    <span class="entry">
      <AdminIcon name="search" :size="16" />
      <input v-model="term" type="search" class="admin-input" :placeholder="placeholder">
    </span>
  </label>
</template>

<style scoped>
.entry { position: relative; display: flex; align-items: center; }
.entry svg { position: absolute; left: 12px; color: #617a6b; pointer-events: none; }
.entry .admin-input { padding-left: 36px; }
</style>
