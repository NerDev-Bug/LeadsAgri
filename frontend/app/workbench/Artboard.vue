<script setup lang="ts">
import { previewAddress, publicAddress, type Screen } from './preview'
import { usePageFlow } from './flow'
import { useEditor } from './editor'
import { deviceFrame, type StudioDevice } from '~/utils/studioDevices'

const e = useEditor()
const flow = usePageFlow()
const props = defineProps<{ screen: StudioDevice, scale: number, height: number, target?: Screen }>()
const device = computed(() => deviceFrame(props.screen))
const active = computed(() => !props.target && e.devices === props.screen)
const frame = useTemplateRef('frame')
const synced = ref(false)
const slow = ref(false)
const nonce = ref(0)
const route = computed(() => props.target?.route ?? e.address)
const marker = computed(() => (props.target?.key ?? e.pageId) + '-' + props.screen + '-' + nonce.value)
const address = computed(() => previewAddress(route.value, marker.value,
  props.target ? (props.target.custom ? props.target.key : undefined) : (e.page.custom ? e.pageId : undefined)))
// A destination is read-only. Keep its anchor in view even when the router
// restores the scroll position or images above the section finish loading.
watch([frame, synced, route], ([iframe, ready, url], _, cleanup) => {
  if (!ready || !iframe) return
  if (props.target) {
    flow.frames.set(url, iframe)
    cleanup(() => { if (flow.frames.get(url) === iframe) flow.frames.delete(url) })
  }
  const hash = publicAddress(url)?.hash
  const doc = iframe.contentDocument
  const win = doc?.defaultView
  if (!hash || !doc || !win) return
  let ticket = 0
  const align = () => {
    ticket = 0
    const el = doc.getElementById(hash)
    if (!el) return
    const header = doc.querySelector('header')
    const inset = header && ['fixed','sticky'].includes(win.getComputedStyle(header).position)
      ? header.offsetHeight : 0
    const top = Math.max(0, Math.min(doc.documentElement.scrollHeight - win.innerHeight,
      win.scrollY + el.getBoundingClientRect().top - inset))
    if (Math.abs(win.scrollY - top) > 1) win.scrollTo({ top, behavior:'instant' })
  }
  function schedule() { if (!ticket) ticket = requestAnimationFrame(align) }
  schedule()
  const observer = new ResizeObserver(schedule)
  if (props.target) {
    observer.observe(doc.body)
    win.addEventListener('scroll', schedule, { passive:true })
  }
  cleanup(() => {
    observer.disconnect()
    win.removeEventListener('scroll', schedule)
    cancelAnimationFrame(ticket)
  })
}, { flush:'post' })
function send(type: string, values = {}) {
  frame.value?.contentWindow?.postMessage({ type: 'leads:' + type, ...values }, location.origin)
}
let initialSnapshot: string | undefined
function render() {
  if (!synced.value) initialSnapshot = e.snapshot
  send('preview', { payload: e.previewPayload })
}
let timeout: ReturnType<typeof setTimeout>
let batch: ReturnType<typeof setTimeout>
function start() {
  synced.value = slow.value = false
  clearTimeout(timeout)
  clearTimeout(batch)
  timeout = setTimeout(() => { slow.value = true }, 10000)
}
watch(address, start)
watch(() => e.snapshot, () => {
  if (!synced.value) return
  clearTimeout(batch)
  batch = setTimeout(render, 40)
})
watch(() => e.preview, value => {
  if (props.target) return
  if (!value) nonce.value++
  else send('inspect-mode', { enabled: false })
})
watchEffect(() => {
  if (active.value) {
    e.frame = frame.value
    e.ready = synced.value
  }
})
function receive(event: MessageEvent) {
  const data = event.data
  if (event.origin !== location.origin || event.source !== frame.value?.contentWindow || data?.nonce !== marker.value) return
  if (data.type === 'leads:preview-ready') {
    // Reordering screens can reload an iframe without replacing the DOM node.
    // Release the old document and measure the new one after it accepts the draft.
    if (synced.value) start()
    send('inspect-mode', { enabled: !e.preview && !props.target })
    render()
  }
  if (data.type === 'leads:preview-applied') {
    const initial = !synced.value
    // A user can edit while the frame is still applying its first draft.
    // Catch up before exposing its layers or focusing a newly added block.
    if (initial && initialSnapshot !== e.snapshot) return render()
    initialSnapshot = undefined
    synced.value = true
    clearTimeout(timeout)
    if (!active.value || e.preview) return
    const focus = e.focusAfterRender || (initial && e.selected)
    if (focus) {
      e.focusAfterRender = ''
      requestAnimationFrame(() => send('focus-block', { blockId: focus }))
    }
    if (e.shapes.selected) requestAnimationFrame(() => e.shapes.revealShape())
  }
  if (props.target) return
  if (data.type === 'leads:save-draft') e.saveDraft(true)
  if (data.type === 'leads:quick-find') e.find?.()
  if (e.preview) return
  if (data.type === 'leads:undo') e.undo(-1)
  if (data.type === 'leads:redo') e.undo(1)
  if (data.type === 'leads:inspect' && data.payload) {
    e.devices = props.screen
    e.select(data.payload.global || data.payload.blockId, data.payload, data.edit)
  }
  if (data.type === 'leads:shape-select' && data.id) {
    e.devices = props.screen
    nextTick(() => e.shapes.select(data.id, false, data.box))
  }
  if (data.type === 'leads:inspect-cleared' || data.type === 'leads:inspect-background') e.clear()
}

