<script setup lang="ts">
import type { StudioElementStyle, StudioOffset } from '~/data/content'
import { canvasScale, captureStudioPointer } from '~/utils/studioPointer'
import { studioSelector } from '~/utils/studioStyles'
import { boxHandles, type BoxHandle } from '~/utils/studioBox'
import { clearPosition, currentShift, placeItem, positionArea } from '~/utils/studioPosition'

const props = defineProps<{
  part: boolean
  movable: boolean
  label: string
  frame: HTMLIFrameElement
  targetKey: string
  settings: StudioElementStyle
}>()
const emit = defineEmits<{
  resize: [patch: StudioElementStyle]
  move: [offset: StudioOffset]
  reorder: [direction: number]
  track: [y: number]
  drop: []
  cancel: []
}>()
const moving = ref(false)
const dragTop = ref(0)
let cancelMove: (() => void) | undefined
const bounds = ref<{ left: number, top: number, width: number, height: number }>()
const selector = computed(() => studioSelector(props.targetKey))
const target = () => selector.value ? props.frame.contentDocument?.querySelector<HTMLElement>(selector.value) : null
const { active, start, keyStep, step } = useStudioBox(props, target, measure, patch => emit('resize', patch))
defineExpose({ step })

// Spread the grip targets on short labels. Keep the full hit area inside
// the device even when the selected section spans the entire screen.
function handleStyle(handle: BoxHandle) {
  const box = bounds.value
  if (!box) return
  function coordinate(start: number, length: number, direction: number, limit: number) {
    const span = Math.min(limit - 32, Math.max(68, length))
    const center = Math.max(16 + span / 2, Math.min(limit - 16 - span / 2, start + length / 2))
    return center + direction * span / 2
  }
  const x = coordinate(box.left, box.width, handle.x, props.frame.clientWidth)
  const y = coordinate(box.top, box.height, handle.y, props.frame.clientHeight)
  return { left: x - box.left + 'px', top: y - box.top + 'px', cursor: handle.cursor + '-resize' }
}

// Measure the actual frame. The same content can move as images load, panels
// open and the page scrolls. Keep the grips inside the visible canvas.
function measure() {
  if (moving.value && !props.part) return
  const element = target()
  const rect = element?.getBoundingClientRect()
  const width = props.frame.clientWidth
  const height = props.frame.clientHeight
  if (!rect || rect.width < 2 || rect.height < 2 || rect.bottom < 0 || rect.top > height || rect.right < 0 || rect.left > width) {
    if (!moving.value && !active.value) bounds.value = undefined
    return
  }
  const left = Math.max(1, rect.left)
  const top = Math.max(1, rect.top)
  bounds.value = {
    left, top, width: Math.max(1, Math.min(width - 1, rect.right) - left),
    height: Math.max(1, Math.min(height - 1, rect.bottom) - top),
  }
}

watchEffect(cleanup => {
  const element = target()
  const win = props.frame.contentWindow
  if (!element || !win) return
  const observer = new ResizeObserver(measure)
  observer.observe(element)
  observer.observe(props.frame)
  observer.observe(element.ownerDocument.body)
  win.addEventListener('scroll', measure, true)
  win.addEventListener('resize', measure)
  // Keep the outline in sync when Vue moves a whole section without resizing it.
  function applied(event: MessageEvent) {
    if (event.source === win && event.data?.type === 'leads:preview-applied') requestAnimationFrame(measure)
  }
  window.addEventListener('message', applied)
  if (props.part) {
    element.dataset.studioGrab = ''
    element.addEventListener('pointerdown', beginMove)
  }
  measure()
  cleanup(() => {
    window.removeEventListener('message', applied)
    element.removeEventListener('pointerdown', beginMove)
    delete element.dataset.studioGrab
    observer.disconnect()
    win.removeEventListener('scroll', measure, true)
    win.removeEventListener('resize', measure)
  })
}, { flush: 'post' })
watch(() => props.settings, () => requestAnimationFrame(measure), { deep: true })

function translateBy(element: HTMLElement, x: number, y: number) {
  const area = positionArea(element)?.getBoundingClientRect()
  if (!area?.width || !area.height) return
  return placeItem(element, { x: x / area.width, y: y / area.height })
}

function nudge(x: number, y: number) {
  if (active.value || moving.value) return
  if (!props.part) {
    if (y) emit('reorder', Math.sign(y))
    return
  }
  const element = target()
  if (!element) return
  const shift = currentShift(element)
  const offset = translateBy(element, shift.x + x, shift.y + y)
  if (offset) {
    if (!offset.x && !offset.y) clearPosition(element)
    emit('move', offset)
  }
  measure()
}

// Pointer capture makes the browser send a click to the dragged item after
// release. Do not let that click select it again and close the Adjust panel.
function skipDragClick(win: Window) {
  function prevent(event: MouseEvent) {
    event.preventDefault()
    event.stopImmediatePropagation()
  }
  win.addEventListener('click', prevent, { capture: true, once: true })
  setTimeout(() => win.removeEventListener('click', prevent, true), 0)
}

