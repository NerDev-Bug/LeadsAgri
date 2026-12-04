import siteContent from './site-content.json'
import assetMap from './asset-map.json'

type Row = Array<string | null>

const home = siteContent.home as Row[]
const header = siteContent.header as Row[]
const products = siteContent.products as Row[]
const cropStages = siteContent.crops as Record<string, Row[]>
const dealers = siteContent.dealers as Row[]
const videos = siteContent.videos as Row[]
const pages = siteContent.pages as Record<string, Row[]>

export const logo = assetMap.logo as string
export const banners = assetMap.banners as string[]
export const homeBands = assetMap.homeImages as string[]
export const bossImage = assetMap.boss as string
export const footerImage = assetMap.footer as string

const images = assetMap.assets as Record<string, string>

export function asset(key: string) {
  return images[key] || ''
}

export const nav = [
  { label: 'Home', to: '/' },
  { label: 'Solutions by Crop', to: '/#solutions-by-crop' },
  { label: 'Hybrid Rice Seeds', to: '/hybrid-rice-seeds' },
  { label: 'Boss ng Bukid', to: '/boss-ng-bukid' },
  { label: 'Kaagapay Tips', to: '/#kaagapay-tips' },
  { label: 'News', to: '/news' },
  { label: 'About LEADS', to: '/about-us' },
  { label: 'Contact Us', to: '/contact-us' },
  { label: 'Where to Buy', to: '/where-to-buy' },
]

export interface CardItem {
  title: string
  text: string
  to: string
  image: string
}

function card(row: Row, image: string): CardItem {
  return {
    title: row[2] || '',
    text: row[3] || '',
    to: row[8] || '/',
    image,
  }
}

export const solutions = {
  title: home[7]?.[2] || 'Solutions by Crop',
  text: home[7]?.[3] || '',
}

export const crops: CardItem[] = home.slice(8, 14).filter(row => row[2]).map(row => card(row, asset(row[2] || '')))

export const seeds: CardItem[] = home.slice(17, 20).filter(row => row[2]).map(row => ({
  title: row[2] || '',
  text: 'Hybrid rice seed',
  to: row[8] || '/hybrid-rice-seeds',
  image: asset('seedpacks'),
}))

export const tipsIntro = {
  title: home[22]?.[2] || 'Kaagapay Tips',
  text: home[22]?.[3] || '',
}

export const tips: CardItem[] = home.slice(23, 28).filter(row => row[2]).map(row => card(row, asset(row[2] || '')))

export const farmers = {
  title: home[33]?.[2] || 'Real Farmers. Real Results.',
  text: home[33]?.[3] || '',
}

export const farmerVideos = videos.slice(0, 5).map((row, index) => ({
  title: row[0] || 'Farmer story',
  person: row[1] || '',
  place: row[2] || '',
  href: row[4] || 'https://www.facebook.com',
  image: asset(`farmerStory${index + 1}`),
}))

export const dealerIntro = {
  title: home[43]?.[2] || 'Where to Buy',
  text: home[43]?.[3] || '',
  cta: home[43]?.[5] || 'Find a Dealer',
}

export const newsIntro = {
  title: home[46]?.[2] || 'Latest News',
  text: home[46]?.[3] || '',
}

export const newsCards: CardItem[] = home.slice(47, 50).filter(row => row[2]).map((row, index) => card(row, asset(`news${index + 1}`)))

export const searchPlaceholder = home[4]?.[2] || 'What do you need help with today?'

export const footerCopy = {
  about: home[52]?.[4] || 'We provide agricultural solutions and practical support to help Filipino farmers improve productivity and grow sustainably.',
  subscribe: home[55]?.[4] || 'Receive company news, farming updates, and program announcements.',
}

export interface Slide {
  image: string
  label: string
  title: string
  description: string
  cta: string
  to: string
  external: boolean
}

export const slides: Slide[] = header
  .filter(row => /^Banner [1-5] —/.test(row[1] || ''))
  .map((row, index) => {
    const path = row[9] || '/'
    return {
      image: banners[index] || banners[0],
      label: index === 2 ? 'Watch Their Stories' : row[6] || row[3] || 'Banner',
      title: index === 0 ? row[4] || '' : row[3] || '',
      description: [0, 2, 4].includes(index) ? row[5] || '' : row[4] || '',
      cta: index === 2 ? 'Watch Their Stories' : row[6] || 'Learn More',
      to: path,
      external: path.startsWith('http'),
    }
  })

