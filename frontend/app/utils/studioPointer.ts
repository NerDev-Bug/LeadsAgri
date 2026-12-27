// Share the pointer lifecycle across movement, resizing and rotation. Only
// pointerup commits a change. Escape, lost capture and unmount cancel it.
export function captureStudioPointer(
  start: PointerEvent,
  move: (event: PointerEvent) => void,
  finish: (commit: boolean) => void,
  frame?: Window | null,
) {
  const target = start.currentTarget as HTMLElement
  const id = start.pointerId
  const listeners = new AbortController()
  const { signal } = listeners
  function end(event?: PointerEvent) {
    if (signal.aborted || (event && event.pointerId !== id)) return
    listeners.abort()
    if (target.hasPointerCapture(id)) target.releasePointerCapture(id)
    finish(event?.type === 'pointerup')
  }
  function escape(event: KeyboardEvent) {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopImmediatePropagation()
    end()
  }
  target.setPointerCapture(id)
  target.addEventListener('pointermove', event => {
    if (event.pointerId === id) move(event)
  }, { signal })
  target.addEventListener('pointerup', end, { signal })
  target.addEventListener('pointercancel', end, { signal })
  target.addEventListener('lostpointercapture', end, { signal })
  window.addEventListener('keydown', escape, { capture: true, signal })
  frame?.addEventListener('keydown', escape, { capture: true, signal })
  return () => end()
}

// Events from controls outside the iframe are measured in screen pixels.
export function canvasScale(frame: HTMLIFrameElement) {
  return frame.getBoundingClientRect().width / frame.clientWidth || 1
}

export function arrowDirection(key: string) {
  return {
    x: key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0,
    y: key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0,
  }
}