function beginMove(event: PointerEvent) {
  const selected = target()
  const handle = event.currentTarget as HTMLElement
  if (!selected || event.button !== 0 || cancelMove || active.value) return
  const element = selected
  // On phones leave the page scrollable. The grip accepts touch drags.
  if (handle === element && (event.pointerType === 'touch' || event.target !== element)) return
  event.preventDefault()
  if (handle !== element) handle.focus({ preventScroll: true })
  const shift = currentShift(element)
  let offset: StudioOffset | undefined
  let scrollFrame = 0
  let pointerY = event.clientY
  const frameWindow = props.frame.contentWindow
  const scale = handle === element ? 1 : canvasScale(props.frame)

  function track() {
    emit('track', pointerY)
    const box = props.frame.getBoundingClientRect()
    dragTop.value = Math.max(4, Math.min(props.frame.clientHeight - 38, (pointerY - box.top) / scale - 17)) - (bounds.value?.top ?? 0)
    if (pointerY < box.top + 42 || pointerY > box.bottom - 42) {
      scrollFrame = requestAnimationFrame(track)
    }
  }
  function drag(e: PointerEvent) {
    const dx = (e.clientX - event.clientX) / scale
    const dy = (e.clientY - event.clientY) / scale
    if (!moving.value && Math.hypot(dx, dy) < 3) return
    moving.value = true
    if (props.part) {
      element.dataset.studioMoving = 'true'
      offset = translateBy(element, shift.x + dx, shift.y + dy)
      measure()
    }
    else {
      pointerY = e.clientY
      cancelAnimationFrame(scrollFrame)
      track()
    }
  }
  cancelMove = captureStudioPointer(event, drag, commit => {
    cancelAnimationFrame(scrollFrame)
    cancelMove = undefined
    if (!moving.value) return
    moving.value = false
    if (commit && handle === element && frameWindow) skipDragClick(frameWindow)
    delete element.dataset.studioMoving
    if (!props.part) {
      if (commit) emit('drop')
      else emit('cancel')
    }
    else if (commit && offset) {
      if (!offset.x && !offset.y) clearPosition(element)
      emit('move', offset)
    }
    else if (props.settings.offset) placeItem(element, props.settings.offset)
    else clearPosition(element)
    measure()
  }, frameWindow)
}

onBeforeUnmount(() => cancelMove?.())
</script>

<template>
  <div
    v-if="bounds" class="studio-size-box"
    :class="{ sorting: moving && !part }"
    :style="{ left: bounds.left + 'px', top: bounds.top + 'px', width: bounds.width + 'px', height: bounds.height + 'px' }"
  >
    <button
      v-if="part || movable" type="button" class="move-grip"
      :class="{ inside: bounds.top < 55, below: bounds.top < 55 && bounds.height < 110, moving }"
      :style="moving && !part ? { top: dragTop + 'px' } : undefined"
      :aria-label="part ? 'Move item' : 'Move block'"
      :title="part ? 'Drag to move this item. You can also use the arrow keys.' : 'Drag this block to the green line. You can also use the up and down keys.'"
      @pointerdown="beginMove"
      @keydown.left.prevent="nudge(-4, 0)" @keydown.right.prevent="nudge(4, 0)"
      @keydown.up.prevent="nudge(0, -4)" @keydown.down.prevent="nudge(0, 4)"
    >
      <AdminIcon :name="part ? 'move' : 'moveVertical'" :size="18" />
      <b v-if="moving && !part">{{ label }}</b>
    </button>
    <button
      v-for="handle in boxHandles" :key="handle.name" type="button" class="box-grip"
      :class="{ corner: handle.x && handle.y, vertical: !handle.x, active: active === handle.name }"
      :style="handleStyle(handle)"
      :aria-label="'Resize from ' + handle.name"
      title="Drag to resize. You can also use the arrow keys."
      @pointerdown.prevent="!cancelMove && start($event, handle)" @keydown="keyStep($event, handle)"
    ><span /></button>
  </div>
</template>

<style scoped>
.studio-size-box { position: absolute; pointer-events: none; z-index: 2; outline: 2px solid var(--ag-green); outline-offset: -1px; border-radius: 3px; }
.studio-size-box button { position: absolute; pointer-events: auto; touch-action: none; display: grid; place-items: center; background: transparent !important; }
.studio-size-box .move-grip {
  left: 50%; top: -52px; transform: translateX(-50%); height: 34px; width: 42px;
  border-radius: 12px; border: 2px solid white; box-shadow: 0 2px 7px #06382040;
  cursor: grab; background: var(--ag-green) !important; color: white; padding: 0;
}
.studio-size-box .move-grip.inside { top: 19px; }
.studio-size-box .move-grip.below { top: calc(100% + 20px); }
.studio-size-box .move-grip:hover, .studio-size-box .moving { background: var(--ag-deep) !important; color: white; }
.studio-size-box .moving { cursor: grabbing; }
.studio-size-box.sorting { outline: none; z-index: 5; }
.sorting .box-grip { visibility: hidden; }
.sorting .move-grip { display: flex; gap: 6px; padding: 0 12px; width: max-content; max-width: 210px; }
.move-grip b { font-size: 12px; font-weight: 600; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.move-grip:focus-visible { outline: 3px solid var(--ag-lime); outline-offset: 1px; }
.studio-size-box .box-grip {
  transform: translate(-50%, -50%); width: 32px; height: 32px;
  padding: 0; border: none; user-select: none;
}
.box-grip span {
  width: 10px; height: 23px; background: var(--ag-green); border-radius: 6px;
  border: 2px solid white; box-shadow: 0 1px 4px #06472e66;
}
.box-grip.vertical span { width: 23px; height: 10px; }
.box-grip.corner span { width: 13px; height: 13px; border-radius: 4px; background: white; border-color: var(--ag-green); }
.box-grip:hover span, .box-grip:focus-visible span, .box-grip.active span {
  background: var(--ag-deep); border-color: #fff; box-shadow: 0 0 0 4px color-mix(in srgb, var(--ag-green) 22%, transparent);
}
</style>
