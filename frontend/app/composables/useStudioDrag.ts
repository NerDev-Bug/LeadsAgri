import type { StudioDrag, StudioLayer } from '~/types/admin'

import { canvasScale } from '~/utils/studioPointer'

// Library drops and the on-page handle share the same insertion points.
export function useStudioDrag(
  frame: Ref<HTMLIFrameElement | null>,
  rows: ComputedRef<StudioLayer[]>,
  apply: (item: StudioDrag, slot: number) => void,
) {
  const drag = shallowRef<StudioDrag | null>(null)
  const marker = ref<number | null>(null)
  let slot = 0

  function startDrag(event: DragEvent, item: StudioDrag) {
    if (!event.dataTransfer) return
    event.dataTransfer.effectAllowed = item.kind === 'move' ? 'move' : 'copy'
    event.dataTransfer.setData('text/plain', item.label)
    drag.value = item
  }

  function endDrag() {
    drag.value = null
    marker.value = null
  }

  function dragOver(event: DragEvent) {
    if (drag.value && drag.value.kind !== 'theme') trackSection(event.clientY)
  }

  function trackSection(clientY: number) {
    const iframe = frame.value
    const doc = iframe?.contentDocument
    if (!iframe || !doc) return
    const bounds = iframe.getBoundingClientRect()
    const screenY = clientY - bounds.top
    const y = screenY / canvasScale(iframe)
    if (screenY < 42 || screenY > bounds.height - 42) {
      const step = drag.value ? 48 : 12
      iframe.contentWindow?.scrollBy({ top: screenY < 42 ? -step : step, behavior: 'instant' })
    }
    const blocks = new Map(Array.from(doc.querySelectorAll<HTMLElement>('[data-studio-block]'),
      el => [el.dataset.studioBlock, el.getBoundingClientRect()] as const))
    let line = y
    slot = 0
    for (const row of rows.value) {
      if (row.hidden) continue
      const box = blocks.get(row.id)
      if (!box) continue
      if (y < box.top + box.height / 2) {
        slot = row.index
        line = box.top
        break
      }
      slot = row.index + 1
      line = box.bottom
    }
    marker.value = Math.max(8, Math.min(iframe.clientHeight - 8, line))
  }

  function drop(at = slot) {
    const item = drag.value
    endDrag()
    if (item) apply(item, at)
  }

  function dropSection(from: number) {
    const row = rows.value.find(item => item.index === from)
    if (row && marker.value !== null) apply({ kind: 'move', index: from, label: row.label }, slot)
    endDrag()
  }

  return { drag, marker, startDrag, endDrag, dragOver, drop, trackSection, dropSection }
}
