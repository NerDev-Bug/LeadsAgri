import type { Map as LeafletMap } from 'leaflet'
import 'leaflet/dist/leaflet.css'

type Leaflet = typeof import('leaflet')

export function useDealerMap(ready: (L: Leaflet, map: LeafletMap) => void, expanded = () => false) {
  const mapEl = ref<HTMLElement>()
  let map: LeafletMap | undefined
  let observer: ResizeObserver | undefined
  const events = new AbortController()

  function wheelZoom(enabled: boolean) {
    if (enabled) map?.scrollWheelZoom.enable()
    else map?.scrollWheelZoom.disable()
  }
  watch(expanded, wheelZoom)

  onMounted(async () => {
    const L = await import('leaflet')
    const el = mapEl.value
    if (!el || events.signal.aborted) return
    const instance = L.map(el, {
      minZoom: 4, maxZoom: 19, scrollWheelZoom: expanded(), wheelPxPerZoomLevel: 100,
    })
    map = instance
    // Keep the compact preview scrollable with the page until someone engages it.
    const { signal } = events
    el.addEventListener('pointerdown', () => wheelZoom(true), { signal, capture: true })
    el.addEventListener('mouseenter', () => wheelZoom(expanded()), { signal })
    el.addEventListener('mouseleave', () => wheelZoom(false), { signal })
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') wheelZoom(false)
    }, { signal })
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · <a href="/dealer-map-sources.txt" target="_blank" rel="noopener">PSA / PSGC</a>',
      maxZoom: 19,
    }).addTo(instance)
    observer = new ResizeObserver(() => instance.invalidateSize({ pan: false }))
    observer.observe(el)
    ready(L, instance)
  })

  onBeforeUnmount(() => {
    events.abort()
    observer?.disconnect()
    map?.remove()
  })
  return mapEl
}

export function dealerPinIcon(L: Leaflet, active = false) {
  const ring = active ? 'box-shadow:0 0 0 2px #fff, 0 0 0 4px #128046;' : ''
  return L.divIcon({
    className: 'dealer-map-pin',
    html: `<span style="display:flex;width:32px;height:32px;align-items:center;justify-content:center;border-radius:999px;background:#128046;color:#fff;box-shadow:0 4px 10px rgb(16 60 32 / 24%);${ring}">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9.5Z" stroke-linejoin="round" />
      </svg>
    </span>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  })
}
