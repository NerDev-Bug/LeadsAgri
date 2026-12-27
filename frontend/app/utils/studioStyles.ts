import type { StudioElementStyle, StudioStyleSet } from '~/data/content'
import { deviceStyle, studioDevices } from '~/utils/studioDevices'
import { fills, studioEffects } from '~/utils/studioAdvanced'

// The layer list and direct canvas selections must address the same DOM node.
export function studioElementPath(scope: Element, target: Element) {
  const parts: string[] = []
  let node: Element | null = target
  while (node && node !== scope) {
    // Keep the style attached to a card when its siblings move.
    const id = node.getAttribute('data-studio-item')
    if (id && /^[\w-]+$/.test(id)) {
      parts.unshift('[data-studio-item="' + id + '"]')
      node = node.parentElement
      continue
    }
    let index = 1
    let sibling = node.previousElementSibling
    while (sibling) {
      if (sibling.tagName === node.tagName) index++
      sibling = sibling.previousElementSibling
    }
    parts.unshift(node.tagName.toLowerCase() + ':nth-of-type(' + index + ')')
    node = node.parentElement
  }
  return parts.join(' > ')
}

// Only selectors produced by the preview's elementPath are valid. The same
// selector drives the live outline, temporary drag preview and public styles.
export function studioSelector(key: string) {
  const [type, name, path, ...rest] = key.split('::')
  if (rest.length || !name || !/^[\w-]+$/.test(name) || (type !== 'block' && type !== 'global')) return ''
  if (path && !path.split(' > ').every(part =>
    /^[a-z][\w-]*:nth-of-type\([1-9]\d*\)$/.test(part) || /^\[data-studio-item="[\w-]+"\]$/.test(part))) return ''
  return '[data-studio-' + type + '="' + name + '"]' + (path ? ' > ' + path : '')
}

const spaces = { compact: '0.35em', balanced: '1.1em', open: 'clamp(1.5em, 4vw, 3.5em)' }
const corners = { square: '0', soft: '0.9rem', round: '2rem' }
const crops = { wide: '16 / 9', square: '1 / 1', tall: '3 / 4' }
const surfaces = { none: fills.none, paper: fills.paper, tint: fills.soft, brand: fills.primary, deep: fills.deep }
const margins = { left: '0 auto', center: 'auto', right: 'auto 0' }

