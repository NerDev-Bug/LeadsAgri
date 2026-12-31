<script setup lang="ts">
import type { Map as LeafletMap, LayerGroup, Marker } from 'leaflet'
import type { WhereToBuyDealer } from '~/data/where-to-buy-page'

const props = defineProps<{
  dealers: WhereToBuyDealer[]
  selected: string
  expanded: boolean
}>()

const emit = defineEmits<{
  select: [name: string]
}>()

const mapEl = ref<HTMLElement | null>(null)
let leaflet: typeof import('leaflet') | null = null
let map: LeafletMap | null = null
let markers: LayerGroup | null = null
const markerByName = new Map<string, Marker>()

function pinIcon(active: boolean) {
  const ring = active ? 'box-shadow:0 0 0 2px #fff, 0 0 0 4px #128046;' : ''
  return leaflet!.divIcon({
    className: 'dealer-map-pin',
    html: `<span style="display:flex;width:32px;height:32px;align-items:center;justify-content:center;border-radius:999px;background:#128046;color:#fff;box-shadow:0 4px 10px rgb(16 60 32 / 24%);${ring}">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9.5Z" stroke-linejoin="round" />
      </svg>
    </span>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -28],
  })
}

function fitToDealers() {
  if (!map || !leaflet) return
  const points = props.dealers
    .filter(dealer => Number.isFinite(dealer.lat) && Number.isFinite(dealer.lng))
    .map(dealer => [dealer.lat, dealer.lng] as [number, number])

  if (!points.length) {
    map.setView([14.3595, 121.0473], 12)
    return
  }

  const onlyPoint = points[0]
  if (points.length === 1 && onlyPoint) {
    map.setView(onlyPoint, 14)
    return
  }

  map.fitBounds(leaflet.latLngBounds(points), { padding: [36, 36], maxZoom: 14 })
}

function renderMarkers() {
  if (!map || !markers || !leaflet) return
  markers.clearLayers()
  markerByName.clear()

  for (const dealer of props.dealers) {
    if (!Number.isFinite(dealer.lat) || !Number.isFinite(dealer.lng)) continue
    const marker = leaflet.marker([dealer.lat, dealer.lng], {
      icon: pinIcon(props.selected === dealer.name),
      title: dealer.name,
      keyboard: true,
    })
    const popup = document.createElement('div')
    const name = document.createElement('strong')
    name.textContent = dealer.name
    popup.append(name, document.createElement('br'), dealer.address)
    marker.bindPopup(popup)
    marker.on('click', () => emit('select', dealer.name))
    marker.addTo(markers)
    markerByName.set(dealer.name, marker)
  }
}

function focusSelected() {
  if (!map) return
  const dealer = props.dealers.find(item => item.name === props.selected)
  if (!dealer) return
  map.setView([dealer.lat, dealer.lng], Math.max(map.getZoom(), 15), { animate: true })
  markerByName.get(dealer.name)?.openPopup()
}

async function setupMap() {
  if (!mapEl.value || map) return
  leaflet = await import('leaflet')
  await import('leaflet/dist/leaflet.css')

  map = leaflet.map(mapEl.value, {
    scrollWheelZoom: true,
    zoomControl: true,
  })
  leaflet.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map)
  markers = leaflet.layerGroup().addTo(map)
  renderMarkers()
  if (props.selected) focusSelected()
  else fitToDealers()
  await nextTick()
  map.invalidateSize()
}

onMounted(() => {
  void setupMap()
})

onUnmounted(() => {
  map?.remove()
  map = null
  markers = null
  markerByName.clear()
})

watch(() => props.dealers.map(dealer => `${dealer.name}|${dealer.lat}|${dealer.lng}`).join(';'), () => {
  renderMarkers()
  if (props.selected) focusSelected()
  else fitToDealers()
})

watch(() => props.selected, (name) => {
  renderMarkers()
  if (name) focusSelected()
})

watch(() => props.expanded, async () => {
  await nextTick()
  map?.invalidateSize()
})
</script>

<template>
  <div ref="mapEl" class="h-full w-full" />
</template>

<style>
.dealer-map-pin {
  background: transparent;
  border: 0;
}

.leaflet-container {
  height: 100%;
  width: 100%;
  font: inherit;
  z-index: 0;
}

.leaflet-container img {
  max-width: none !important;
}
</style>
