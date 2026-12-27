/**
 * Where to Buy page opened from Where to Buy in the header
 * and Find a Dealer on the homepage.
 *
 * Replace a photo or video by changing its path below.
 * Photos live in frontend/public/leads/ and can be swapped by editing the path.
 * Leave `image` or `video` as '' to keep the frame at its full size and show "No video/Photo for now".
 */

export const whereToBuyPagePath = '/where-to-buy'

export interface WhereToBuyHero {
  image: string
  video: string
  alt: string
  mapImage: string
  mapAlt: string
  title: string
  text: string
  cardTitle: string
  cardText: string
}

export interface WhereToBuyDealer {
  region: string
  province: string
  city: string
  barangay: string
  name: string
  address: string
  phone: string
  type: 'Authorized Dealer' | 'LEADS Agri Partner Dealer' | 'Retailer'
  lat: number
  lng: number
}

const provinceCenters: Record<string, [number, number]> = {
  'Abra': [17.595, 120.798],
  'Agusan del Norte': [8.946, 125.532],
  'Agusan del Sur': [8.506, 125.972],
  'Aklan': [11.556, 122.369],
  'Albay': [13.178, 123.528],
  'Antique': [11.368, 122.064],
  'Apayao': [18.012, 121.171],
  'Aurora': [15.978, 121.632],
  'Basilan': [6.554, 122.036],
  'Bataan': [14.678, 120.458],
  'Batanes': [20.448, 121.970],
  'Batangas': [13.756, 121.058],
  'Benguet': [16.557, 120.803],
  'Biliran': [11.585, 124.476],
  'Bohol': [9.850, 124.144],
  'Bukidnon': [8.051, 125.099],
  'Bulacan': [14.794, 120.880],
  'Cagayan': [17.614, 121.727],
  'Camarines Norte': [14.139, 122.763],
  'Camarines Sur': [13.625, 123.195],
  'Camiguin': [9.173, 124.730],
  'Capiz': [11.389, 122.628],
  'Catanduanes': [13.708, 124.242],
  'Cavite': [14.282, 120.868],
  'Cebu': [10.316, 123.891],
  'Cotabato': [7.204, 124.846],
  'Davao de Oro': [7.609, 126.096],
  'Davao del Norte': [7.562, 125.655],
  'Davao del Sur': [6.766, 125.328],
  'Davao Occidental': [6.094, 125.609],
  'Davao Oriental': [7.317, 126.542],
  'Dinagat Islands': [10.128, 125.610],
  'Eastern Samar': [11.500, 125.500],
  'Guimaras': [10.593, 122.632],
  'Ifugao': [16.833, 121.171],
  'Ilocos Norte': [18.164, 120.712],
  'Ilocos Sur': [17.227, 120.574],
  'Iloilo': [10.721, 122.562],
  'Isabela': [16.975, 121.810],
  'Kalinga': [17.474, 121.354],
  'La Union': [16.615, 120.321],
  'Laguna': [14.270, 121.350],
  'Lanao del Norte': [8.043, 124.030],
  'Lanao del Sur': [7.824, 124.420],
  'Leyte': [10.875, 124.881],
  'Maguindanao del Norte': [7.135, 124.300],
  'Maguindanao del Sur': [6.942, 124.419],
  'Marinduque': [13.477, 121.904],
  'Masbate': [12.370, 123.623],
  'Misamis Occidental': [8.337, 123.707],
  'Misamis Oriental': [8.504, 124.622],
  'Mountain Province': [17.083, 121.000],
  'Negros Occidental': [10.292, 123.025],
  'Negros Oriental': [9.628, 122.989],
  'Northern Samar': [12.361, 124.774],
  'Nueva Ecija': [15.578, 121.111],
  'Nueva Vizcaya': [16.330, 121.171],
  'Occidental Mindoro': [13.102, 120.765],
  'Oriental Mindoro': [13.056, 121.407],
  'Palawan': [9.835, 118.738],
  'Pampanga': [15.079, 120.620],
  'Pangasinan': [15.895, 120.286],
  'Quezon': [14.031, 122.112],
  'Quirino': [16.270, 121.537],
  'Rizal': [14.604, 121.308],
  'Romblon': [12.578, 122.269],
  'Samar': [11.776, 124.886],
  'Sarangani': [5.927, 125.187],
  'Siquijor': [9.199, 123.595],
  'Sorsogon': [12.974, 124.006],
  'South Cotabato': [6.335, 124.774],
  'Southern Leyte': [10.334, 125.171],
  'Sultan Kudarat': [6.507, 124.420],
  'Sulu': [5.974, 121.033],
  'Surigao del Norte': [9.789, 125.495],
  'Surigao del Sur': [8.540, 126.114],
  'Tarlac': [15.475, 120.596],
  'Tawi-Tawi': [5.134, 119.950],
  'Zambales': [15.508, 119.970],
  'Zamboanga del Norte': [8.152, 123.258],
  'Zamboanga del Sur': [7.838, 123.437],
  'Zamboanga Sibugay': [7.523, 122.820],
  'Metro Manila': [14.600, 120.984],
  'NCR': [14.600, 120.984],
}

