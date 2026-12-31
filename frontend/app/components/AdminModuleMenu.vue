<script setup lang="ts">
import type { AdminUser } from '~/types/admin'

const emit = defineEmits<{ logout: [], profile: [] }>()
const { user } = useSanctumAuth<AdminUser>()
const { navigation } = useAdminModules()
const route = useRoute()
function active(to: string) {
  const path = route.path.replace(/\/$/, '')
  return path === to || (to === '/admin/news' && path.startsWith('/admin/news/'))
}
const sidebar = ref(true)
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
onMounted(() => {
  const wide = window.matchMedia('(min-width: 1250px)')
  function update() {
    if (wide.matches) dialog.value?.close()
    sidebar.value = wide.matches
  }
  update()
  wide.addEventListener('change', update)
  onUnmounted(() => wide.removeEventListener('change', update))
})
defineExpose({ open: () => { if (!sidebar.value) dialog.value?.showModal() } })
</script>

<template>
  <component :is="sidebar ? 'div' : 'dialog'" :ref="sidebar ? undefined : 'dialog'"
    :class="sidebar ? 'module-rail' : 'module-dialog'" :aria-label="sidebar ? undefined : 'Module shortcuts'"
    @click.self="dialog?.close()">
    <div class="module-menu" role="navigation" aria-label="Admin modules">
      <div class="profile">
        <button class="view-account" type="button" aria-label="View profile" aria-haspopup="dialog" @click="dialog?.close(); emit('profile')">
          <span class="team"><AdminIcon name="sprout" :size="18" /></span>
          <span class="identity">{{ user?.name }}<small>{{ user?.is_superadmin ? 'Superadmin' : 'Administrator' }}</small></span>
          <AdminIcon name="chevronRight" :size="14" />
        </button>
        <button v-if="!sidebar" class="close-modules" autofocus aria-label="Close modules" @click="dialog?.close()"><AdminIcon name="close" :size="18" /></button>
      </div>
      <div class="scroll-links">
        <div v-for="group in navigation" :key="group.title" class="group" :class="{ 'content-links': group.title === 'Content' }">
          <h2>{{ group.title }}</h2>
          <NuxtLink prefetch-on="interaction" v-for="item in group.items" :key="item.to" :to="item.to"
            :class="{ chosen: active(item.to) }" :aria-current-value="active(item.to) ? 'page' : 'false'" @click="dialog?.close()">
            <AdminIcon :name="item.icon" :size="16" />{{ item.title }}
          </NuxtLink>
        </div>
      </div>
      <div v-if="!sidebar" class="account">
        <NuxtLink to="/" target="_blank" rel="noopener" @click="dialog?.close()"><AdminIcon name="external" :size="15" />View website</NuxtLink>
        <button @click="dialog?.close(); emit('logout')"><AdminIcon name="logout" :size="16" />Sign out</button>
      </div>
    </div>
  </component>
</template>

<style scoped>
.module-rail,.module-dialog { background: #f7f9f8; border-right: 1px solid #e4e9e6; color: #1c2e25; }
.module-rail { height: calc(100dvh - 58px); position: sticky; top: 0; }
.module-dialog { position: fixed; inset: 0 auto 0 0; width: min(300px,94vw); height: 100dvh; max-height: 100dvh; border: 0; margin: 0; padding: 0; }
.module-dialog::backdrop { background: #09241866; }
.module-menu { display: flex; flex-direction: column; height: 100%; }
.profile,.module-menu a,.account,.account button { display: flex; align-items: center; }
.profile { font-size: 13px; font-weight: 650; padding: 15px 16px; gap: 10px; border-bottom: 1px solid #e3e8e4; }
.view-account { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; border-radius: 7px; padding: 4px; margin: -4px; text-align: left; }
.view-account > svg { margin-left: auto; flex: none; color: #65776b; }
.team,.close-modules { flex-shrink: 0; display: grid; place-items: center; width: 33px; height: 33px; }
.team { background: #006840; color: #f8d652; border-radius: 8px; }
.identity { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.profile small { display: block; margin-top: 1px; font-size: 11px; color: #627267; font-weight: 400; }
.close-modules { margin-left: auto; border-radius: 7px; }
.scroll-links { flex: 1; overflow: auto; scrollbar-width: thin; overscroll-behavior: contain; padding: 13px 10px 20px; }
.group + .group { border-top: 1px solid #e0e6e2; padding-top: 14px; margin-top: 14px; }
.group h2 { font-size: 11px; font-weight: 600; color: #56695e; padding: 0 10px 6px; margin: 0; }
.module-menu a,.account button { min-height: 33px; border-radius: 6px; font-weight: 500; gap: 11px; padding: 6px 10px; color: #36493f; font-size: 12.5px; }
.module-menu :is(a,button):hover { background: #eaf0eb; }
.module-menu a.chosen { color: #045833; background: #dceee3; font-weight: 650; }
.module-dialog :is(a,.account button) { min-height: 38px; font-size: 13px; }
.account { justify-content: space-between; gap: 2px; border-top: 1px solid #dce4df; padding: 9px 10px; background: white; }
.account :is(a,button) { gap: 6px; }
@media(pointer:coarse) { .module-dialog :is(a,.account button) { min-height: 44px; } }
@media(max-width:1249px) { .module-rail { display: none; } }
</style>
