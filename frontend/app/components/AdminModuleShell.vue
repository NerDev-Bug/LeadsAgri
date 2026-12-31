<script setup lang="ts">
defineProps<{ saving?: boolean, title: string, description: string }>()
const { current } = useAdminModules()
</script>

<template>
  <AdminWorkspace>
    <div class="admin-workspace" :inert="saving">
      <div class="module-title">
        <div class="copy"><h1>{{ title }}</h1><p>{{ description }}</p></div>
        <div class="tools">
          <NuxtLink prefetch-on="interaction" v-if="current?.page" :to="{ path: '/admin-builder', query: { page: current.page } }" class="admin-btn admin-btn-soft">
            <AdminIcon name="layout" :size="15"/>Edit layout
          </NuxtLink>
          <slot name="actions" />
        </div>
      </div>
      <div class="admin-workspace-body"><slot /></div>
    </div>
  </AdminWorkspace>
</template>

<style scoped>
.module-title,.tools { display: flex; gap: 9px; flex-wrap: wrap; align-items: center; }
.module-title { padding: 5px 0 7px; gap: 18px; }
.copy { flex: 1 1 310px; }
.tools,.copy { min-width: 0; }
h1 { margin: 0; line-height: 1.2; letter-spacing: -.035em; font-weight: 650; font-size: clamp(22px,2vw,28px); }
p { margin: 6px 0 0; font-size: 13px; line-height: 1.5; max-width: 550px; color: #647469; }
</style>
