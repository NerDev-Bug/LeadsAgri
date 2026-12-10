<script setup lang="ts">
withDefaults(defineProps<{
  title: string
  description: string
  to: string
  icon: string
  meta?: string
  tone?: 'green' | 'lime' | 'deep'
}>(), {
  meta: '',
  tone: 'green',
})
</script>

<template>
  <NuxtLink :to="to" class="admin-module-card">
    <span class="admin-module-icon" :class="`tone-${tone}`">
      <AdminIcon :name="icon" :size="22" />
    </span>
    <span class="admin-module-copy">
      <h3>{{ title }}</h3>
      <p>{{ description }}</p>
    </span>
    <span class="admin-module-meta">
      <span class="admin-module-count">{{ meta }}</span>
      <span class="admin-module-arrow">
        <AdminIcon name="chevronRight" :size="15" />
      </span>
    </span>
  </NuxtLink>
</template>
