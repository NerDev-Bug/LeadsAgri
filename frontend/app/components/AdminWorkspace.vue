<script setup lang="ts">
import { logo } from '~/data/content'

const { current, activeModule, inBuilder } = useAdminModules()
const { state } = useAdminLive()
const { signOut, signingOut } = useAdminSignOut()
const route = useRoute()
const dashboard = computed(() => route.path.replace(/\/$/, '') === '/admin')
const menu = useTemplateRef<HTMLDialogElement>('menu')
</script>

<template>
  <div class="desk-shell" :class="{ dashboard, 'content-desk': !inBuilder && activeModule }" :inert="signingOut">
    <div class="desk-header">
      <div class="desk-bar">
        <NuxtLink prefetch-on="interaction" class="brand" to="/admin" aria-label="Go to dashboard">
          <img :src="logo" alt="Leads Agri">
        </NuxtLink>
        <span v-if="dashboard" class="area">Admin</span>
        <template v-else>
          <button class="modules-button" type="button" aria-haspopup="dialog" aria-label="Browse modules" @click="menu?.showModal()">
            <AdminIcon name="grid" :size="17" /> Modules
          </button>
          <span class="current"><AdminIcon name="chevronRight" :size="14" />{{ current?.title }}</span>
        </template>
        <span class="grow"></span>
        <AdminQuickFind />
        <NuxtLink class="visit" to="/" target="_blank" rel="noopener" aria-label="View website">
          <span>View website</span><AdminIcon name="external" :size="16" />
        </NuxtLink>
        <AdminProfile @logout="signOut" />
      </div>
    </div>
    <dialog v-if="!dashboard" ref="menu" class="modules-dialog" aria-label="Module shortcuts" @click.self="menu?.close()">
      <div class="modules-body">
        <div class="modules-heading">
          <h2>Modules</h2>
          <button type="button" autofocus aria-label="Close modules" @click="menu?.close()"><AdminIcon name="close" :size="19" /></button>
        </div>
        <AdminModuleMenu compact :unread="state?.unread" @choose="menu?.close()" />
      </div>
    </dialog>
    <div class="desk-page"><slot /></div>
  </div>
</template>

<style scoped>
.desk-shell { min-height: 100dvh; color: #1c2e25; background: #fff; font-size: 13px; }
.dashboard,.content-desk { background: #f5f8f5; }
.desk-header { background: #fff; border-bottom: 1px solid #dfe7e1; }
.desk-bar,.current,.brand,.visit,.modules-button,.modules-heading { display: flex; align-items: center; }
.desk-bar { max-width: 1380px; min-height: 72px; margin: auto; gap: 18px; padding: 0 clamp(14px, 2.6vw, 34px); }
.dashboard .desk-bar { max-width: 1180px; }
.brand img { width: 126px; height: auto; }
.area { padding-left: 18px; border-left: 1px solid #d2dfd6; color: #324d3e; font-size: 15px; font-weight: 600; }
.current,.visit,.modules-button { gap: 8px; font-weight: 600; }
.current { color: #465c50; }
.current svg { color: #98a69e; }
.desk-bar .modules-button { border-radius: 9px; padding: 10px 13px; color: #075c38; background: #e8f4ec; min-height: 40px; }
.desk-bar .modules-button:hover { background: #d8efdf; }
.grow { flex: 1; }
.visit { color: #25523c; min-height: 40px; justify-content: center; }
.visit:hover { text-decoration: underline; text-underline-offset: 3px; }
.modules-dialog { position: fixed; inset: 0; margin: auto; padding: 0; width: min(1000px,94vw); max-height: 90dvh; border: 0; border-radius: 18px; background: #fff; color: #173427; box-shadow: 0 20px 60px #002e2030; }
.modules-dialog::backdrop { background: #09241866; }
.modules-body { padding: clamp(16px,3vw,26px); }
.modules-heading { justify-content: space-between; margin-bottom: 16px; }
.modules-heading h2 { margin: 0; font-size: 21px; line-height: 1.2; font-weight: 650; letter-spacing: -.03em; }
.modules-heading button { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 9px; background: #f1f5f2; }
.modules-heading button:hover { background: #e3eee7; }
.desk-page :deep(:is(.admin-panel,.admin-master,.admin-savebar,.admin-repeat-card)) { box-shadow: none; border-radius: 9px; border-color: #e0e6e2; }
.desk-page :deep(.admin-panel-head) { background: #f8faf9; }
.desk-page :deep(:is(.admin-input,.admin-select,.admin-textarea,.admin-btn)) { border-radius: 7px; font-size: 13px; }
.desk-page :deep(.admin-repeat-meta) { overflow-wrap: anywhere; }
.desk-page :deep(.admin-repeat-title) { overflow: hidden; }
@media(max-width:950px) {
  .current { display: none; }
  .desk-bar { gap: 12px; }
}
@media(max-width:939px) {
  .modules-dialog { width: min(540px,94vw); }
}
@media(max-width:780px) {
  .visit span { display: none; }
  .visit { width: 36px; }
  .brand img { width: 104px; }
}
@media(max-width:640px) {
  .desk-bar { min-height: 62px; gap: 6px; padding: 0 12px; }
  .desk-bar .modules-button { padding-inline: 9px; gap: 6px; }
  .area { font-size: 14px; margin-left: 6px; padding-left: 12px; }
  .desk-bar :deep(.quick-launch) { width: 36px; min-height: 38px; justify-content: center; padding: 0; }
}
@media(max-width:375px) {
  .desk-bar { gap: 3px; padding: 0 8px; }
  .brand img { width: 86px; }
  .modules-button svg { display: none; }
}
</style>
