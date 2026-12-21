<script setup lang="ts">
import { studioDevices, type StudioDevice } from '~/utils/studioDevices'
import { insertTools, useEditor } from './editor'
import { lineColors, usePageFlow } from './flow'
import FlowWires from './FlowWires.vue'
import Artboard from './Artboard.vue'

const InsertDialog = defineAsyncComponent(() => import('./InsertDialog.vue'))
const e = useEditor()
const tip = ref<string>()
const flow = usePageFlow()
const stage = useTemplateRef('stage')
const width = ref(0)
const height = ref(0)
const zoom = ref<number>()
const x = ref(0)
const y = ref(0)
const space = ref(false)
const panning = computed(() => e.tool === 'hand' || space.value)
const frames = computed(() => studioDevices.filter(device => e.compare || e.devices === device.key))
watchEffect(() => { flow.perView = width.value < 560 ? 1 : width.value < 770 ? 2 : 3 })
const targets = computed(() => flow.showing ? flow.visible : [])
const gutter = computed(() => flow.showing ? Math.min(44, Math.max(28, width.value * .047)) : 24)
const pageWidth = computed(() => frames.value[0]!.width)
function deviceHeight(device: typeof studioDevices[number]) {
  return Math.round(device.width * (device.key === 'mobile' ? 2.08 : 1.55))
}
const pageHeight = computed(() => deviceHeight(frames.value[0]!))
const tallest = computed(() => Math.max(pageHeight.value, ...targets.value.map(t => deviceHeight(t.device))))
const span = computed(() => frames.value.reduce((sum, d) => sum + d.width, 0) +
  targets.value.reduce((sum, t) => sum + t.device.width, 0))
const gaps = computed(() => gutter.value * (frames.value.length + targets.value.length - 1))
const fitted = computed(() => {
  const padding = width.value < 550 ? 28 : 58
  const horizontal = (width.value - padding - gaps.value) / span.value
  if (flow.showing) return Math.max(.045, Math.min(1, horizontal, (height.value - 232) / tallest.value))
  return Math.max(.1, Math.min(1, horizontal))
})
const scale = computed(() => zoom.value ?? fitted.value)
const frameHeight = computed(() => flow.showing ? pageHeight.value : Math.max(340, Math.round((height.value - (e.preview ? 70 : 128)) / Math.max(fitted.value, .32))))
const boxWidth = computed(() => pageWidth.value * scale.value)
const left = computed(() => (width.value - span.value * scale.value - gaps.value) / 2 + x.value)
const rowHeight = computed(() => flow.showing ? tallest.value : frameHeight.value)
const top = computed(() => (height.value - rowHeight.value * scale.value - (e.preview || flow.showing ? 0 : 30)) / 2 + y.value)
function fit() {
  x.value = y.value = 0
  zoom.value = undefined
}
function focusPage(size = Math.min(1, Math.max(.1, (width.value - 48) / pageWidth.value))) {
  zoom.value = size
  x.value = (span.value * size + gaps.value - pageWidth.value * size) / 2
  const block = e.frame?.contentDocument?.querySelector('.studio-click-target, .studio-edit-active')?.getBoundingClientRect()
  const center = block ? block.top + Math.min(block.height / 2, height.value / (2 * size)) : 0
  const overflow = Math.max(0,(frameHeight.value * size - height.value + 196) / 2)
  y.value = (rowHeight.value - frameHeight.value) * size / 2 + Math.min(overflow, Math.max(-overflow, (frameHeight.value / 2 - center) * size))
}
function magnify(step: number, cx = 0, cy = 0) {
  const current = scale.value
  if (flow.showing && !step) return focusPage(1)
  const next = Math.min(2.5, Math.max(flow.showing ? .045 : .1, step ? current * step : 1))
  if (flow.showing && cx === 0 && cy === 0) {
    // Keep the source frame's center fixed as the row scales around it.
    cx = x.value + (pageWidth.value - span.value) * current / 2
    cy = y.value
  }
  x.value = cx + (x.value - cx) * next / current
  y.value = cy + (y.value - cy) * next / current
  zoom.value = next
}
function wheel(event: WheelEvent) {
  const rect = stage.value!.getBoundingClientRect()
  if (event.ctrlKey || event.metaKey) magnify(Math.exp(-event.deltaY * .003), event.clientX - rect.x - rect.width / 2, event.clientY - rect.y - rect.height / 2)
  else { x.value -= event.deltaX; y.value -= event.deltaY }
}
let origin: { x: number, y: number } | undefined
function begin(event: PointerEvent) {
  if (event.button !== 1 && !panning.value && event.target !== stage.value) return
  stage.value?.setPointerCapture(event.pointerId)
  origin = { x: event.clientX - x.value, y: event.clientY - y.value }
}
function pan(event: PointerEvent) {
  if (!origin || !stage.value?.hasPointerCapture(event.pointerId)) return
  x.value = event.clientX - origin.x
  y.value = event.clientY - origin.y
}
function key(event: KeyboardEvent) {
  if (event.type === 'keyup') { if (event.code === 'Space') space.value = false; return }
  if ((event.target as HTMLElement)?.closest('input,textarea,select,button,[contenteditable],dialog')) return
  if (event.code === 'Space') { event.preventDefault(); space.value = true }
  if (event.key === '1' && event.shiftKey) fit()
}
function release() { space.value = false }
watch([() => e.compare, () => e.preview, () => e.address, () => flow.showing,
  span, () => targets.value.length, () => flow.first], fit)
