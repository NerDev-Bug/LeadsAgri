<script setup lang="ts">
import { studio } from '~/data/content'
import { useStudioPreview } from '~/utils/previewQuery'
import { websiteDestination } from '~/utils/siteFocus'
import { captureStudioPointer } from '~/utils/studioPointer'
import { boxHandles } from '~/utils/studioBox'
import { fitShape, transformShape, useShapeSelection, type ShapeBox, type ShapeTool } from '~/utils/studioShapes'

const props = defineProps<{ pageKey: string, blockId: string }>()
const shapes = computed(() => studio.pages[props.pageKey]?.shapes?.filter(s => s.blockId === props.blockId) || [])
const layer = ref<HTMLElement>()
const selected = useShapeSelection()
const preview = useStudioPreview()
const bounds = ref({ width: 0, height: 0 })
const gesture = shallowRef<{ id: string, box: ShapeBox, tool: ShapeTool }>()
let cancel: (() => void) | undefined
watch(layer, (el, _, cleanup) => {
  if (!el) return
  function measure() {
    bounds.value = { width: el!.clientWidth, height: el!.clientHeight }
  }
  const observer = new ResizeObserver(measure)
  observer.observe(el)
  measure()
  cleanup(() => observer.disconnect())
})
onBeforeUnmount(() => cancel?.())

const items = computed(() => shapes.value.map(shape => ({
  shape,
  link: shape.opacity > 0 && (shape.text?.trim() || shape.image || shape.color !== 'none' || shape.outline)
    ? websiteDestination(shape.linkTo) : '',
  box: gesture.value?.id === shape.id ? gesture.value.box : fitShape(shape, bounds.value),
})))
function position(box: ShapeBox) {
  return {
    left: box.x * 100 + '%', top: box.y * 100 + '%',
    width: box.width + 'px', height: box.height + 'px',
    transform: 'translate(-50%, -50%) rotate(' + box.angle + 'deg)',
  }
}

// Use another edge when the rotation grip would be clipped by the section.
function turnPosition(box: ShapeBox) {
  const { width, height } = bounds.value
  const angle = box.angle * Math.PI / 180
  const cos = Math.cos(angle), sin = Math.sin(angle)
  const dx = box.width / 2 + 30, dy = box.height / 2 + 30
  const edges = [[0, -dy], [dx, 0], [-dx, 0], [0, dy]] as const
  const [x, y] = edges.find(([u, v]) => {
    const left = box.x * width + u * cos - v * sin
    const top = box.y * height + u * sin + v * cos
    return left >= 16 && left <= width - 16 && top >= 16 && top <= height - 16
  }) || [0, Math.min(0, 30 - box.height / 2)]
  return { left: box.width / 2 + x + 'px', top: box.height / 2 + y + 'px' }
}

// Pointer capture keeps the gesture in this section. Only the final geometry
// enters the draft, so a long drag is a single undo step.
function start(event: PointerEvent, id: string, box: ShapeBox, tool: ShapeTool) {
  if (cancel || event.button !== 0 || !event.isPrimary || !layer.value
    || !document.documentElement.classList.contains('studio-inspect-on')) return
  event.preventDefault()
  // The selection bar in the parent has focus after a completed drag.
  // Route Escape to this frame until the current gesture ends.
  window.focus()
  const area = layer.value.getBoundingClientRect()
  const angle = (e: PointerEvent) => Math.atan2(e.clientY - area.top - box.y * area.height, e.clientX - area.left - box.x * area.width)
  const initial = angle(event)
  function move(e: PointerEvent) {
    const dx = e.clientX - event.clientX, dy = e.clientY - event.clientY
    if (!gesture.value && Math.hypot(dx, dy) < 3) return
    const delta = tool === 'rotate' ? (angle(e) - initial) * 180 / Math.PI : dx
    gesture.value = { id, tool, box: transformShape(box, area, tool, delta, dy) }
  }
  cancel = captureStudioPointer(event, move, commit => {
    if (commit) {
      // Preserve the last frame while the draft travels back from the editor.
      const shape = shapes.value.find(item => item.id === id)
      if (shape && gesture.value) Object.assign(shape, gesture.value.box)
      window.parent.postMessage({ type: 'leads:shape-select', id, box: gesture.value?.box, nonce:preview?.nonce }, location.origin)
    }
    gesture.value = undefined
    cancel = undefined
  })
}
</script>

