<script setup lang="ts">
import type { AdminUser } from '~/types/admin'

const emit = defineEmits<{ logout: [] }>()
const { user } = useSanctumAuth<AdminUser>()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const trigger = useTemplateRef<HTMLButtonElement>('trigger')
const expanded = ref(false)
const id = useId()
const initials = computed(() => user.value?.is_superadmin ? 'SA' : 'A')
const role = computed(() => user.value?.is_superadmin ? 'SuperAdmin' : 'Admin')

function position() {
  if (!trigger.value || !dialog.value) return
  const rect = trigger.value.getBoundingClientRect()
  const top = rect.bottom + 8
  if (rect.bottom <= 0) return dialog.value.close()
  Object.assign(dialog.value.style, {
    top: top + 'px',
    right: Math.max(10, document.documentElement.clientWidth - rect.right) + 'px',
    maxHeight: 'calc(100dvh - ' + (top + 10) + 'px)',
  })
}
function outside(event: Event) {
  if (!expanded.value || !(event.target instanceof Node)) return
  if (!trigger.value?.contains(event.target) && !dialog.value?.contains(event.target)) dialog.value?.close()
}
async function open() {
  if (expanded.value) return dialog.value?.close()
  expanded.value = true
  await nextTick()
  position()
  dialog.value?.show()
}
function closed() {
  expanded.value = false
  if (document.activeElement === document.body || dialog.value?.contains(document.activeElement)) {
    trigger.value?.focus({ preventScroll: true })
  }
}
watch(expanded, (visible, _, onCleanup) => {
  if (!visible) return
  const events = new AbortController()
  const { signal } = events
  window.addEventListener('resize', position, { signal })
  window.addEventListener('scroll', position, { signal, capture: true })
  document.addEventListener('pointerdown', outside, { signal, capture: true })
  document.addEventListener('focusin', outside, { signal })
  onCleanup(() => events.abort())
})
function signOut() {
  dialog.value?.close()
  emit('logout')
}
defineExpose({ open })
</script>

<template>
  <button ref="trigger" type="button" class="account-trigger" aria-label="Open profile"
    :title="role" aria-haspopup="dialog" :aria-controls="id" :aria-expanded="expanded" @click="open">
    <span class="monogram">{{ initials }}</span>
  </button>
  <Teleport v-if="expanded" to="body">
    <dialog :id="id" ref="dialog" class="account-panel" :aria-labelledby="id + '-title'"
      @close="closed" @keydown.stop @keydown.esc.prevent="dialog?.close()">
      <div class="account-content">
        <div class="account-heading">
          <h2 :id="id + '-title'">My profile</h2>
          <button type="button" aria-label="Close profile" autofocus @click="dialog?.close()"><AdminIcon name="close" :size="19" /></button>
        </div>
        <div class="account-details">
          <span class="monogram" aria-hidden="true">{{ initials }}</span>
          <div class="identity">
            <strong>{{ role }}</strong>
            <span v-if="user?.email" class="email">{{ user.email }}</span>
          </div>
        </div>
        <div class="account-actions">
          <button type="button" class="sign-out" @click="signOut"><AdminIcon name="logout" :size="16" />Sign out</button>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.account-trigger,.monogram,.account-panel .account-heading button { display: grid; place-items: center; border-radius: 50%; }
.account-trigger { flex: none; width: 36px; height: 36px; }
.monogram { width: 30px; height: 30px; background: #ffdf77; color: #513e0c; font-size: 12px; font-weight: 700; letter-spacing: -.02em; }
.account-trigger:hover .monogram,.account-trigger[aria-expanded=true] .monogram { box-shadow: 0 0 0 2px #fff, 0 0 0 3px #08733e; }
.account-panel {
  --pad: 14px;
  position: fixed;
  inset: auto;
  z-index: 10000;
  margin: 0;
  padding: 0;
  width: min(320px,calc(100vw - 20px));
  max-width: none;
  max-height: calc(100dvh - 24px);
  overflow: auto;
  border-radius: 14px;
  background: white;
  color: #19362a;
  border: 1px solid #d9e5dd;
  box-shadow: 0 12px 36px #08281724;
  font: 14px/1.45 Inter, ui-sans-serif, system-ui, "Segoe UI", sans-serif;
  text-align: left;
}
.account-panel button { padding: 0; border: none; color: inherit; background: transparent; font: inherit; cursor: pointer; }
.account-heading,.account-details,.account-actions,.account-actions button { display: flex; align-items: center; flex: none; }
.account-heading,.account-actions { justify-content: space-between; }
.account-heading { padding: 9px var(--pad) 4px; }
.account-heading h2 { color: inherit; margin: 0; font-family: inherit; line-height: 1.25; font-size: 16px; font-weight: 650; }
.account-panel .account-heading button { width: 35px; height: 35px; color: #415f50; background: #f1f5f2; }
.account-panel .account-heading button:hover { background: #e2eee6; }
.account-details { display: grid; grid-template-columns: auto minmax(0,1fr); margin: 6px var(--pad) 14px; gap: 7px 10px; padding: 11px; border-radius: 10px; background: #f1f7f3; }
.account-details .monogram { width: 38px; height: 38px; font-size: 15px; }
.identity { flex: 1 1 152px; min-width: 0; overflow-wrap: anywhere; }
.identity strong { display: block; font-size: 14px; font-weight: 650; }
.email { color: #4c6657; font-size: 13px; }
.account-actions { border-top: 1px solid #e2e9e5; padding: 7px; }
.account-actions button { min-height: 38px; padding: 0 12px; gap: 8px; font-size: 13px; border-radius: 9px; font-weight: 600; }
.account-actions .sign-out { color: #9e3026; width: 100%; }
.account-actions .sign-out:hover { background: #fff1ee; }
@media(max-width:680px) {
  .account-trigger { width: 32px; }
  .monogram { width: 27px; height: 27px; font-size: 11px; }
}
@media(max-height:520px) {
  .account-details,.account-heading,.account-actions { padding-block: 6px; }
}
</style>