watch(() => e.devices, () => { if (!e.compare) fit() })
let observer: ResizeObserver
onMounted(() => {
  observer = new ResizeObserver(([size]) => {
    width.value = size!.contentRect.width
    height.value = size!.contentRect.height
  })
  observer.observe(stage.value!)
  window.addEventListener('keydown', key)
  window.addEventListener('keyup', key)
  window.addEventListener('blur', release)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('keydown', key)
  window.removeEventListener('keyup', key)
  window.removeEventListener('blur', release)
})
</script>

<template>
  <div class="board-area">
    <div class="board-tools">
      <div class="switches">
        <button v-for="d in studioDevices" :key="d.key" :title="d.label + ' · ' + d.width + ' px'" :aria-label="d.label"
          :aria-pressed="e.devices === d.key && !e.compare" @click="e.chooseDevice(d.key)">
          <AdminIcon :name="d.key" :size="16" /><b v-if="e.devices === d.key && !e.compare">{{ d.label }}</b>
        </button>
        <button v-if="!e.preview" title="Preview" aria-label="Preview" :aria-pressed="e.compare" @click="e.compare = !e.compare"><AdminIcon name="compare" :size="17" /><b>Preview</b></button>
      </div>
      <div class="zoom-tools">
        <button aria-label="Zoom out" @click="magnify(1/1.2)"><AdminIcon name="minus" :size="13" /></button>
        <button title="Actual size" aria-label="Actual size" @click="magnify(0)">{{ Math.round(scale * 100) }}%</button>
        <button aria-label="Zoom in" @click="magnify(1.2)"><AdminIcon name="plus" :size="13" /></button>
        <button v-if="flow.showing" aria-label="Zoom to page" title="Zoom to page" @click="focusPage()"><AdminIcon name="layout" :size="16" /></button>
        <button title="Fit to canvas" aria-label="Fit to canvas" @click="fit"><AdminIcon name="fit" :size="16" /></button>
      </div>
    </div>
    <div v-if="flow.showing" class="flow-tools">
      <button v-if="flow.trail.length" title="Back to previous page" aria-label="Back to previous page" @click="flow.back"><AdminIcon name="chevronLeft" :size="15" /></button>
      <AdminIcon class="flow-glyph" name="flow" :size="15" />
      <select aria-label="Source section" :value="flow.current.id" @change="flow.pick(($event.target as HTMLSelectElement).value)">
        <option v-for="section in flow.sections" :key="section.id" :value="section.id">{{ section.name }}</option>
      </select>
      <template v-if="flow.count">
        <button aria-label="Previous screens" :disabled="!flow.first" @click="flow.index = flow.first - flow.perView"><AdminIcon name="chevronLeft" :size="14" /></button>
        <span aria-live="polite">{{ flow.first + 1 }}{{ targets.length > 1 ? '–' + (flow.first + targets.length) : '' }} / {{ flow.count }}</span>
        <button aria-label="Next screens" :disabled="flow.first + targets.length >= flow.count" @click="flow.index = flow.first + targets.length"><AdminIcon name="chevronRight" :size="14" /></button>
      </template>
      <span v-else>{{ e.ready ? 'No screens' : 'Loading…' }}</span>
      <button v-if="flow.canAdd" class="new-link" aria-label="Add link" title="Add link or drag to a page or layer" draggable="true"
        @dragstart="flow.beginDrag($event)" @click="flow.connect()">
        <AdminIcon name="plus" :size="14" />Link
      </button>
    </div>
    <div ref="stage" class="surface" :class="{ hand: panning }"
      :style="{ backgroundPosition: x + 'px ' + y + 'px' }" @pointerdown="begin" @pointermove="pan" @lostpointercapture="origin = undefined" @wheel.prevent="wheel">
      <div v-if="width" class="row" :style="{ left: left + 'px', top: top + 'px', gap: gutter + 'px' }">
        <Artboard v-for="d in frames" :key="d.key" :screen="d.key" :scale="scale" :height="frameHeight" />
        <template v-if="flow.showing">
          <div class="screen-label origin" :title="flow.source" :style="{ width: boxWidth + 'px' }">
            <AdminIcon :name="e.devices" :size="14" /><strong>{{ flow.source }}</strong>
          </div>
          <button class="screen-url origin" :style="{ width: boxWidth + 'px', top: frameHeight * scale + 8 + 'px' }" :title="e.address" :aria-label="'Select section ' + flow.current.name" @click="flow.pick(flow.current.id)">{{ flow.current.name }}</button>
          <div v-for="(target, i) in targets" :key="target.route" class="destination"
            :class="{ linked: target.linked, candidate: !target.linked, picked: target.route === flow.target?.route, compact: target.device.width * scale < 108 }"
            :style="{ '--wire': target.linked ? lineColors[i] : '#61716a' }"
            @dragover="flow.drag && $event.preventDefault()" @drop.prevent="flow.apply(target.route)" @click="flow.open(target)">
            <div class="screen-label" :title="target.name">
              <i v-if="target.linked">{{ flow.first + i + 1 }}</i>
              <strong>{{ target.name }}</strong>
              <button v-if="target.linked && flow.connector(target.route)" :aria-label="'Reconnect ' + target.name" title="Change destination"
                draggable="true" @dragstart="flow.beginDrag($event, flow.connector(target.route))"
                @click.stop="flow.connect(flow.connector(target.route))"><AdminIcon name="link" :size="14"/></button>
              <button v-if="!target.linked" :aria-label="'Dismiss screen ' + target.name" title="Remove from canvas only"
                @click.stop="e.screens.delete(target.route)"><AdminIcon name="close" :size="13" /></button>
            </div>
            <Artboard :screen="target.device.key" :target="target" :scale="scale" :height="deviceHeight(target.device)" />
            <div class="screen-info">
              <label class="size-picker" :title="target.device.label + ' · ' + target.device.width + ' px'" @click.stop>
                <AdminIcon :name="target.device.key" :size="14" />
                <select :value="target.device.key" :aria-label="'Screen size for ' + target.name"
                  @change="e.screenSizes.set(target.route, ($event.target as HTMLSelectElement).value as StudioDevice)">
                  <option v-for="d in studioDevices" :key="d.key" :value="d.key">{{ d.label }} · {{ d.width }} px</option>
                </select>
              </label>
              <button class="screen-url" :title="target.route" :aria-label="'Open screen ' + target.name">{{ target.route }}</button>
              <button v-if="!target.linked" class="attach" :aria-label="'Link to ' + target.name" :disabled="!e.ready"
                title="Choose a source section" @click.stop="flow.pending = { id: flow.current.id, screen: target }">
                <AdminIcon name="plus" :size="12"/><span>Link</span>
              </button>
            </div>
          </div>
          <FlowWires :height="rowHeight * scale" :scale="scale" :gap="gutter" />
        </template>
      </div>
      <div v-if="panning" class="pan-pad" />
    </div>
    <InsertDialog v-if="e.insertion" :request="e.insertion" />
    <div v-if="!e.preview" class="dock">
      <button title="Select (V)" aria-label="Select" :aria-pressed="e.tool === 'select'" @click="e.tool = 'select'">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m4 2 16 11-8 1-4 7z" /></svg>
      </button>
      <button title="Hand (H)" aria-label="Hand" :aria-pressed="e.tool === 'hand'" @click="e.tool = e.tool === 'hand' ? 'select' : 'hand'">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.6"><path d="M8 12V5a1.5 1.5 0 1 1 3 0v5-7a1.5 1.5 0 1 1 3 0v7-5a1.5 1.5 0 1 1 3 0v6-3a1.5 1.5 0 1 1 3 0v7a7 7 0 0 1-7 7c-3 0-5-1-7-4l-3-6q-1-4 3-2l2 3z"/></svg>
      </button>
      <i />
      <button v-for="item in insertTools" :key="item.icon" class="insert-tool"
        :aria-label="item.label" :aria-keyshortcuts="item.key" aria-haspopup="dialog"
        :aria-describedby="tip === item.icon ? 'tool-' + item.icon : undefined"
        @pointerenter="$event.pointerType === 'mouse' && (tip = item.icon)" @pointerleave="tip = undefined"
        @focus="tip = item.icon" @blur="tip = undefined" @keydown.esc.stop="tip = undefined"
        @click="tip = undefined; e.requestInsert(item.type)">
        <AdminIcon :name="item.icon" :size="item.icon === 'plus' ? 19 : 17" />
        <span v-if="tip === item.icon && !e.insertion" :id="'tool-' + item.icon" role="tooltip">
          {{ item.label }} <kbd>{{ item.key }}</kbd>
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.board-area { position: relative; display: grid; grid-template-rows: 46px 1fr; background: #eef0ef; min-width: 0; min-height: 0; overflow: hidden; }
.board-tools,.switches,.zoom-tools,.board-tools button,.dock { display: flex; align-items: center; gap: 3px; }
.board-tools { padding: 0 14px; background: #f8f9f8; border-bottom: 1px solid var(--hair); justify-content: space-between; }
.board-tools button,.dock button { border-radius: 6px; justify-content: center; height: 30px; min-width: 29px; padding: 0 5px; gap: 6px; }
.board-tools b { font-weight: 560; padding-right: 4px; }
.board-tools button:hover { background: #e8ece9; }
.switches button[aria-pressed=true] { background: #ddefe5; color: #006740; }
.surface { position: relative; background-image: radial-gradient(#c8ceca .85px,transparent .9px); background-size: 16px 16px; overflow: clip; touch-action: none; }
.row { position: absolute; display: flex; align-items: flex-start; }
.hand,.pan-pad { cursor: grab; }
.hand:active { cursor: grabbing; }
.pan-pad { position: absolute; inset: 0; z-index: 30; }
.dock { position: absolute; z-index: 35; bottom: 15px; left: 50%; transform: translateX(-50%); border-radius: 14px; padding: 6px; background: #fff; border: 1px solid #132e241f; box-shadow: 0 5px 15px #1b46231a,0 2px 3px #18332512; }
.dock i { height: 22px; margin: 0 4px; border-left: 1px solid var(--hair); }
.dock button { display: grid; place-content: center; width: 34px; height: 34px; border-radius: 8px; }
.insert-tool { position:relative }
.insert-tool [role=tooltip] { position:absolute; bottom:calc(100% + 13px); left:50%; transform:translateX(-50%); background:#182820; color:white; white-space:nowrap; padding:7px 10px; border-radius:7px; font-size:12px; pointer-events:none; box-shadow:0 3px 9px #0002 }
.insert-tool:last-child [role=tooltip] { left:auto; right:-4px; transform:none }
.insert-tool kbd { margin-left:7px; color:#bce7ce; font:inherit }
.dock button:hover { background: #eff3ef; }
.dock button[aria-pressed=true] { color: white; background: #007745; }
.flow-glyph { margin: 0 9px 0 5px; color: var(--active); flex-shrink: 0; }
.flow-tools { position: absolute; z-index: 35; top: 62px; left: 50%; transform: translateX(-50%); display: flex; align-items: center; padding: 4px; max-width: calc(100% - 16px); background: white; box-shadow: 0 2px 9px #192c2010; border: 1px solid #dce4df; border-radius: 10px; }
.flow-tools select { background: #f0f5f2; color: #195139; border: 0; padding: 5px 8px; margin-right: 4px; font-size: 12px; font-weight: 600; border-radius: 6px; min-width: 0; max-width: 185px; height: 29px; cursor: pointer; }
.flow-tools button { min-width: 26px; height: 28px; display: grid; place-items: center; border-radius: 5px; }
.flow-tools .new-link { display: flex; align-items: center; padding: 0 9px; gap: 3px; background: var(--active); color: white; font-weight: 600; flex: none; margin-left: 5px; }
.flow-tools .new-link:enabled:hover { background: #095636; }
.flow-tools button:enabled:hover { background: #eef1ef; }
.flow-tools span { font-variant-numeric: tabular-nums; color: #53675c; font-size: 11px; white-space: nowrap; padding: 0 4px; }
.destination { position: relative; cursor: pointer; flex: none; }
.candidate { outline: 1px dashed #779486; outline-offset: 2px; }
.candidate:hover { outline-color: var(--active); }
.screen-info { position: absolute; top: calc(100% + 5px); display: flex; gap: 4px; align-items: center; width: 100%; }
.screen-info .screen-url { position: static; min-width: 0; flex: 1; }
.size-picker,.attach { display: flex; align-items: center; gap: 2px; color: var(--active); border-radius: 5px; font-size: 11px; font-weight: 600; }
.size-picker { position: relative; flex: none; padding: 4px 2px; }
.size-picker select { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; }
.size-picker:hover,.size-picker:focus-within,.attach:enabled:hover { background: #d4e7db; }
.attach { padding: 4px; background: #fff; }
.compact .attach span,.compact .screen-label i { display:none; }
.compact .screen-label { gap: 2px; }
.compact .screen-label button { padding-inline: 1px; }
.linked.picked::after,.linked:hover::after { content: ''; position: absolute; inset: -2px; border: 2px solid var(--wire); pointer-events: none; border-radius: 3px; }
.linked:not(.picked):hover::after { opacity: .55; }
.screen-label,.screen-url { position: absolute; width: 100%; overflow: hidden; white-space: nowrap; color: #35463e; font-size: 11px; }
.screen-label { top: -27px; display: flex; align-items: center; gap: 6px; height: 20px; }
.screen-label button { margin-left: auto; color: var(--wire); padding: 3px 4px; border-radius: 5px; }
.screen-label button:hover { background: white; }
.screen-label i { flex: none; min-width: 17px; background: var(--wire); color: white; border-radius: 5px; padding: 0 3px; font: 600 10px/17px Inter,sans-serif; text-align: center; }
.screen-label strong { font-weight: 650; text-overflow: ellipsis; overflow: hidden; }
.screen-url { text-overflow: ellipsis; top: calc(100% + 8px); text-align: left; color: #5e7065; }
.origin { left: 0; color: var(--active); font-weight: 600; }
.screen-url:hover { text-decoration: underline; }
@media(max-width:1150px) { .switches b { display: none } }
@media(max-width:450px) { .flow-glyph { display: none; } .flow-tools select { max-width: 118px; } }
@media(max-width:360px) { .board-tools button { min-width: 25px; padding: 0 4px; } .dock { gap: 1px; padding: 4px; } }
@media(max-width:550px) { .board-tools { padding: 0 5px } .switches,.zoom-tools { gap: 0 } }
</style>
