import type { StudioAdvanced } from '~/data/content'

const transforms = {
  fade: ['none', 'none'],
  rise: ['translateY(22px)', 'translateY(0)'],
  slide: ['translateX(-24px)', 'translateX(0)'],
  zoom: ['scale(.85)', 'scale(1)'],
  pop: ['scale(.9)', 'scale(1.035)', 'scale(1)'],
  lift: ['translateY(0)', 'translateY(-6px)', 'translateY(0)'],
  grow: ['scale(1)', 'scale(1.045)', 'scale(1)'],
  tilt: ['rotate(0)', 'rotate(-2deg)', 'rotate(2deg)', 'rotate(0)'],
}

const playing = new WeakMap<Element, Animation>()

export function stopStudioMotion(item: Element) {
  playing.get(item)?.cancel()
  playing.delete(item)
}

// Use the element's own window. The editor previews the same animation inside
// an iframe, without replacing the visitor's existing transforms or opacity.
export function playStudioMotion(item: Element, options: StudioAdvanced, kind: 'entrance' | 'hover') {
  const win = item.ownerDocument.defaultView
  const name = options[kind]
  stopStudioMotion(item)
  if (!name || !Object.hasOwn(transforms, name) || !win || !item.animate) return
  if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const duration = options.speed === 'quick' ? 320 : options.speed === 'slow' ? 1100 : 620
  const css = win.getComputedStyle(item)
  const base = css.transform === 'none' ? '' : css.transform + ' '
  const keyframes: Keyframe[] = transforms[name].map((transform, i) => {
    if (kind === 'hover') return { transform, composite: 'add' }
    return {
      transform: transform === 'none' ? css.transform : base + transform,
      opacity: i ? css.opacity : '0',
    }
  })
  const animation = item.animate(keyframes, {
    id: 'studio-' + name,
    duration,
    easing: kind === 'entrance' ? 'ease-out' : 'ease-in-out',
  })
  playing.set(item, animation)
  return animation
}
