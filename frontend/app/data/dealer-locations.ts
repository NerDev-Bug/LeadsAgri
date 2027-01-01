import type { Dealer } from './content'
import areas from './dealer-areas.json'

// City points and attribution are documented in public/dealer-map-sources.txt.
const areaPoints: Record<string, number[]> = areas
export type Coordinates = [number, number]
export interface MappedDealer extends Dealer {
  id: string
  point: Coordinates
  barangay: string | undefined
}

function placeKey(value: string) {
  return (value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim()
}

export function dealerArea(dealer: Dealer): { point: Coordinates, barangay?: string } | undefined {
  const province = placeKey(dealer.province)
  const city = placeKey(dealer.city).replace(/^city of | city$/g, '')
  const key = ['ncr', 'national capital region'].includes(province) ? 'metro manila' : province
  const locality = key + '|' + city
  const point = areaPoints[locality]
  if (!point) return
  // Match a complete, explicitly labelled address component within this municipality.
  const barangay = dealer.address?.match(/(?:^|,)\s*(?:brgy|bgy|barangay)\.?\s+([^,]+)/i)?.[1]?.trim()
  if (barangay) {
    const local = areaPoints[locality + '|' + placeKey(barangay)]
    if (local) return { point: [local[0]!, local[1]!], barangay }
  }
  return { point: [point[0]!, point[1]!] }
}

// Keep this coarse extent in sync with the dealer publish rules. It rejects
// reversed axes and empty/zero coordinates without inferring a branch address.
export function branchPin(dealer: Pick<Dealer, 'lat' | 'lng'>): Coordinates | undefined {
  const lat = Number(dealer.lat)
  const lng = Number(dealer.lng)
  if (lat >= 4 && lat <= 22 && lng >= 114 && lng <= 127) return [lat, lng]
}

export function parseBranchPin(value: string) {
  const pair = value.trim().match(/^(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)$/)
  if (pair) return branchPin({ lat: Number(pair[1]), lng: Number(pair[2]) })
}

export function dealerMapLink(dealer: Dealer, pin?: Coordinates) {
  const query = pin ? pin.join(',') : [dealer.name, dealer.address, dealer.city, dealer.province, 'Philippines'].filter(Boolean).join(', ')
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query)
}
