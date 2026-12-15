import type { StudioElementStyle, StudioSide } from '~/data/content'
import { dragBox, readBox, resizeBox, spaceBox, type BoxHandle } from '~/utils/studioBox'
import { studioStyleSheet } from '~/utils/studioStyles'

export function useStudioBox(
  props: { settings: StudioElementStyle, targetKey: string, margins: boolean },
  target: () => HTMLElement | null | undefined,
  measure: () => void,
  change: (patch: StudioElementStyle) => void,
) {
  const active = ref('')
  let cancel: (() => void) | undefined

  // Keep the draft untouched until release. A diagonal drag is a single undo
  // step, even when it changes two dimensions or two margins at once.
  function start(event: PointerEvent, handle: BoxHandle) {
    if (cancel || event.button !== 0 || !event.isPrimary) return
    const element = target()
    const initial = element && readBox(element, props.settings)
    if (!initial || !element) return
    const control = event.currentTarget as HTMLButtonElement
    control.focus({ preventScroll: true })
    control.setPointerCapture(event.pointerId)
    const doc = element.ownerDocument
    const sheet = doc.createElement('style')
    doc.body.appendChild(sheet)
    active.value = handle.name
    let patch: StudioElementStyle | undefined

    function drag(e: PointerEvent) {
      if (e.pointerId !== event.pointerId) return
      const x = e.clientX - event.clientX
      const y = e.clientY - event.clientY
      // Ignore small movements on the other axis during a corner drag.
      const delta = dragBox(initial!, handle, props.margins, Math.abs(x) >= 2 ? x : 0, Math.abs(y) >= 2 ? y : 0)
      patch = Object.keys(delta).length ? delta : undefined
      sheet.textContent = patch ? studioStyleSheet({ [props.targetKey]: { ...props.settings, ...patch } }) : ''
      measure()
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      e.preventDefault()
      end()
    }
    function end(e?: PointerEvent) {
      if (e && e.pointerId !== event.pointerId) return
      control.removeEventListener('pointermove', drag)
      control.removeEventListener('pointerup', end)
      control.removeEventListener('pointercancel', end)
      control.removeEventListener('lostpointercapture', end)
      window.removeEventListener('keydown', escape, true)
      if (control.hasPointerCapture(event.pointerId)) control.releasePointerCapture(event.pointerId)
      cancel = undefined
      active.value = ''
      sheet.remove()
      if (e?.type === 'pointerup' && patch) change(patch)
      measure()
    }
    cancel = end
    control.addEventListener('pointermove', drag)
    control.addEventListener('pointerup', end)
    control.addEventListener('pointercancel', end)
    control.addEventListener('lostpointercapture', end)
    window.addEventListener('keydown', escape, true)
  }

  function keyStep(event: KeyboardEvent, handle: BoxHandle) {
    const element = target()
    if (!element || active.value) return
    const x = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
    const y = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0
    if (!(x * handle.x || y * handle.y)) return
    event.preventDefault()
    const box = readBox(element, props.settings)
    const step = event.shiftKey ? 16 : 4
    if (box) change(dragBox(box, handle, props.margins, x * step, y * step))
  }

  function step(side: StudioSide | 'all' | 'height', direction: number) {
    const element = target()
    if (!element || active.value) return
    const box = readBox(element, props.settings)
    if (!box) return
    if (side === 'height') return change(resizeBox(box, 0, direction * box.rem))
    const delta = direction * box.rem / 2
    change(spaceBox(box, side === 'all'
      ? { top: delta, right: delta, bottom: delta, left: delta }
      : { [side]: delta }))
  }

  watch(() => props.margins, () => cancel?.())
  onBeforeUnmount(() => cancel?.())
  return { active, start, keyStep, step }
}
