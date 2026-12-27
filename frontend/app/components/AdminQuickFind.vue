<script setup lang="ts">
const props = defineProps<{ pages?: { key: string, name: string, icon: string, route: string }[] }>()
const emit = defineEmits<{ openPage: [key: string] }>()
const route = useRoute()
const { destinations } = useAdminModules()
const dialog = useTemplateRef('dialog')
const query = ref('')
const active = ref(false)
const index = ref(0)
const uid = useId()

const items = computed(() => {
  const pages = (props.pages || []).map(p => ({
    title: p.name, icon: p.icon, group: 'Page', address: p.route, run: () => emit('openPage', p.key),
  }))
  const links = destinations.value
    .filter(item => item.to !== route.path.replace(/\/$/, ''))
    .map(item => ({ ...item, address: item.to, group: 'Module', run: () => navigateTo(item.to) }))
  return [...pages, ...links].map(item => ({
    ...item, search: (item.title + ' ' + item.group + ' ' + item.address).toLowerCase(),
  }))
})
const results = computed(() => {
  const term = query.value.toLowerCase().trim()
  if (!term) return items.value
  const words = term.split(/\s+/)
  return items.value.filter(item => words.every(word => item.search.includes(word)))
})
watch(query, () => { index.value = 0 })

async function open() {
  if (active.value || document.querySelector('dialog[open], .admin-modal-backdrop, .admin-image-gallery-backdrop')) return
  query.value = ''
  index.value = 0
  active.value = true
  await nextTick()
  dialog.value?.showModal()
}
function move(delta: number) {
  const count = results.value.length
  if (!count) return
  index.value = (index.value + delta + count) % count
  nextTick(() => dialog.value?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }))
}
function choose(i: number) {
  const item = results.value[i]
  if (!item) return
  dialog.value?.close()
  item.run()
}
function shortcut(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    open()
  }
}
onMounted(() => window.addEventListener('keydown', shortcut))
onUnmounted(() => window.removeEventListener('keydown', shortcut))
defineExpose({ open })
</script>

<template>
  <button class="quick-launch" type="button" aria-label="Quick find" title="Quick find (Ctrl or ⌘ K)" aria-keyshortcuts="Control+k Meta+k" @click="open">
    <AdminIcon name="search" :size="17" />
    <template v-if="!pages"><span>Find a module</span><kbd>Ctrl K</kbd></template>
  </button>
  <dialog v-if="active" ref="dialog" class="quick-dialog" aria-label="Quick find" @close="active = false" @click.self="dialog?.close()" @keydown.stop>
    <div class="quick-box">
      <div class="find-head">
        <AdminIcon name="search" :size="19" />
        <input v-model="query" type="text" autofocus role="combobox" aria-label="Search workspace"
          :aria-controls="uid" :aria-activedescendant="results.length ? uid + '-' + index : undefined"
          aria-expanded="true" aria-autocomplete="list" :placeholder="pages ? 'Find a page or module' : 'Find a module'"
          @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter.prevent="choose(index)">
        <button type="button" aria-label="Close search" @click="dialog?.close()"><AdminIcon name="close" :size="18" /></button>
      </div>
      <div :id="uid" role="listbox" aria-label="Results" class="find-list">
        <div v-for="(item, i) in results" :id="uid + '-' + i" :key="item.group + item.address" :title="item.address" role="option"
          :aria-selected="index === i" @click="choose(i)">
          <AdminIcon :name="item.icon" :size="17" />
          <span>{{ item.title }}</span>
          <small>{{ item.group }}</small>
        </div>
      </div>
      <p v-if="!results.length" role="status">No matches. Try a shorter name.</p>
      <div class="find-foot"><span>↑ ↓ Move</span><span>Enter Open</span><span>Esc Close</span></div>
    </div>
  </dialog>
</template>

<style scoped>
.quick-launch { display: inline-flex; gap: 10px; align-items: center; padding: 8px 10px; font: inherit; font-size: 13px; border-radius: 9px; background: #f1f5f4; color: #445d55; }
.quick-launch kbd { font-size: 11px; padding: 1px 5px; background: white; border: 1px solid #dae2df; border-radius: 4px; }
.quick-dialog { position: fixed; margin: 10dvh auto auto; padding: 0; width: min(520px, 94vw); max-height: 82dvh; border: 0; border-radius: 16px; box-shadow: 0 16px 70px #082b2544; color: var(--ag-ink); background: white; }
.quick-dialog::backdrop { background: #081e1b70; backdrop-filter: blur(3px); }
.quick-box { display: flex; flex-direction: column; max-height: 82dvh; }
.find-head, .find-foot, [role=option] { display: flex; align-items: center; gap: 12px; padding: 12px 16px; }
.find-head { border-bottom: 1px solid var(--ag-line); }
.find-head input { flex: 1; min-width: 0; font-size: 16px; outline: none; border: 0; padding: 4px 0; background: white; }
.find-head:focus-within { box-shadow: inset 0 -2px #058555; }
.find-head button { display: grid; place-items: center; width: 32px; height: 32px; }
.find-list { padding: 6px; overflow: auto; overscroll-behavior: contain; }
[role=option] { cursor: pointer; font-size: 14px; font-weight: 600; border-radius: 8px; }
[role=option] span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
[role=option] small { color: #536961; font-weight: 500; }
[role=option]:hover { background: #f1f6f4; }
[aria-selected=true] { background: #e1f4e9; color: #005639; }
.find-foot { color: #536961; border-top: 1px solid var(--ag-line); font-size: 12px; }
.quick-dialog p { padding: 12px 20px 20px; margin: 0; font-size: 14px; }
@media (max-width: 640px) { .quick-launch :is(kbd,span) { display: none; } }
</style>