function studioStyleRule(key: string, style: StudioElementStyle) {
  const selector = studioSelector(key)
  if (!selector) return ''
  const declarations: string[] = []
  function set(name: string, value: string) {
    // Allow the Web Animations API to fade to the chosen opacity.
    declarations.push(name + ':' + value + (name === 'opacity' ? '' : ' !important'))
  }
  if (style.fontFamily && /^[\p{L}\p{N}\s"',.-]+$/u.test(style.fontFamily)) set('font-family', style.fontFamily)
  if (Number.isFinite(style.fontSize)) set('font-size', style.fontSize + 'px')
  if (Number.isFinite(style.fontWeight)) set('font-weight', String(style.fontWeight))
  if (Number.isFinite(style.lineHeight)) set('line-height', String(style.lineHeight))

  const hasWidth = Number.isFinite(style.width)
  const hasHeight = Number.isFinite(style.height)
  const image = / > img:nth-of-type\(\d+\)$/.test(selector)
  if (hasWidth || hasHeight || style.margins) {
    set('box-sizing', 'border-box')
    set('overflow-wrap', 'anywhere')
    if (/ > (a|span|b|strong|small|label):nth-of-type\(\d+\)$/.test(selector)) set('display', 'inline-block')
  }
  if (hasWidth) {
    set('width', Math.max(15, Math.min(100, style.width!)) + '%')
    set('max-width', '100%')
    set('min-width', '0')
    if (image) set('height', 'auto')
  }
  if (style.align && Object.hasOwn(margins, style.align)) {
    set('text-align', style.align)
    set('margin-inline', margins[style.align])
  }
  else if (hasWidth) set('margin-inline', 'auto')
  if (style.margins) {
    let reserved = 0
    for (const side of ['top', 'right', 'bottom', 'left'] as const) {
      const value = style.margins[side]
      if (typeof value !== 'number' || !Number.isFinite(value)) continue
      if (side === 'left' || side === 'right') {
        const amount = Math.min(40, Math.max(0, value))
        reserved += amount
        set('margin-' + side, amount + '%')
      }
      else set('margin-' + side, Math.min(24, Math.max(0, value)) + 'rem')
    }
    // Reserve horizontal space even on full-width images and grid children.
    if (reserved) {
      set('max-width', (100 - reserved) + '%')
      set('min-width', '0')
    }
  }
  if (style.crop && Object.hasOwn(crops, style.crop) && image) {
    set('aspect-ratio', crops[style.crop])
    set('object-fit', 'cover')
    set('height', 'auto')
    set('max-height', 'none')
  }
  if (hasHeight) {
    const height = Math.max(1, Math.min(250, style.height!)) + 'rem'
    set('height', height)
    set('max-height', 'none')
    // Text must still fit when the visitor narrows the page or enlarges type.
    if (key !== 'block::home-hero::') set('min-height', image ? '0' : 'min-content')
    if (image) {
      set('object-fit', key.startsWith('global::') ? 'contain' : 'cover')
      if (!style.margins && !hasWidth) set('max-width', '100%')
    }
    if (key === 'block::home-hero::') set('aspect-ratio', 'auto')
  }
  let children = ''
  const whole = key.endsWith('::')
  if (key === 'block::home-hero::' && (hasWidth || hasHeight || style.margins)) {
    // Stack the slides in one grid cell so the banner can grow to fit the
    // longest caption. Absolute slides have no intrinsic height.
    set('display', 'grid')
    set('grid-template-columns', 'minmax(0, 1fr)')
    set('align-items', 'stretch')
    set('min-height', 'min-content')
    children += `
      ${selector} .hero-slide { grid-area:1/1; position:relative !important; background-size:cover !important; display:flex }
      ${selector} .copy { position:relative !important; display:flex; align-items:center }
      ${selector} .bannerhit { position:absolute; inset:0 }
      ${selector} .copy > div { position:relative !important; top:auto !important; translate:none !important }
      :where(${selector} + .search) { margin-top:0 !important }
    `
  }
  if (style.spacing && Object.hasOwn(spaces, style.spacing)) {
    set('padding-block', spaces[style.spacing])
    if (whole) children += selector + ':where(.studio-block-host) > :where(section,.pagehead){padding-block:0 !important}'
  }
  if (style.corners && Object.hasOwn(corners, style.corners)) {
    set('border-radius', corners[style.corners])
    if (whole && key.startsWith('block::')) set('overflow', 'clip')
  }
  if (style.surface && Object.hasOwn(surfaces, style.surface)) {
    const solid = style.surface !== 'none'
    const dark = style.surface === 'brand' || style.surface === 'deep'
    const color = dark ? 'white' : 'var(--leads-body)'
    set('background-color', surfaces[style.surface])
    if (solid) set('color', color)
    if (whole) {
      // A page heading or message band can paint its own background above
      // the section. Clear it so the chosen background shows through.
      set('background-image', 'none')
      children += selector + ' > :where(.pagehead,.studio-cta-block){background:transparent !important}'
      if (key === 'global::footer::') children += selector + ' > div{background:none !important;color:inherit !important}'
      if (solid) {
        children += selector + ' :where(h1,h2,h3,p,small):where(:not(.card *, .btn *, .hero-slide *)){color:' + color + ' !important}'
        if (key === 'global::footer::') children += selector + ' a{color:' + color + ' !important}'
      }
    }
  }
  if (style.advanced) {
    studioEffects(style.advanced, selector, image, hasHeight, set)
    if (style.advanced.shape && !image) {
      children += selector + '[data-studio-fit]{font-size:var(--studio-fit-size) !important}'
    }
    if (style.advanced.entrance || style.advanced.opacity != null) {
      children += selector + ':where(.animate-rise){animation:none !important}'
    }
  }
  if (typeof style.color === 'string' && /^#[\da-f]{6}$/i.test(style.color)) set('color', style.color)
  return (declarations.length ? selector + '{' + declarations.join(';') + '}' : '') + children
}

export function studioStyleSheet(styles: Record<string, StudioStyleSet>) {
  const rules = Object.entries(styles).map(([key, style]) => {
    if (!style.devices) return studioStyleRule(key, style)
    // Separate media ranges allow an override to remove inherited rules too.
    return studioDevices.map(({ key: device, query }) => {
      const rule = studioStyleRule(key, deviceStyle(style, device))
      return rule ? '@media ' + query + '{' + rule + '}' : ''
    }).join('\n')
  }).join('\n')
  // Important declarations in the first layer take precedence over Tailwind
  // utility overrides, including the fixed widths used by crop thumbnails.
  return rules ? '@layer theme {' + rules + '}' : ''
}
