import type { StudioOffset } from '~/data/content'

// Offsets are fractions of the section. Keep the original space in the layout
// so moving an item does not shift the other items or change keyboard order.
export function positionArea(element: HTMLElement) {
  return element.parentElement?.closest<HTMLElement>('[data-studio-block], [data-studio-global]')
}

export function clearPosition(element: HTMLElement) {
  delete element.dataset.studioPlaced
  element.style.removeProperty('--studio-x')
  element.style.removeProperty('--studio-y')
}

export function currentShift(element: HTMLElement) {
  return {
    x: parseFloat(element.style.getPropertyValue('--studio-x')) || 0,
    y: parseFloat(element.style.getPropertyValue('--studio-y')) || 0,
  }
}

export function placeItem(element: HTMLElement, offset: StudioOffset) {
  const area = positionArea(element)?.getBoundingClientRect()
  if (!area?.width || !area.height || !Number.isFinite(offset.x) || !Number.isFinite(offset.y)) return

  if (!element.dataset.studioPlaced) {
    element.dataset.studioPlaced = getComputedStyle(element).display === 'inline' ? 'inline' : 'box'
  }
  const rect = element.getBoundingClientRect()
  const shift = currentShift(element)
  // Subtract the current translation to recover the unmodified position.
  // Recalculate the limits for each viewport and after images or fonts load.
  function limit(value: number, min: number, max: number) {
    return min > max ? 0 : Math.max(min, Math.min(max, value))
  }
  const x = limit(offset.x * area.width, area.left - rect.left + shift.x, area.right - rect.right + shift.x)
  const y = limit(offset.y * area.height, area.top - rect.top + shift.y, area.bottom - rect.bottom + shift.y)
  element.style.setProperty('--studio-x', x + 'px')
  element.style.setProperty('--studio-y', y + 'px')
  return { x: x / area.width, y: y / area.height }
}
