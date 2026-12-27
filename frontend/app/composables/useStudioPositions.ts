import { studio } from '~/data/content'
import { clearPosition, placeItem, positionArea } from '~/utils/studioPosition'
import { studioSelector } from '~/utils/studioStyles'
import { deviceStyle } from '~/utils/studioDevices'
import { validFrame } from '~/utils/studioAdvanced'

// Check the longest word against the space inside a text frame. Measure at
// the original size on each resize so wider layouts regain their typography.
function fitFrameText(item: HTMLElement, measure: CanvasRenderingContext2D) {
  item.style.removeProperty('--studio-fit-size')
  delete item.dataset.studioFit
  if (!item.clientWidth || !item.textContent) return
  const css = getComputedStyle(item)
  const available = item.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight)
  const size = parseFloat(css.fontSize)
  if (available <= 0 || size <= 12) return

  measure.font = [css.fontStyle, css.fontWeight, css.fontSize, css.fontFamily].join(' ')
  const spacing = parseFloat(css.letterSpacing) || 0
  const words = item.innerText.split(/\s+/)
  let longest = 0
  for (const word of words) {
    const width = measure.measureText(word).width + spacing * word.length
    longest = Math.max(longest, width)
  }
  if (longest <= available) return
  item.style.setProperty('--studio-fit-size', Math.max(12, Math.floor(size * (available - 1) / longest)) + 'px')
  item.dataset.studioFit = 'true'
}

// Share one set of layout observers for moved items and fitted text.
export function useStudioPositions(root: Ref<HTMLElement | null>) {
  const device = useStudioDevice()
  let measure: CanvasRenderingContext2D | null = null
  watchPostEffect((cleanup) => {
    const site = root.value
    if (!site) return
    const positions = Object.entries(studio.textStyles).flatMap(([key, settings]) => {
      const style = deviceStyle(settings, device.value)
      const selector = studioSelector(key)
      const fit = validFrame(style.advanced?.shape, false) && !/ > img:nth-of-type\(\d+\)$/.test(selector)
      return selector && !key.endsWith('::') && (fit || style.offset)
        ? [{ selector, offset: style.offset, fit }] : []
    })
    if (!positions.length) return

    const observed = new Set<HTMLElement>()
    const sizes = new ResizeObserver(render)
    const changes = new MutationObserver(render)
    function render() {
      const current = new Set<HTMLElement>()
      for (const { selector, offset, fit } of positions) {
        const item = site?.querySelector<HTMLElement>(selector)
        if (!item) continue
        const section = positionArea(item)
        if (!section) continue
        current.add(section)
        current.add(item)
        if (fit) {
          measure ??= document.createElement('canvas').getContext('2d')
          if (measure) fitFrameText(item, measure)
        }
        if (offset && !item.dataset.studioMoving) placeItem(item, offset)
      }
      // The layout survives navigation. Release nodes from the previous page.
      for (const node of observed) {
        if (current.has(node)) continue
        sizes.unobserve(node)
        observed.delete(node)
      }
      for (const node of current) {
        if (observed.has(node)) continue
        sizes.observe(node)
        observed.add(node)
      }
    }
    render()
    changes.observe(site, { childList: true, characterData: true, subtree: true })
    window.addEventListener('resize', render)
    cleanup(() => {
      changes.disconnect()
      sizes.disconnect()
      window.removeEventListener('resize', render)
      for (const item of observed) {
        if (item.dataset.studioFit) {
          delete item.dataset.studioFit
          item.style.removeProperty('--studio-fit-size')
        }
        if (item.dataset.studioPlaced && !item.dataset.studioMoving) clearPosition(item)
      }
    })
  })
}
