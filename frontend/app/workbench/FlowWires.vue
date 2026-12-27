<script setup lang="ts">
import { useEditor } from './editor'
import { usePageFlow, lineColors } from './flow'
import { publicAddress } from './preview'

const e = useEditor()
const flow = usePageFlow()
const props = defineProps<{ height: number, scale: number, gap: number }>()
const svg = useTemplateRef('svg')
const host = computed(() => e.rendered.get(flow.current.id)?.host)
const outline = shallowRef<{ width: number, top: number, height: number }>()
interface Wire {
  route: string
  path: string
  x: number
  y: number
  endX: number
  endY: number
  color: string
}
const wires = shallowRef<Wire[]>([])

// Recenter only on a new section. Zoom, scroll and draft edits just remeasure.
watch(host, (block, _, cleanup) => {
  if (!block) return
  const ticket = requestAnimationFrame(() => {
    const win = block.ownerDocument.defaultView
    if (!win || e.hit || e.shapes.selected) return
    const rect = block.getBoundingClientRect()
    const offset = Math.max((win.innerHeight - rect.height) / 2, Math.min(100, win.innerHeight / 5))
    win.scrollTo({ top: flow.current.id === 'header' ? 0 : win.scrollY + rect.top - offset, behavior:'instant' })
  })
  cleanup(() => cancelAnimationFrame(ticket))
}, { immediate:true, flush:'post' })

// Route around intermediate frames in the gutters. Both ends are in the
// canvas coordinate system, including each iframe's independent scroll offset.
function path(x: number, y: number, endX: number, endY: number, right: number, left: number, i: number) {
  const mid = right + props.gap / 2
  if (!i) return `M${x} ${y} H${right} C${mid} ${y} ${mid} ${endY} ${left} ${endY} H${endX}`
  const sign = i === 1 ? -1 : 1
  const bend = i === 1 ? -43 : props.height + 45
  const last = left - props.gap / 2
  const r = 6
  return `M${x} ${y} H${mid-r} q${r} 0 ${r} ${sign*r}
    V${bend-sign*r} q0 ${sign*r} ${r} ${sign*r}
    H${last-r} q${r} 0 ${r} ${-sign*r}
    V${endY+sign*r} q0 ${-sign*r} ${r} ${-sign*r} H${endX}`
}

function center(rect: DOMRect, height: number) {
  const middle = (Math.max(0,rect.top) + Math.min(height,rect.bottom)) / 2
  return Math.max(0, Math.min(height, middle))
}

