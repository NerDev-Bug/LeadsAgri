<script setup lang="ts">
import type { AdminUser } from '~/types/admin'

const emit = defineEmits<{ logout: [] }>()
const { user } = useSanctumAuth<AdminUser>()
const dialog = useTemplateRef('dialog')
const trigger = useTemplateRef('trigger')
const expanded = ref(false)
const id = useId()
const initials = computed(() => {
  const parts = user.value?.name.trim().split(/\s+/) || []
  const first = parts[0]?.[0] || user.value?.email?.[0] || '?'
  return (first + (parts.length > 1 ? parts.at(-1)?.[0] || '' : '')).toUpperCase()
})
async function open() {
  if (!dialog.value || dialog.value.open) return
  trigger.value?.focus({ preventScroll: true })
  expanded.value = true
  await nextTick()
  dialog.value?.showModal()
}
function signOut() {
  dialog.value?.close()
  emit('logout')
}
defineExpose({ open })
</script>

<template>
  <button ref="trigger" type="button" class="account-trigger" aria-label="Open profile"
    :title="user?.name || 'My profile'" aria-haspopup="dialog" :aria-controls="id" :aria-expanded="expanded" @click="open">
    <span class="monogram">{{ initials }}</span>
  </button>
  <dialog :id="id" ref="dialog" class="account-panel" :aria-labelledby="id + '-title'"
    @click.self="dialog?.close()" @close="expanded = false" @keydown.stop>
    <div v-if="expanded" class="account-content">
      <div class="account-heading">
        <h2 :id="id + '-title'">My profile</h2>
        <button type="button" aria-label="Close profile" autofocus @click="dialog?.close()"><AdminIcon name="close" :size="17" /></button>
      </div>
      <div class="account-details">
        <span class="monogram" aria-hidden="true">{{ initials }}</span>
        <div>
          <strong>{{ user?.name }}</strong>
          <span v-if="user?.email" class="email">{{ user.email }}</span>
          <span class="role"><AdminIcon name="shield" :size="13" />{{ user?.is_superadmin ? 'Superadmin' : 'Administrator' }}</span>
        </div>
      </div>
      <div class="account-actions">
        <button type="button" @click="signOut"><AdminIcon name="logout" :size="16" />Sign out</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.account-trigger,.monogram,.account-heading button { display: grid; place-items: center; border-radius: 50%; }
.account-trigger { flex: none; width: 36px; height: 36px; }
.monogram { width: 30px; height: 30px; background: #ffdf77; color: #513e0c; font-size: 12px; font-weight: 700; letter-spacing: -.02em; }
.account-trigger:hover .monogram,.account-trigger[aria-expanded=true] .monogram { box-shadow: 0 0 0 2px #fff, 0 0 0 3px #08733e; }
.account-panel { position: fixed; inset: 52px 14px auto auto; padding: 0; margin: 0; width: min(316px,calc(100vw - 20px)); max-width: none; max-height: calc(100dvh - 64px); overflow: auto; border-radius: 14px; background: #fff; color: #192b21; border: 1px solid #dbe4dd; box-shadow: 0 8px 38px #15392226, 0 2px 6px #1025190c; }
.account-panel::backdrop { background: #102a1b0a; }
.account-heading,.account-details,.role,.account-actions button { display: flex; align-items: center; }
.account-heading { justify-content: space-between; padding: 10px 11px 0 18px; }
.account-heading h2 { margin: 0; font-size: 14px; font-weight: 650; letter-spacing: -.015em; }
.account-heading button { width: 30px; height: 30px; color: #58675e; }
.account-heading button:hover { background: #eff4f0; }
.account-details { padding: 16px 18px 20px; gap: 13px; align-items: flex-start; line-height: 1.45; overflow-wrap: anywhere; }
.account-details .monogram { width: 46px; height: 46px; font-size: 16px; flex-shrink: 0; }
.account-details strong { display: block; font-size: 15px; font-weight: 650; }
.email { display: block; color: #56675e; font-size: 13px; margin-top: 2px; }
.role { margin-top: 9px; width: fit-content; padding: 3px 8px; gap: 5px; color: #005533; background: #e4f3e9; border-radius: 6px; font-size: 11px; font-weight: 600; }
.account-actions { border-top: 1px solid #e2e9e5; padding: 7px; }
.account-actions button { width: 100%; min-height: 41px; padding: 0 12px; gap: 10px; font-size: 13px; border-radius: 8px; font-weight: 600; color: #9a251c; }
.account-actions button:hover { background: #fff1ee; }
@media(max-width:680px) {
  .account-panel { right: 10px; }
  .account-trigger { width: 32px; }
  .monogram { width: 27px; height: 27px; font-size: 11px; }
}
</style>
