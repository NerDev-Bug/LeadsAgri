import { studio, type StudioAdvanced } from '~/data/content'
import { playStudioMotion, stopStudioMotion } from '~/utils/studioMotion'
import { studioSelector } from '~/utils/studioStyles'
import { deviceStyle } from '~/utils/studioDevices'

// Attach only to rendered targets. Keep editing still until the admin asks to
// replay a sample. Preview mode and the public site use the same triggers.
export function useStudioMotion(root: Ref<HTMLElement | null>) {
  const device = useStudioDevice()
  watchPostEffect(cleanup => {
    const site = root.value
    if (!site) return
    const rules = Object.entries(studio.textStyles).flatMap(([key, style]) => {
      const options = deviceStyle(style, device.value).advanced
      const selector = studioSelector(key)
      return selector && (options?.entrance || options?.hover) ? [{ selector, options }] : []
    })
    if (!rules.length) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const attached = new Map<Element, StudioAdvanced>()
    const inView = new Set<Element>()
    const played = new WeakSet<Element>()
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const item = entry.target
        const options = attached.get(item)
        if (!options) continue
        if (!entry.isIntersecting) {
          inView.delete(item)
          continue
        }
        if (inView.has(item) || (played.has(item) && !options.repeat)) continue
        inView.add(item)
        played.add(item)
        playStudioMotion(item, options, 'entrance')
      }
    })

    function hover(event: Event) {
      const item = event.currentTarget as Element
      const options = attached.get(item)
      if (options) playStudioMotion(item, options, 'hover')
    }

    function detach(item: Element) {
      observer.unobserve(item)
      inView.delete(item)
      attached.delete(item)
      item.removeEventListener('pointerenter', hover)
      item.removeEventListener('focusin', hover)
      stopStudioMotion(item)
    }

    function sync() {
      const current = new Set<Element>()
      if (!reduced.matches && !document.documentElement.classList.contains('studio-inspect-on')) {
        for (const { selector, options } of rules) {
          const item = site?.querySelector(selector)
          if (!item || item.closest('[inert], [aria-hidden="true"]')) continue
          current.add(item)
          if (attached.has(item)) continue
          attached.set(item, options)
          if (options.entrance) observer.observe(item)
          if (options.hover) {
            item.addEventListener('pointerenter', hover)
            item.addEventListener('focusin', hover)
          }
        }
      }
      for (const item of attached.keys()) if (!current.has(item)) detach(item)
    }

    const changes = new MutationObserver(sync)
    changes.observe(site, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-hidden', 'inert'] })
    changes.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    reduced.addEventListener('change', sync)
    sync()
    cleanup(() => {
      changes.disconnect()
      reduced.removeEventListener('change', sync)
      for (const item of attached.keys()) detach(item)
      observer.disconnect()
    })
  })
}
