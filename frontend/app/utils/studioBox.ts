import type { StudioElementStyle } from '~/data/content'

export const boxHandles = [
  { name: 'top left', x: -1, y: -1, cursor: 'nwse' },
  { name: 'top', x: 0, y: -1, cursor: 'ns' },
  { name: 'top right', x: 1, y: -1, cursor: 'nesw' },
  { name: 'right', x: 1, y: 0, cursor: 'ew' },
  { name: 'bottom right', x: 1, y: 1, cursor: 'nwse' },
  { name: 'bottom', x: 0, y: 1, cursor: 'ns' },
  { name: 'bottom left', x: -1, y: 1, cursor: 'nesw' },
  { name: 'left', x: -1, y: 0, cursor: 'ew' },
] as const
export type BoxHandle = typeof boxHandles[number]

function readMargins(el: HTMLElement) {
  const css = getComputedStyle(el)
  return {
    top: parseFloat(css.marginTop) || 0,
    right: parseFloat(css.marginRight) || 0,
    bottom: parseFloat(css.marginBottom) || 0,
    left: parseFloat(css.marginLeft) || 0,
  }
}

export function readBox(el: HTMLElement, settings: StudioElementStyle) {
  // Homepage sections can have a display:contents wrapper. Its clientWidth
  // is zero, so measure the nearest parent that actually participates in layout.
  let parent = el.parentElement
  while (parent && getComputedStyle(parent).display === 'contents') parent = parent.parentElement
  if (!parent) return
  const css = getComputedStyle(parent)
  const available = parent.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight)
  const { width, height } = el.getBoundingClientRect()
  const margins = readMargins(el)
  const grid = css.display.includes('grid')
  const track = grid ? width + margins.left + margins.right : available
  const container = Math.max(1, grid && settings.width ? width * 100 / settings.width : track)
  return {
    width, height, container, settings,
    rem: parseFloat(getComputedStyle(el.ownerDocument.documentElement).fontSize) || 16,
  }
}

type Box = NonNullable<ReturnType<typeof readBox>>
function round(n: number) { return Math.round(n * 1000) / 1000 }

export function resizeBox(box: Box, dx: number, dy: number): StudioElementStyle {
  const patch: StudioElementStyle = {}
  if (dx) {
    const { align, margins } = box.settings
    const centered = (!align || align === 'center') && margins?.left == null && margins?.right == null
    const width = box.width + dx * (centered ? 2 : 1)
    patch.width = round(Math.max(15, Math.min(100, width * 100 / box.container)))
  }
  if (dy) patch.height = round(Math.max(1, Math.min(250, (box.height + dy) / box.rem)))
  return patch
}

export function dragBox(box: Box, handle: BoxHandle, x: number, y: number) {
  return resizeBox(box, x * handle.x, y * handle.y)
}