const cityCenters: Record<string, [number, number]> = {
  'san pedro|laguna': [14.3595, 121.0473],
  'binan|laguna': [14.3427, 121.0807],
  'santa rosa|laguna': [14.3122, 121.1114],
  'cabuyao|laguna': [14.2476, 121.1360],
  'calamba|laguna': [14.2117, 121.1653],
  'los banos|laguna': [14.1706, 121.2436],
  'san pablo|laguna': [14.0683, 121.3256],
  'dasmarinas|cavite': [14.3294, 120.9367],
  'bacoor|cavite': [14.4624, 120.9645],
  'imus|cavite': [14.4297, 120.9367],
  'silang|cavite': [14.2306, 120.9750],
  'tagaytay|cavite': [14.1153, 120.9621],
  'batangas city|batangas': [13.7565, 121.0583],
  'lipa|batangas': [13.9411, 121.1631],
  'tanauan|batangas': [14.0863, 121.1497],
  'lucena|quezon': [13.9373, 121.6170],
  'antipolo|rizal': [14.5860, 121.1760],
  'quezon city|metro manila': [14.6760, 121.0437],
  'manila|metro manila': [14.5995, 120.9842],
}

function normalizePlace(value: string) {
  return value.toLowerCase().replace(/ñ/g, 'n').replace(/[^a-z0-9]+/g, ' ').trim()
}

function hashPlace(value: string) {
  let hash = 0
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

export function dummyDealerPoint(city: string, province: string, name: string) {
  const cityKey = `${normalizePlace(city)}|${normalizePlace(province)}`
  const base = cityCenters[cityKey]
    || provinceCenters[province]
    || provinceCenters[province.replace(/^NCR.*$/i, 'NCR')]
    || [12.8797, 121.7740]
  const hash = hashPlace(`${name}|${city}|${province}`)
  return {
    lat: base[0] + ((hash % 17) - 8) * 0.0035,
    lng: base[1] + (((hash >> 5) % 17) - 8) * 0.0035,
  }
}

export const whereToBuyHero: WhereToBuyHero = {
  image: '/leads/story-rice-field.webp',
  video: '',
  alt: 'Rice field with mountains under a blue sky',
  mapImage: '/leads/ph-map-where-to-buy.png',
  mapAlt: 'Map of the Philippines with dealer location pins',
  title: 'Where to Buy',
  text: 'Find a LEADS Agri dealer\nnear you.',
  cardTitle: 'Find an Authorized\nLEADS Agri Dealer',
  cardText: 'Search by location or use the filters\nbelow to find the nearest dealer\nin your area.',
}

export const whereToBuyFilters = {
  title: 'Find a Dealer',
  region: 'Region',
  province: 'Province',
  city: 'City / Municipality',
  barangay: 'Barangay (Optional)',
  barangayPlaceholder: 'Enter barangay',
  dealerType: 'Dealer Type',
  find: 'Find Dealers',
  clear: 'Clear Filters',
  allDealers: 'All Dealers',
  types: ['LEADS Agri Partner Dealer', 'Authorized Dealer', 'Retailer'] as const,
}

export const whereToBuyResults = {
  title: 'Available Dealers',
  listView: 'List View',
  mapView: 'Map View',
  viewLocation: 'View Location',
  empty: 'No dealers found in your selected location.',
  mapTitle: 'San Pedro',
}

export const whereToBuyHelp = {
  title: 'Need help finding a dealer?',
  text: 'Our team is ready to assist you in\nlocating a LEADS Agri dealer in your area.',
  cta: 'Contact Us',
  to: '/contact-us',
}

export const whereToBuyDefaults = {
  region: 'Region IV-A - CALABARZON',
  province: 'Laguna',
  city: 'San Pedro',
}

export const whereToBuyShowcaseDealers: WhereToBuyDealer[] = [
  {
    region: 'Region IV-A - CALABARZON',
    province: 'Laguna',
    city: 'San Pedro',
    barangay: 'Lanang',
    name: 'Sunrise Farm Supply',
    address: 'Km. 4, Lanang, San Pedro, Laguna',
    phone: '(02) 8123-4567',
    type: 'Authorized Dealer',
    lat: 14.3418,
    lng: 121.0364,
  },
  {
    region: 'Region IV-A - CALABARZON',
    province: 'Laguna',
    city: 'San Pedro',
    barangay: 'Cuyab',
    name: 'Advanced Sunny Agri',
    address: 'Brgy. Cuyab, San Pedro, Laguna',
    phone: '(02) 8765-4321',
    type: 'LEADS Agri Partner Dealer',
    lat: 14.3486,
    lng: 121.0588,
  },
  {
    region: 'Region IV-A - CALABARZON',
    province: 'Laguna',
    city: 'San Pedro',
    barangay: 'San Vicente',
    name: 'New Super Farmers Store',
    address: 'Brgy. San Vicente, San Pedro, Laguna',
    phone: '(02) 8987-6543',
    type: 'Authorized Dealer',
    lat: 14.3649,
    lng: 121.0471,
  },
]
