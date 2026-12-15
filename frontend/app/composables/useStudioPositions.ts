import { studio } from '~/data/content'
import { clearPosition, placeItem, positionArea } from '~/utils/studioPosition'
import { studioSelector } from '~/utils/studioStyles'

// The preview and the public page use the same placement code. Only observe
// the page while a saved position exists.
export function useStudioPositions(root: Ref<HTMLElement | null>) {
  watchPostEffect((cleanup) => {
    const site = root.value
    if (!site) return
    const positions = Object.entries(studio.textStyles).flatMap(([key, style]) => {
      const selector = studioSelector(key)
      return selector && !key.endsWith('::') && style.offset ? [{ selector, offset: style.offset }] : []
    })
    if (!positions.length) return

    const observed = new Set<HTMLElement>()
    const sizes = new ResizeObserver(render)
    const changes = new MutationObserver(render)
    function render() {
      const current = new Set<HTMLElement>()
      for (const { selector, offset } of positions) {
        const item = site?.querySelector<HTMLElement>(selector)
        if (!item) continue
        const section = positionArea(item)
        if (!section) continue
        current.add(section)
        current.add(item)
        if (!item.dataset.studioMoving) placeItem(item, offset)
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
    changes.observe(site, { childList: true, subtree: true })
    window.addEventListener('resize', render)
    cleanup(() => {
      changes.disconnect()
      sizes.disconnect()
      window.removeEventListener('resize', render)
      for (const item of observed) {
        if (item.dataset.studioPlaced && !item.dataset.studioMoving) clearPosition(item)
      }
    })
  })
}
