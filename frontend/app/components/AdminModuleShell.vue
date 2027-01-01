<script setup lang="ts">
defineProps<{ saving?: boolean, title: string, description: string }>()
const { current, activeModule, inBuilder } = useAdminModules()
</script>

<template>
  <AdminWorkspace>
    <div class="admin-workspace" :inert="saving">
      <div class="module-title" :class="{ 'content-title': !inBuilder && activeModule }">
        <span v-if="activeModule && !inBuilder" class="module-symbol" :data-module="activeModule.icon">
          <AdminIcon :name="activeModule.icon" :size="25" />
        </span>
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
.content-title { display: grid; grid-template-columns: auto minmax(0,1fr) auto; gap: 14px; padding: 0; }
.module-symbol { display: grid; place-items: center; width: 50px; height: 50px; border-radius: 14px; background: var(--tint); color: var(--accent); }
.content-title p { max-width: none; margin-top: 4px; color: #506659; }
.content-title .tools { justify-content: end; }
@media (max-width:960px) {
  .content-title { grid-template-columns: auto minmax(0,1fr); gap: 13px 10px; }
  .content-title .tools { grid-column: 1/-1; justify-content: start; }
  .content-title .tools:empty { display: none; }
}
@media (max-width:680px) {
  .module-symbol { width: 41px; height: 41px; border-radius: 11px; align-self: start; }
  .content-title .tools:has(> .admin-btn + .admin-btn) { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); align-items: stretch; }
  .content-title .tools :deep(.admin-btn) { padding: 8px; gap: 6px; white-space: normal; text-align: center; }
  .content-title .tools :deep(.admin-btn:nth-child(3)) { grid-column: 1/-1; }
}
</style>
