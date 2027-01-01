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
}

export const whereToBuyHelp = {
  title: 'Need help finding a dealer?',
  text: 'Our team is ready to assist you in\nlocating a LEADS Agri dealer in your area.',
  cta: 'Contact Us',
  to: '/contact-us',
}