const dropIndex = ref(0)
const line = ref<number>()
function insertion(y: number) {
  const doc = frame.value?.contentDocument
  if (!doc) return
  const boxes = e.graph.layers.flatMap(layer => {
    const rect = doc.querySelector('[data-studio-block="' + CSS.escape(layer.id) + '"]')?.getBoundingClientRect()
    return rect && rect.height ? [{ rect, index: layer.index }] : []
  })
  const next = boxes.find(item => y < item.rect.top + item.rect.height / 2)
  dropIndex.value = next?.index ?? e.length
  line.value = Math.max(2, Math.min(props.height - 4, next?.rect.top ?? boxes.at(-1)?.rect.bottom ?? 90))
}
function track(event: DragEvent) {
  trackPointer(event.clientY)
}
function trackPointer(clientY: number) {
  const box = frame.value!.getBoundingClientRect()
  if (clientY < box.top + 30 || clientY > box.bottom - 30)
    frame.value?.contentWindow?.scrollBy({ top: clientY < box.top + 30 ? -16 : 16, behavior: 'instant' })
  insertion((clientY - box.top) / props.scale)
}
function drop() {
  e.drop(dropIndex.value)
  line.value = undefined
}
function finishMove() {
  const from = e.layer?.index
  if (from != null && line.value != null) e.move(from, dropIndex.value > from ? dropIndex.value - 1 : dropIndex.value)
  line.value = undefined
}
function shift(direction: number) {
  if (e.layer) e.move(e.layer.index, e.layer.index + direction)
}
watch(() => e.drag, value => { if (!value) line.value = undefined })
onMounted(() => {
  window.addEventListener('message', receive)
  start()
})
onBeforeUnmount(() => {
  clearTimeout(batch)
  clearTimeout(timeout)
  window.removeEventListener('message', receive)
})
</script>

<template>
  <div class="sheet" :class="{ current: active }" :style="{ width: device.width * scale + 'px', height: height * scale + 'px' }">
    <button v-if="!flow.showing" class="caption" :aria-label="'Activate ' + device.label" @click="e.devices = screen">
      <AdminIcon :name="screen" :size="14" />{{ device.label }} <span>{{ device.width }}</span>
    </button>
    <div class="paper" :style="{ width: device.width + 'px', height: height + 'px', transform: 'scale(' + scale + ')' }">
      <iframe :key="address" ref="frame" :title="target ? target.name + ' destination' : device.label + ' artboard'" :inert="!!target" :src="address" />
      <AdminStudioResize v-if="active && synced && frame && e.key && !e.preview && !e.drag && e.tool === 'select'"
        :key="e.key" :target-key="e.key" :frame="frame" :label="e.layer?.name || ''" :part="e.part"
        :settings="e.style" :movable="!!e.layer && e.layer.index >= 0"
        @resize="e.change" @move="e.change({ offset: $event })" @reorder="shift" @track="trackPointer"
        @cancel="line = undefined" @drop="finishMove" />
      <div v-if="e.guides && !e.preview && !target" class="overlay" :style="{ '--cols': screen === 'mobile' ? 4 : screen === 'tablet' ? 8 : 12 }" />
      <div v-if="e.drag && !target" class="receiver" @dragover.prevent="track" @dragleave="line = undefined" @drop.prevent="drop" />
      <div v-if="e.mask && active" class="receiver" @dragover.prevent @drop.prevent="e.change({ advanced: { ...e.style.advanced, shape:e.mask } }); e.mask = undefined" />
      <div v-if="line != null" class="placement" :style="{ top: line + 'px' }" />
    </div>
    <div v-if="!synced" class="loading">
      <button v-if="slow" @click="nonce++">Reload {{ device.label }}</button>
      <span v-else>Opening {{ device.label }}…</span>
    </div>
  </div>
</template>

<style scoped>
.sheet { position: relative; flex-shrink: 0; background: white; box-shadow: 0 0 0 1px #1f382519,0 4px 18px #203b3612; }
.current { box-shadow: 0 0 0 1px #13815385,0 5px 24px #1f482b11; }
.caption { position: absolute; display: flex; top: -24px; gap: 6px; align-items: center; color: #66766e; white-space: nowrap; font-size: 11px; font-weight: 600; max-width: 100%; overflow: hidden; }
.caption span { color: #708078; font-weight: 400; }
.current .caption { color: #00633c; }
.paper { overflow: hidden; transform-origin: 0 0; position: relative; }
iframe { width: 100%; height: 100%; border: 0; display: block; }
iframe[inert] { pointer-events: none; }
.overlay,.receiver,.loading { position: absolute; inset: 0; z-index: 10; }
.overlay { pointer-events: none; margin: 0 5%; background: linear-gradient(to right,#228b6b1c 88%,transparent 88%) 0 0 / calc(100% / var(--cols)) 100%; }
.placement { position: absolute; left: 0; right: 0; border-top: 5px solid #04925c; pointer-events: none; z-index: 22; }
.loading { display: grid; place-content: center; font-size: 12px; color: #4c695d; background: #fcfefd; }
</style>
