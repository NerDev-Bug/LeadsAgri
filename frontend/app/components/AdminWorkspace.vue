<script setup lang="ts">
import { logo } from '~/data/content'
const { current } = useAdminModules()
const { signOut, signingOut } = useAdminSignOut()
const profile = useTemplateRef('profile')
const route = useRoute()
const menu = useTemplateRef('menu')
const path = computed(() => route.path.replace(/\/$/, ''))
</script>

<template>
  <div class="desk-shell" :inert="signingOut">
    <div class="desk-bar">
      <button class="menu-button" aria-label="Browse modules" @click="menu?.open()"><AdminIcon name="menu" :size="20" /></button>
      <h1 v-if="path === '/admin'" class="dashboard-label">Dashboard</h1>
      <template v-else>
        <NuxtLink class="brand" to="/admin/builder" aria-label="Return to site editor"><img :src="logo" alt="LEADS Agri"></NuxtLink>
        <div class="breadcrumb">
          <NuxtLink to="/admin">Dashboard</NuxtLink><AdminIcon name="chevronRight" :size="13" />
          <strong>{{ current?.title }}</strong>
        </div>
      </template>
      <span class="grow"></span>
      <AdminQuickFind />
      <NuxtLink class="visit" to="/" target="_blank">View website <AdminIcon name="external" :size="14" /></NuxtLink>
      <AdminProfile ref="profile" @logout="signOut" />
    </div>
    <AdminModuleMenu sidebar @profile="profile?.open()" />
    <AdminModuleMenu ref="menu" @profile="profile?.open()" @logout="signOut" />
    <div class="desk-page"><slot /></div>
  </div>
</template>

<style scoped>
.desk-shell { display: grid; grid-template-columns: 216px minmax(0,1fr); grid-template-rows: 58px 1fr; min-height: 100dvh; color: #1c2e25; background: #fff; font-size: 13px; }
.desk-bar,.breadcrumb,.brand,.visit { display: flex; align-items: center; }
.desk-bar { grid-column: 1/-1; gap: 17px; padding: 0 22px; background: white; border-bottom: 1px solid #e3e7e4; }
.dashboard-label { margin: 0; font-size: 19px; font-weight: 650; line-height: 1.25; letter-spacing: -.035em; color: #172c21; }
.brand { width: 177px; }
.brand img { height: 28px; width: auto; max-width: 130px; }
.breadcrumb,.visit { gap: 9px; color: #607168; }
.breadcrumb strong { font-weight: 600; color: #132d20; }
.grow { flex: 1; }
.visit { font-size: 12px; color: #25523c; font-weight: 600; }
.menu-button { display: none; }
.desk-page { min-width: 0; }
.desk-page :deep(:is(.admin-panel,.admin-master,.admin-savebar,.admin-repeat-card)) { box-shadow: none; border-radius: 9px; border-color: #e0e6e2; }
.desk-page :deep(.admin-panel-head) { background: #f8faf9; }
.desk-page :deep(:is(.admin-input,.admin-select,.admin-textarea,.admin-btn)) { border-radius: 7px; font-size: 13px; }
.desk-page :deep(.admin-repeat-meta) { overflow-wrap: anywhere; }
.desk-page :deep(.admin-repeat-title) { overflow: hidden; }
@media(max-width:1249px) {
  .desk-shell { grid-template-columns: minmax(0,1fr); }
  .menu-button { display: block; }
  .brand { width: auto; }
}
@media(max-width:825px) {
  .breadcrumb,.visit { display: none; }
  .desk-bar { gap: 11px; padding: 0 12px; }
  .brand img { width: 108px; height: auto; }
}
</style>
