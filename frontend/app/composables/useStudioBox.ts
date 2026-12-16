import type { StudioElementStyle } from '~/data/content'
import { arrowDirection, canvasScale, captureStudioPointer } from '~/utils/studioPointer'
import { dragBox, readBox, resizeBox, type BoxHandle } from '~/utils/studioBox'
import { studioStyleSheet } from '~/utils/studioStyles'

export function useStudioBox(
  props: { frame: HTMLIFrameElement, settings: StudioElementStyle, targetKey: string },
  target: () => HTMLElement | null | undefined,
  measure: () => void,
  change: (patch: StudioElementStyle) => void,
) {
  const active = ref('')
  let cancel: (() => void) | undefined

  // Keep the draft untouched until release. A diagonal drag is a single undo
  // step, even when it changes two dimensions at once.
  function start(event: PointerEvent, handle: BoxHandle) {
    if (cancel || event.button !== 0 || !event.isPrimary) return
    const element = target()
    const initial = element && readBox(element, props.settings)
    if (!initial || !element) return
    const control = event.currentTarget as HTMLButtonElement
    control.focus({ preventScroll: true })
    const scale = canvasScale(props.frame)
    const doc = element.ownerDocument
    const sheet = doc.createElement('style')
    doc.body.appendChild(sheet)
    active.value = handle.name
    let patch: StudioElementStyle | undefined

    function drag(e: PointerEvent) {
      const x = (e.clientX - event.clientX) / scale
      const y = (e.clientY - event.clientY) / scale
      // Ignore small movements on the other axis during a corner drag.
      const delta = dragBox(initial!, handle, Math.abs(x) >= 2 ? x : 0, Math.abs(y) >= 2 ? y : 0)
      patch = Object.keys(delta).length ? delta : undefined
      sheet.textContent = patch ? studioStyleSheet({ [props.targetKey]: { ...props.settings, ...patch } }) : ''
      measure()
    }
    cancel = captureStudioPointer(event, drag, commit => {
      cancel = undefined
      active.value = ''
      sheet.remove()
      if (commit && patch) change(patch)
      measure()
    })
  }

  function keyStep(event: KeyboardEvent, handle: BoxHandle) {
    const element = target()
    if (!element || active.value) return
    const { x, y } = arrowDirection(event.key)
    if (!(x * handle.x || y * handle.y)) return
    event.preventDefault()
    const box = readBox(element, props.settings)
    const step = event.shiftKey ? 16 : 4
    if (box) change(dragBox(box, handle, x * step, y * step))
  }

  function step(direction: number) {
    const element = target()
    if (!element || active.value) return
    const box = readBox(element, props.settings)
    if (box) change(resizeBox(box, 0, direction * box.rem))
  }

  onBeforeUnmount(() => cancel?.())
  return { active, start, keyStep, step }
}
