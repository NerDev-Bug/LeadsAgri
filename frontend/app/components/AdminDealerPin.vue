<script setup lang="ts">
import type { Marker } from 'leaflet'
import type { Dealer } from '~/data/content'
import { dealerArea, dealerMapLink, parseBranchPin } from '~/data/dealer-locations'

const props = defineProps<{ dealer: Dealer }>()
const activity = useAdminActivity()
const coordinates = defineModel<string>({ required: true })
const point = computed(() => parseBranchPin(coordinates.value))
const area = computed(() => dealerArea(props.dealer))
let update: (() => void) | undefined

function setPin(lat: number, lng: number) {
  coordinates.value = lat.toFixed(6) + ', ' + lng.toFixed(6)
  activity.record('pin')
}

const mapEl = useDealerMap((L, map) => {
  let marker: Marker | undefined
  map.on('click', ({ latlng }) => setPin(latlng.lat, latlng.lng))
  update = () => {
    const pin = point.value
    if (pin) {
      if (!marker) {
        marker = L.marker(pin, { draggable: true, icon: dealerPinIcon(L), title: 'Drag to adjust the branch location' })
        marker.on('dragend', () => {
          const location = marker!.getLatLng()
          setPin(location.lat, location.lng)
        })
        marker.addTo(map)
      }
      marker.setLatLng(pin)
      map.setView(pin, Math.max(map.getZoom() || 0, 16), { animate: false })
    }
    else {
      marker?.remove()
      marker = undefined
      if (area.value) map.setView(area.value.point, area.value.barangay ? 14 : 12, { animate: false })
      else map.fitBounds([[4, 116], [21, 127]], { animate: false })
    }
  }
  update()
})

watch([point, area], () => update?.())
</script>

<template>
  <div class="pin-editor">
    <div class="pin-header">
      <label for="dealer-coordinates" class="admin-label">Branch pin (optional)</label>
      <a v-if="dealer.address || dealer.name" :href="dealerMapLink(dealer)" target="_blank" rel="noopener noreferrer">Find address on Google Maps ↗</a>
    </div>
    <div class="pin-entry">
      <input id="dealer-coordinates" v-model="coordinates" class="admin-input" type="text"
        placeholder="Latitude, longitude" aria-describedby="pin-help" :aria-invalid="!!coordinates.trim() && !point">
      <button v-if="coordinates" type="button" class="admin-btn admin-btn-soft" @click="coordinates = ''">Clear pin</button>
    </div>
    <p id="pin-help" class="admin-help">
      Paste coordinates or zoom in and tap the branch on the map. Drag the pin to adjust.
    </p>
    <div ref="mapEl" class="pin-map" aria-label="Choose the branch location" />
    <p v-if="coordinates.trim() && !point" class="admin-error" role="alert">
      Enter Philippine coordinates in latitude, longitude order or clear the pin.
    </p>
    <p v-else class="admin-help" role="status">
      <template v-if="point">Check the pin before publishing.</template>
      <template v-else-if="area">Only the {{ area.barangay ? 'barangay' : 'city or municipality' }} will appear on the map.</template>
      <template v-else>No matching area. This dealer will appear in the list only.</template>
    </p>
  </div>
</template>

<style scoped>
.pin-editor { display: grid; gap: 7px; min-width: 0; }
.pin-header, .pin-entry { display: flex; align-items: center; gap: 8px; }
.pin-header { flex-wrap: wrap; justify-content: space-between; }
.pin-header a { font-size: 12px; color: #12623e; text-decoration: underline; }
.pin-map { height: 240px; border-radius: 12px; border: 1px solid var(--ag-line); z-index: 0; }
.pin-entry input { min-width: 0; flex: 1; }
</style>
