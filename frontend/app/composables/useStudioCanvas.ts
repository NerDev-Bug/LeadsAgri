import type { CSSProperties } from 'vue'

type Device = 'desktop' | 'tablet' | 'mobile'

// Keep the iframe's layout viewport independent of open drawers. The iframe
// and its editing overlays share the same transform and coordinate system.
export function useStudioCanvas() {
  const device = ref<Device>('desktop')
  const viewport = ref<HTMLElement>()
  const rail = ref<HTMLElement>()
  const canvasStyle = ref<CSSProperties>()

  onMounted(() => {
    if (window.innerWidth <= 600) device.value = 'mobile'
    else if (window.innerWidth <= 960) device.value = 'tablet'
  })

  watch([viewport, rail, device], ([box, tools, mode], _, cleanup) => {
    const workspace = tools?.parentElement
    const stage = box?.parentElement
    if (!workspace || !tools || !stage || !box) return
    const fit = () => {
      const available = box.clientWidth
      if (!available) return
      const padding = parseFloat(getComputedStyle(stage).paddingLeft) * 2
      const side = getComputedStyle(workspace).flexDirection === 'row' ? tools.offsetWidth : 0
      const desktop = Math.max(1200, workspace.clientWidth - side - padding)
      const width = mode === 'desktop' ? desktop : mode === 'tablet' ? 834 : available
      const scale = Math.min(1, available / width)
      canvasStyle.value = {
        width: width + 'px',
        height: (box.clientHeight / scale) + 'px',
        transform: 'scale(' + scale + ')',
      }
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(workspace)
    observer.observe(box)
    cleanup(() => observer.disconnect())
  }, { flush: 'post' })

  return { device, viewport, rail, canvasStyle }
}
