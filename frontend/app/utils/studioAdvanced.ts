import type { StudioAdvanced } from '~/data/content'
import { checkStudioCode } from '~/utils/studioCode'

export const frames = {
  soft: 'inset(0 round 14%)',
  pill: 'inset(0 round 999px)',
  leaf: 'inset(0 round 24% 4% 24% 4%)',
  hexagon: 'polygon(12% 0, 88% 0, 100% 50%, 88% 100%, 12% 100%, 0 50%)',
  ticket: 'polygon(0 0, 100% 0, 100% 32%, 92% 50%, 100% 68%, 100% 100%, 0 100%, 0 68%, 8% 50%, 0 32%)',
  circle: 'circle(closest-side)',
  arch: 'inset(0 round 50% 50% 4% 4%)',
  diamond: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)',
} as const

export const fills = {
  none: 'transparent',
  primary: 'var(--leads-primary)',
  soft: 'var(--leads-soft)',
  deep: 'var(--leads-deep)',
  paper: 'var(--leads-page-bg)',
}
const shadows = {
  soft: '0 3px 5px #00392330',
  lift: '0 10px 9px #0039234d',
  glow: '0 0 8px var(--leads-accent)',
}

export function validFrame(shape: StudioAdvanced['shape'], image: boolean) {
  return !!shape && Object.hasOwn(frames, shape)
    && (image || !['circle', 'arch', 'diamond'].includes(shape))
}

export function focalPosition(index = 4) {
  const point = Number.isInteger(index) && index >= 0 && index < 9 ? index : 4
  return (point % 3) * 50 + '% ' + Math.floor(point / 3) * 50 + '%'
}

export function studioEffects(options: StudioAdvanced, selector: string, image: boolean, hasHeight: boolean, set: (name: string, value: string) => void) {
  const { shadow, shape, fit, focalPoint, fill, opacity } = options
  const filters: string[] = []
  for (const [field, fn] of [['brightness', 'brightness'], ['contrast', 'contrast'], ['saturation', 'saturate']] as const) {
    const value = options[field]
    if (typeof value === 'number' && Number.isFinite(value)) {
      filters.push(fn + '(' + Math.min(200, Math.max(0, value)) + '%)')
    }
  }
  if (typeof options.blur === 'number' && Number.isFinite(options.blur)) {
    filters.push('blur(' + Math.max(0, Math.min(options.blur, 12)) + 'px)')
  }
  if (shadow && Object.hasOwn(shadows, shadow)) filters.push('drop-shadow(' + shadows[shadow] + ')')
  if (filters.length) set('filter', filters.join(' '))
  if (typeof opacity === 'number' && Number.isFinite(opacity)) set('opacity', String(Math.min(100, Math.max(0, opacity)) / 100))

  if (shape && validFrame(shape, image)) {
    const tone = fill && Object.hasOwn(fills, fill) ? fill : 'primary'
    if (image) {
      set('clip-path', frames[shape])
      set('aspect-ratio', shape === 'pill' ? '3 / 2' : '1 / 1')
      if (!hasHeight) set('height', 'auto')
      set('max-height', 'none')
      if (fit === 'contain') set('background-color', fills[tone])
      set('object-fit', fit === 'contain' ? 'contain' : 'cover')
      set('object-position', focalPosition(focalPoint))
    }
    else if (/ > (h[1-6]|p|a|button|label|strong|small|span|b|blockquote):nth-of-type\(\d+\)$/.test(selector)) {
      // Use a padded frame for live text so it remains selectable and wraps.
      set('clip-path', frames[shape])
      set('box-sizing', 'border-box')
      set('padding', '.55em max(1em, 14%)')
      set('text-align', 'center')
      set('text-wrap', 'balance')
      set('white-space', 'normal')
      set('overflow-wrap', 'anywhere')
      set('background', fills[tone])
      if (tone !== 'none') set('color', tone === 'primary' || tone === 'deep' ? '#fff' : 'var(--leads-deep)')
      if (/ > (a|label|strong|small|span|b):nth-of-type/.test(selector)) set('display', 'inline-block')
    }
  }
  if (options.code) {
    const { values, error } = checkStudioCode(options.code)
    if (!error) for (const [name, value] of Object.entries(values)) set(name, value)
  }
}