watchEffect(cleanup => {
  const root = svg.value
  const block = host.value
  const source = e.frame
  if (!root || !source || !block) {
    outline.value = undefined
    wires.value = []
    return
  }
  const { scale } = props
  const current = flow.current
  const endpoints = flow.visible.flatMap((target, i) => {
    const frame = flow.frames.get(target.route)
    const doc = frame?.contentDocument
    if (!target.linked || !frame || !doc) return []
    const hash = publicAddress(target.route)?.hash
    const landing = hash ? doc.getElementById(hash) :
      doc.querySelector('main h1') || doc.querySelector('main [data-studio-block]') || doc.querySelector('main')
    if (!landing) return []
    return [{ frame, landing, route:target.route, links:current.origins.get(target.route) || [], i }]
  })
  function measure() {
    const bounds = root!.getBoundingClientRect()
    const box = source!.getBoundingClientRect()
    const right = box.right - bounds.left
    const rect = block!.getBoundingClientRect()
    const top = Math.max(0, rect.top * scale)
    outline.value = { width:box.width, top, height:Math.max(0, Math.min(box.height, rect.bottom * scale) - top) }
    const ports: number[] = []
    wires.value = endpoints.map(({ frame, landing, route, links, i }) => {
      const visible = links.filter(el => el.getClientRects().length && !el.closest('[hidden],[aria-hidden=true]'))
      const link = visible.find(el => el.matches('.studio-click-target') || el.querySelector('.studio-click-target')) || visible[0]
      const start = link?.getBoundingClientRect() || rect
      const boxTo = frame.getBoundingClientRect()
      const dest = landing.getBoundingClientRect()
      const left = boxTo.left - bounds.left
      const x = Math.min(right, Math.max(0, start.right * scale))
      const y = Math.max(6, Math.min(box.height - 6, center(start, source!.clientHeight) * scale))
      const endX = left + Math.max(0, Math.min(boxTo.width, dest.left * scale - 2))
      const endY = boxTo.top - bounds.top + center(dest, frame.clientHeight) * scale
      // Keep handles usable when two links share a row or a hidden slide.
      const startY = [y, y - 12, y + 12, y - 24, y + 24].find(p =>
        p >= 5 && p <= box.height - 5 && ports.every(other => Math.abs(other - p) > 10)) ?? y
      ports.push(startY)
      return { route, x, y:startY, endX, endY, color:lineColors[i]!,
        path:path(x, startY, endX, endY, right, left, i) }
    })
  }
  let ticket = 0
  function schedule() {
    if (!ticket) ticket = requestAnimationFrame(() => { ticket = 0; measure() })
  }
  const observer = new ResizeObserver(schedule)
  const windows = new Set<Window>()
  function track(element: Element) {
    observer.observe(element)
    observer.observe(element.ownerDocument.body)
    const win = element.ownerDocument.defaultView
    if (win) windows.add(win)
  }
  track(block)
  for (const { landing, links } of endpoints) {
    track(landing)
    links.forEach(track)
  }
  for (const win of windows) win.addEventListener('scroll', schedule, { passive:true, capture:true })
  measure()
  cleanup(() => {
    cancelAnimationFrame(ticket)
    observer.disconnect()
    for (const win of windows) win.removeEventListener('scroll', schedule, true)
  })
}, { flush:'post' })

const connections = computed(() => wires.value.map(wire => ({ ...wire, edit:flow.connector(wire.route) })))
</script>

<template>
  <svg ref="svg" class="wires" aria-hidden="true">
    <rect v-if="outline?.height" x="-1" :y="outline.top - 1" :width="outline.width + 2" :height="outline.height + 2"
      rx="2" stroke="#078957" stroke-width="2" fill="#12af6109" />
    <g v-for="wire in wires" :key="wire.route" :data-route="wire.route" :color="wire.color" :opacity="wire.route === flow.target?.route ? 1 : .85">
      <path :d="wire.path" fill="none" stroke="white" stroke-width="3.5" opacity=".7" />
      <path :d="wire.path" fill="none" stroke="currentColor" :stroke-width="wire.route === flow.target?.route ? 1.9 : 1.5" stroke-dasharray="3 4" stroke-linecap="round" />
      <circle :cx="wire.x" :cy="wire.y" r="3.5" fill="white" stroke="currentColor" stroke-width="2" />
      <path :d="'M' + wire.endX + ' ' + wire.endY + ' l-7 -4 v8Z'" fill="currentColor" />
    </g>
  </svg>
  <template v-for="wire in connections" :key="wire.route">
    <button v-if="wire.edit" class="port" draggable="true" :style="{ top:wire.y + 'px', left:wire.x + 'px', color:wire.color }"
      :aria-label="'Edit connection from ' + wire.edit.label" title="Change link or drag to a page, section or screen"
      @click="flow.connect(wire.edit)" @dragstart="flow.beginDrag($event,wire.edit)" />
  </template>
</template>

<style scoped>
.wires { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; z-index: 15; }
.port { position: absolute; z-index: 16; width: 10px; height: 10px; transform: translate(-50%,-50%); border-radius: 50%; border: 2px solid currentColor; background: white; cursor: crosshair; }
.port:hover,.port:focus-visible { box-shadow: 0 0 0 2px white,0 0 0 3px currentColor; background: currentColor; z-index: 17; }
</style>