<template>
  <div v-if="items.length" ref="layer" class="studio-shape-layer">
    <div v-for="{ shape, box, link } in items" :key="shape.id" :data-studio-shape="shape.id"
      :class="{ picked: selected === shape.id || gesture?.id === shape.id }" :style="position(box)"
      @pointerdown.stop="start($event, shape.id, box, 'move')">
      <div class="art" :style="{ opacity: shape.opacity / 100 }">
        <StudioShapeArt :kind="shape.kind" :color="shape.color" :image="shape.image"
          :outline="shape.outline" :outline-color="shape.outlineColor" :width="box.width" :height="box.height"
          :class="{ 'empty-shape': shape.color === 'none' && !shape.image && !shape.outline && !shape.text }" />
        <div v-if="shape.text" class="caption" :style="{
          color: shape.ink || 'white', fontSize: Math.min(box.height * .19, box.width / (1 + shape.text.length)) + 'px',
          top: shape.kind === 'triangle' ? '65%' : '50%',
        }">{{ shape.text }}</div>
      </div>
      <NuxtLink v-if="link" class="shape-link" :to="link" :aria-label="shape.linkLabel || shape.text || link" />
      <template v-if="selected === shape.id">
        <div v-for="handle in boxHandles" :key="handle.name" class="grip" :data-grip="handle.name"
          :class="{ edge: !handle.x || !handle.y }"
          :style="{ left: (handle.x + 1) * 50 + '%', top: (handle.y + 1) * 50 + '%', cursor: handle.cursor + '-resize' }"
          @pointerdown.stop="start($event, shape.id, box, handle)" />
        <div class="turn" :style="turnPosition(box)" title="Rotate shape" data-grip="rotate" @pointerdown.stop="start($event, shape.id, box, 'rotate')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 2v6h-6" />
          </svg>
        </div>
      </template>
    </div>
    <template v-if="gesture?.tool === 'move'">
      <div v-if="gesture.box.x === .5" class="guide vertical" />
      <div v-if="gesture.box.y === .5" class="guide horizontal" />
    </template>
  </div>
</template>

<style>
[data-studio-block]:has(> .studio-shape-layer) { position: relative; }
html.studio-inspect-on .studio-shape-layer [data-studio-shape] { pointer-events: auto; cursor: grab; touch-action: none; user-select: none; }
html.studio-inspect-on .empty-shape > path { stroke: #08733e; stroke-width: 2px; stroke-dasharray: 5 3; vector-effect: non-scaling-stroke; }
html.studio-inspect-on .studio-shape-layer [data-studio-shape]:hover { outline: 1px dashed #08733e; }
</style>
<style scoped>
.studio-shape-layer { position: absolute; inset: 0; pointer-events: none; z-index: 4; }
[data-studio-shape] { position: absolute; container-type: size; }
.art { position: absolute; inset: 0; pointer-events: none; }
.shape-link { position: absolute; inset: 0; pointer-events: auto; }
:global(html.studio-inspect-on .shape-link) { pointer-events: none; visibility: hidden; }
.shape-link:focus-visible { outline: 3px solid var(--leads-primary); outline-offset: 3px; box-shadow: 0 0 0 3px white; }
.art svg { display: block; width: 100%; height: 100%; }
.caption { position: absolute; left: 50%; transform: translate(-50%,-50%); text-align: center; font-weight: 700; white-space: nowrap; line-height: 1.1; }
.picked { outline: 2px solid #08733e !important; box-shadow: 0 0 0 3px white; }
.grip, .turn { position: absolute; width: 24px; height: 24px; transform: translate(-50%,-50%); display: grid; place-items: center; touch-action: none; }
.grip::after, .turn { background: white; border-radius: 50%; border: 2px solid #08733e; box-shadow: 0 1px 4px #03291844; }
.grip::after { content: ''; width: 12px; height: 12px; }
.turn { width: 28px; height: 28px; color: #055436; cursor: grab; }
.turn svg { width: 16px; height: 16px; }
@container (width < 70px) or (height < 70px) { .edge { display: none; } }
.guide { position: absolute; background: #8fc32f; box-shadow: 0 0 0 1px white; }
.vertical { top: 0; bottom: 0; left: 50%; width: 1px; }
.horizontal { left: 0; right: 0; top: 50%; height: 1px; }
</style>
