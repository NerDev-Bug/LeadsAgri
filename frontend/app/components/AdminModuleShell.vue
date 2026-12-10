<script setup lang="ts">
defineProps<{
  title: string
  description: string
  icon: string
}>()
</script>

<template>
  <div class="admin-workspace">
    <NuxtLink to="/admin" class="admin-backlink">
      <AdminIcon name="grid" :size="14" />
      All modules
    </NuxtLink>

    <header class="admin-workspace-head">
      <div class="admin-workspace-title">
        <span class="admin-workspace-icon">
          <AdminIcon :name="icon" :size="24" />
        </span>
        <div>
          <div class="admin-eyebrow">Content module</div>
          <h1>{{ title }}</h1>
          <p>{{ description }}</p>
        </div>
      </div>
      <div class="admin-workspace-actions">
        <slot name="actions" />
      </div>
    </header>

    <div class="admin-workspace-body">
      <slot />
    </div>
  </div>
</template>
