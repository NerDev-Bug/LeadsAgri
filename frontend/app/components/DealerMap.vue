<script setup lang="ts">
import type { Marker, Point, Popup } from 'leaflet'
import { branchPin, dealerMapLink, type MappedDealer } from '~/data/dealer-locations'

const props = defineProps<{ dealers: MappedDealer[], selected: string, expanded: boolean }>()
const popupHost = shallowRef<HTMLElement>()
const branches = shallowRef<MappedDealer[]>([])
const position = ref(0)
const current = computed(() => branches.value[position.value])
let popup: Popup | undefined
let refresh: (() => void) | undefined

function step(delta: number) {
  position.value = (position.value + delta + branches.value.length) % branches.value.length
  if (current.value) popup?.setLatLng(current.value.point)
  nextTick(() => popup?.update())
}

interface Group {
  pixel: Point
  dealers: MappedDealer[]
}

function locationZoom(dealer: MappedDealer) {
  return branchPin(dealer) ? 17 : dealer.barangay ? 14 : 12
}

const mapEl = useDealerMap((L, map) => {
  const markers = L.layerGroup().addTo(map)
  const icon = dealerPinIcon(L)
  const activeIcon = dealerPinIcon(L, true)
  let activeMarker: Marker | undefined
  const host = document.createElement('div')
  popupHost.value = host
  const details = L.popup({ maxWidth: 245, minWidth: 172, autoPanPadding: [12, 12], offset: [0, -16] }).setContent(host)
  popup = details

  function showDealer(group: MappedDealer[], dealer: MappedDealer) {
    branches.value = group
    position.value = group.indexOf(dealer)
    details.setLatLng(dealer.point)
    nextTick(() => {
      if (popup === details) {
        details.openOn(map).update()
        render()
      }
    })
  }

  function render() {
    markers.clearLayers()
    // Group nearby screen positions at the current zoom. Never offset a
    // coordinate to separate branches that share the same location.
    const viewport = map.getBounds().pad(0.5)
    const visible = props.dealers.filter(item => viewport.contains(item.point))
    const selected = visible.findIndex(item => item.id === props.selected)
    if (selected > 0) visible.unshift(...visible.splice(selected, 1))
    const groups: Group[] = []
    for (const dealer of visible) {
      const pixel = map.project(dealer.point)
      const group = groups.find(item =>
        Math.abs(item.pixel.x - pixel.x) < 38 && Math.abs(item.pixel.y - pixel.y) < 38)
      if (group) group.dealers.push(dealer)
      else groups.push({ pixel, dealers: [dealer] })
    }

    for (const { dealers } of groups) {
      const first = dealers[0]!
      const bounds = L.latLngBounds(dealers.map(dealer => dealer.point))
      const separate = !bounds.getNorthEast().equals(bounds.getSouthWest()) && map.getZoom() < map.getMaxZoom()
      const exact = !separate && dealers.every(branchPin)
      const title = separate ? 'Zoom in to explore nearby dealers'
        : exact && dealers.length === 1 ? first.name
          : 'View dealers in ' + [first.barangay, first.city, first.province].filter(Boolean).join(', ')
      const marker = L.marker(first.point, { icon, title }).addTo(markers)
      if (details.isOpen() && current.value && dealers.includes(current.value)) {
        activeMarker = marker.setIcon(activeIcon)
      }
      marker.getElement()?.setAttribute('aria-label', title)
      marker.on('click', () => {
        if (separate) map.fitBounds(bounds, { padding: [40, 40], animate: false })
        else showDealer(dealers, first)
      })
    }
  }

  details.on('remove', () => {
    activeMarker?.setIcon(icon)
    activeMarker = undefined
  })
  refresh = () => {
    map.off('moveend', render)
    map.closePopup()
    map.invalidateSize({ pan: false })
    const selected = props.dealers.find(dealer => dealer.id === props.selected)
    if (selected) {
      map.setView(selected.point, locationZoom(selected), { animate: false })
      const samePoint = props.dealers.filter(item => L.latLng(item.point).equals(selected.point))
      showDealer(samePoint, selected)
    }
    else {
      map.fitBounds(L.latLngBounds(props.dealers.map(dealer => dealer.point)), {
        padding: [40, 40], maxZoom: Math.min(...props.dealers.map(locationZoom)), animate: false,
      })
    }
    render()
    map.on('moveend', render)
  }
  refresh()
}, () => props.expanded)

watch([() => props.dealers, () => props.selected, () => props.expanded], () => refresh?.(), { flush: 'post' })
onBeforeUnmount(() => { popup = undefined })
</script>

<template>
  <div ref="mapEl" class="relative z-0 h-full w-full" aria-label="Dealer map" />
  <Teleport v-if="popupHost && current" :to="popupHost">
    <div class="dealer-details">
      <small v-if="branchPin(current)">Branch location</small>
      <small v-else>{{ current.barangay ? 'Brgy. ' + current.barangay + ', ' : '' }}{{ current.city }} · Area only</small>
      <strong>{{ current.name }}</strong>
      <span>{{ current.address || [current.city, current.province].filter(Boolean).join(', ') }}</span>
      <a :href="dealerMapLink(current, branchPin(current))" target="_blank" rel="noopener noreferrer">
        {{ branchPin(current) ? 'Open in Google Maps' : 'Search address on Google Maps' }}
      </a>
      <div v-if="branches.length > 1" class="dealer-steps">
        <button type="button" aria-label="Previous dealer" @click="step(-1)">‹</button>
        <span aria-live="polite">{{ position + 1 }} of {{ branches.length }}</span>
        <button type="button" aria-label="Next dealer" @click="step(1)">›</button>
      </div>
    </div>
  </Teleport>
</template>

<style>
.dealer-details { display: grid; gap: 4px; line-height: 1.35; overflow-wrap: anywhere; color: #263b30; }
.dealer-details small { color: #226392; font-size: 11px; font-weight: 600; }
.dealer-details strong { font-size: 14px; }
.dealer-details a { font-size: 12px; text-decoration: underline; }
.dealer-steps { display: flex; align-items: center; justify-content: space-between; margin-top: 3px; }
.dealer-steps button { background: #e9f4ef; color: #145c36; padding: 0; border-radius: 50%; width: 28px; height: 28px; font-size: 18px; }
</style>
