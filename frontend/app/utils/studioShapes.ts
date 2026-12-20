import type { StudioTheme } from '~/data/content'
import type { BoxHandle } from './studioBox'

// All paths share a 100 × 100 viewBox. Only these paths can be stored by name.
export const shapePaths = {
  square: 'M0 0H100V100H0Z',
  circle: 'M50 0A50 50 0 1 1 50 100A50 50 0 1 1 50 0Z',
  rounded: 'M20 0H80Q100 0 100 20V80Q100 100 80 100H20Q0 100 0 80V20Q0 0 20 0Z',
  triangle: 'M50 0L100 100H0Z',
  diamond: 'M50 0L100 50L50 100L0 50Z',
  hexagon: 'M25 0H75L100 50L75 100H25L0 50Z',
  star: 'M50 0L64 34L100 37L72 62L81 100L50 80L19 100L28 62L0 37L36 34Z',
  heart: 'M50 100C41 90 0 59 0 31C0 1 30 -13 50 16C70 -13 100 1 100 31C100 59 59 90 50 100Z',
  leaf: 'M0 100Q-3 -3 100 0Q103 103 0 100Z',
  arch: 'M0 100V50A50 50 0 0 1 100 50V100Z',
  arrow: 'M0 30H57V0L100 50L57 100V70H0Z',
  ribbon: 'M0 0H100L84 50L100 100H0L16 50Z',
} as const
export type ShapeKind = keyof typeof shapePaths
export const shapeKinds = Object.keys(shapePaths) as ShapeKind[]

export function shapeColor(kind: ShapeKind, theme: StudioTheme) {
  return [theme.primary, theme.accent, theme.deep][shapeKinds.indexOf(kind) % 3] || theme.primary
}

// Store the center as a fraction of the section. Keep the aspect ratio when
// a small screen cannot fit the saved size, including the rotated corners.
export interface ShapeBox {
  x: number
  y: number
  width: number
  height: number
  angle: number
}
export interface StudioShape extends ShapeBox {
  id: string
  blockId: string
  kind: ShapeKind
  color: string // SVG paint, either a hex color or 'none'
  outline?: number
  outlineColor?: string
  opacity: number
  image?: string
  text?: string
  ink?: string
  linkTo?: string
  linkLabel?: string
}
type ShapeBounds = { width: number, height: number }
export type ShapeTool = 'move' | 'rotate' | BoxHandle
export const useShapeSelection = () => useState<string>('studio:shape', () => '')

export function fitShape(box: ShapeBox, bounds: ShapeBounds): ShapeBox {
  const { width: w, height: h } = bounds
  const { x, y, width, height, angle } = box
  if (!w || !h) return { x, y, width, height, angle }
  const radians = angle * Math.PI / 180
  const cos = Math.abs(Math.cos(radians)), sin = Math.abs(Math.sin(radians))
  const spanX = width * cos + height * sin, spanY = width * sin + height * cos
  const scale = Math.min(1, w / spanX, h / spanY)
  const dx = scale * spanX / (2 * w), dy = scale * spanY / (2 * h)
  return {
    x: Math.max(dx, Math.min(1 - dx, x)), y: Math.max(dy, Math.min(1 - dy, y)),
    width: width * scale, height: height * scale, angle,
  }
}

export function transformShape(box: ShapeBox, area: ShapeBounds, tool: ShapeTool, dx: number, dy: number, snap = true) {
  if (tool === 'move') {
    const x = box.x + dx / area.width, y = box.y + dy / area.height
    return fitShape({
      ...box,
      x: snap && Math.abs(x - .5) * area.width < 6 ? .5 : x,
      y: snap && Math.abs(y - .5) * area.height < 6 ? .5 : y,
    }, area)
  }
  if (tool === 'rotate') {
    const angle = Math.round((box.angle + dx + 900) % 360 - 180)
    const nearest = Math.round(angle / 15) * 15
    return fitShape({ ...box, angle: snap && Math.abs(nearest - angle) <= 3 ? nearest : angle }, area)
  }
  // Project the pointer onto the rotated axes. Move the center by half the
  // change to keep the opposite handle in place.
  const radians = box.angle * Math.PI / 180
  const cos = Math.cos(radians), sin = Math.sin(radians)
  const width = Math.max(24, box.width + tool.x * (dx * cos + dy * sin))
  const height = Math.max(24, box.height + tool.y * (dy * cos - dx * sin))
  const shiftX = tool.x * (width - box.width) / 2, shiftY = tool.y * (height - box.height) / 2
  return fitShape({
    ...box, width, height,
    x: box.x + (shiftX * cos - shiftY * sin) / area.width,
    y: box.y + (shiftX * sin + shiftY * cos) / area.height,
  }, area)
}