export interface SearchHit {
  name: string
  description: string
  to: string
  type: string
  keywords: string
}

export const searchIndex: SearchHit[] = [
  ...crops.map(item => ({
    name: item.title,
    description: item.text,
    to: item.to,
    type: 'Crop Solutions',
    keywords: item.title === 'Rice' ? 'palay' : item.title === 'Corn' ? 'mais' : '',
  })),
  ...seeds.map(item => ({
    name: item.title,
    description: item.text,
    to: item.to,
    type: 'Hybrid Rice Seeds',
    keywords: 'rice palay binhi',
  })),
  ...tips.map(item => ({
    name: item.title,
    description: item.text,
    to: item.to,
    type: 'Kaagapay Tips',
    keywords: '',
  })),
  ...newsCards.map(item => ({
    name: item.title,
    description: item.text,
    to: item.to,
    type: 'News',
    keywords: '',
  })),
  ...products
    .filter(row => String(row[16] || '').startsWith('/products/'))
    .map(row => ({
      name: row[1] || '',
      description: row[10] || row[2] || '',
      to: row[16] || '/products',
      type: 'Products',
      keywords: `${row[0] || ''} ${row[2] || ''}`,
    })),
]

export function searchContent(query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  return searchIndex.filter(item => `${item.name} ${item.description} ${item.keywords} ${item.type}`.toLowerCase().includes(needle))
}

export function findProduct(path: string) {
  return products.find(row => row[16] === path) || null
}

export const productFields = [
  'Crop',
  'Product',
  'Category',
  'Photo',
  'Registration',
  'Available sizes',
  'Mode of action',
  'MoA group',
  'Active ingredient / variety',
  'Formulation',
  'Description',
]

export function cropBySlug(slug: string) {
  return crops.find(item => item.to.endsWith(`/${slug}`)) || null
}

export interface StageProduct {
  stage: string
  summary: string
  name: string
  category: string
  description: string
  to: string
}

export function stagesFor(cropName: string): StageProduct[] {
  let stage = 'Crop care'
  let summary = ''
  return (cropStages[cropName] || []).filter(row => row[2]).map(row => {
    if (row[0]) {
      stage = row[0]
      summary = row[1] || summary
    }
    const match = products.find(product => product[1] === row[2])
    return {
      stage,
      summary,
      name: row[2] || '',
      category: row[3] || '',
      description: row[4] || '',
      to: match?.[16] || '/products',
    }
  })
}

export function newsArticle(slug: string) {
  const path = `/news/${slug}`
  const row = (pages['Latest News'] || []).find(item => item[8] === path)
    || home.find(item => item[8] === path)
  if (!row) return null
  const card = newsCards.find(item => item.to === path)
  return {
    title: row[2] || card?.title || 'News',
    summary: row[3] || card?.text || '',
    body: row[4] || row[7] || card?.text || '',
    image: card?.image || asset('news1'),
  }
}

export function tipBySlug(slug: string) {
  return tips.find(item => item.to.endsWith(`/${slug}`)) || null
}

export const catalogProducts = products.filter(row => String(row[16] || '').startsWith('/'))

export function productCategories() {
  return [...new Set(catalogProducts.map(row => row[2]).filter(Boolean))] as string[]
}

export function cropNames() {
  return Object.keys(cropStages)
}

export function stageNames() {
  const names = Object.values(cropStages).flat().map(row => row[0]).filter(Boolean) as string[]
  return [...new Set(names)].sort()
}

export interface Dealer {
  region: string
  province: string
  city: string
  name: string
  address: string
}

export const dealerList: Dealer[] = dealers
  .filter(row => row[3])
  .map(row => ({
    region: row[0] || '',
    province: row[1] || '',
    city: row[2] || '',
    name: row[3] || '',
    address: row[4] || '',
  }))

export const aboutStory = header
  .filter(row => /about leads|30 years/i.test(`${row[1] || ''} ${row[3] || ''} ${row[8] || ''}`))
  .map(row => ({
    title: row[3] || row[4] || 'About LEADS',
    body: row[5] || row[6] || row[4] || '',
  }))
  .filter(item => item.body)
