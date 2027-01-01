import { reactive, ref } from 'vue'
import siteContent from './site-content.json' with { type: 'json' }
import assetMap from './asset-map.json' with { type: 'json' }
import { clone } from '../utils/clone.ts'
import { siteFocus, visibleDestination } from '../utils/siteFocus.ts'
import { slugify } from '../utils/slug.ts'

type Row = Array<string | null>

const home = siteContent.home as Row[]
const header = siteContent.header as Row[]
const pages = siteContent.pages as Record<string, Row[]>
const videos = siteContent.videos as Row[]

// One product can have several sets of crop-specific descriptions and label notes.
type CropNotes = Record<string, { original: string, crops: Row[] }>
export const cropNotes = reactive<CropNotes>({})

function catalogRows(source: Row[]) {
  const unique = new Map<string, Row>()
  for (const raw of source) {
    const key = (raw[1] || '').toLowerCase().trim().replace(/\s+/g, ' ')
    if (!unique.has(key)) unique.set(key, [...raw])
  }
  return [...unique.values()]
}

const products = reactive<Row[]>(catalogRows(siteContent.products as Row[]))
function defaultNotes() {
  const notes: CropNotes = {}
  for (const row of siteContent.products as Row[]) {
    const path = row[16]!
    if (notes[path]) notes[path].crops.push([row[0]!, ...row.slice(10, 16)])
    else notes[path] = { original: row[1]!, crops: [] }
  }
  return notes
}
Object.assign(cropNotes, defaultNotes())

export function productVariants(row: Row) {
  const path = row[16] || ''
  const variants = cropNotes[path]?.crops || []
  return [row, ...variants.map(([crop, ...notes]) => {
    return [crop || '', ...row.slice(1, 10), ...notes, `${path}-${slugify(crop || '')}`]
  })]
}

const dealerRows = reactive<Row[]>((siteContent.dealers as Row[]).map(row => [...row]))
const cropStages = reactive<Record<string, Row[]>>(structuredClone(siteContent.crops))

export const logo = assetMap.logo as string
export const banners = assetMap.banners as string[]
export const homeBands = assetMap.homeImages as string[]
const bossImage = assetMap.boss as string

const images = reactive<Record<string, string>>({ ...assetMap.assets })

export function asset(key: string) {
  return images[key] || ''
}

export const imageLibrary = images

const defaultBuilderLayout = siteFocus.enabled ? siteFocus.home : [
  'hero',
  'search',
  'solutions',
  'seeds',
  'tips',
  'digisaka',
  'farmers',
  'dealer',
  'news',
]

export const builderLayout = reactive<string[]>([...defaultBuilderLayout])

function applyBuilderLayout(value: string[]) {
  const keys = [...defaultBuilderLayout, ...(studio.pages.home?.structure || []).map(block => block.id)]
  // Older saves list only the sections that used to follow the banner and search.
  const originalTop = ['hero', 'search'].filter(key => !value.includes(key))
  const unique = [...originalTop, ...new Set(value.filter(key => keys.includes(key)))]
  const missing = keys.filter(key => !unique.includes(key))
  builderLayout.splice(0, builderLayout.length, ...unique, ...missing)
}

const nav = siteFocus.enabled ? siteFocus.menu : [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'Solutions by Crop', to: '/#solutions-by-crop' },
  { label: 'Hybrid Rice Seeds', to: '/hybrid-rice-seeds' },
  { label: 'Boss ng Bukid', to: '/boss-ng-bukid' },
  { label: 'Kaagapay Tips', to: '/#kaagapay-tips' },
  { label: 'News', to: '/news' },
  { label: 'About LEADS', to: '/our-leads-agri-story' },
  { label: 'Contact Us', to: '/contact-us' },
  { label: 'Where to Buy', to: '/where-to-buy' },
]

export interface CardItem {
  title: string
  event?: string
  homeTitle?: string
  text: string
  to: string
  homeTo?: string
  image: string
}

// Crop and tip detail pages use "to" for slug lookup. Changing a homepage
// link must leave that page and its search result available.
export function setHomeCardLink(item: CardItem, destination: string) {
  if (!destination || destination === item.to) delete item.homeTo
  else item.homeTo = destination
}

function card(row: Row, image: string): CardItem {
  return {
    title: row[2] || '',
    text: row[3] || '',
    to: row[8] || '/',
    image,
  }
}

export const solutions = reactive({
  title: home[7]?.[2] || 'Solutions by Crop',
  text: home[7]?.[3] || '',
})

export const crops = reactive<CardItem[]>(home.slice(8, 14).filter(row => row[2]).map(row => card(row, asset(row[2] || ''))))

export const seedsIntro = reactive({
  title: home[16]?.[2] || 'Magandang Ani, Nagsisimula sa Tamang Binhi.',
  text: 'Kilalanin ang mga hybrid rice seed varieties ng LEADS Agri na maaaring maging kaagapay ng mga magsasaka sa kanilang pagtatanim.',
  cta: home[16]?.[5] || 'Explore Hybrid Rice Seeds',
})

export const seeds = reactive<CardItem[]>(home.slice(17, 20).filter(row => row[2]).map(row => ({
  title: row[2] || '',
  text: 'Hybrid rice seed',
  to: row[8] || '/hybrid-rice-seeds',
  image: asset('seedpacks'),
})))

export const tipsIntro = reactive({
  title: home[22]?.[2] || 'Kaagapay Tips',
  text: home[22]?.[3] || '',
})

export const tips = reactive<CardItem[]>(home.slice(23, 28).filter(row => row[2]).map(row => card(row, asset(row[2] || ''))))

export const farmers = reactive({
  title: home[33]?.[2] || 'Real Farmers. Real Results.',
  text: home[33]?.[3] || '',
})

export const farmerVideos = reactive(videos.slice(0, 5).map((row, index) => ({
  title: row[0] || 'Farmer story',
  person: row[1] || '',
  place: row[2] || '',
  href: row[4] || 'https://www.facebook.com',
  imageKey: `farmerStory${index + 1}`,
  image: asset(`farmerStory${index + 1}`),
})))

export type FarmerReel = Pick<typeof farmerVideos[number], 'title' | 'imageKey' | 'image' | 'href'>
export const facebookReels = reactive<FarmerReel[]>([])
export const manualReels = reactive<FarmerReel[]>([])

// Canonical IDs returned by the five original Facebook share links.
const originalReels: Record<string, string> = {
  '1A5QRQTXAH': '1770580197570979',
  '1PcBCRmyXc': '2324965638342967',
  '1SB4KEVZnF': '2926404391063124',
  '1JpqDQbbw1': '1588497065901686',
  '1F9S5fHtJA': '1847738286367363',
}

export function reelId(href: string) {
  const share = href.match(/facebook\.com\/share\/[rv]\/([\w-]+)/i)?.[1]
  if (share) return originalReels[share] || 'share:' + share
  const instagram = href.match(/instagram\.com\/(?:[\w.]+\/)?reels?\/([\w-]+)/i)?.[1]
  if (instagram) return 'instagram:' + instagram
  return href.match(/facebook\.com\/(?:reels?|(?:[\w.]+\/)?videos(?:\/[\w-]+)?)\/(\d+)/i)?.[1]
    || href.match(/facebook\.com\/(?:watch\/?|video\.php)\?(?:[^#]*&)?v=(\d+)/i)?.[1] || href
}

export const dealerIntro = reactive({
  title: home[43]?.[2] || 'Where to Buy',
  text: home[43]?.[3] || '',
  cta: home[43]?.[5] || 'Find a Dealer',
})

export const newsIntro = reactive({
  title: home[46]?.[2] || 'Latest News',
  text: home[46]?.[3] || '',
})

export const newsCards = reactive<CardItem[]>(home.slice(47, 50).filter(row => row[2]).map((row, index) => card(row, asset(`news${index + 1}`))))

export const searchPlaceholder = ref(siteFocus.enabled ? 'Search by product or crop' : home[4]?.[2] || 'What do you need help with today?')

export interface Slide {
  id?: string
  image: string
  label: string
  title: string
  description: string
  cta: string
  to: string
  external: boolean
}

function pointStorySlide() {
  for (const slide of slides) {
    const haystack = `${slide.cta} ${slide.title} ${slide.label}`
    if (/our leads agri story/i.test(haystack)) {
      slide.to = '/our-leads-agri-story'
      slide.external = false
    }
    if (/30 years of growing together/i.test(`${slide.title} ${slide.label}`)) {
      slide.to = '/30-years-of-growing-together'
      slide.external = false
    }
    if (/watch their stories/i.test(haystack)) {
      slide.to = '/watch-their-stories-boss-ng-bukid'
      slide.external = false
    }
    if (/open digisaka/i.test(slide.cta) || /^digisaka$/i.test(slide.title.trim()) || /^digisaka$/i.test(slide.label.trim())) {
      slide.to = '/digisaka'
      slide.external = false
    }
    if (/explore solutions/i.test(slide.cta) || /^solutions by crop$/i.test(slide.title.trim()) || /^solutions by crop$/i.test(slide.label.trim())) {
      slide.to = '/solutions-by-crop'
      slide.external = false
    }
  }
}

export const slides = reactive<Slide[]>(header
  .filter(row => /^Banner [1-5] —/.test(row[1] || ''))
  .map((row, index) => {
    const path = row[9] || '/'
    return {
      image: banners[index] || banners[0] || '',
      label: index === 2 ? 'Watch Their Stories' : row[6] || row[3] || 'Banner',
      title: index === 0 ? row[4] || '' : row[3] || '',
      description: [0, 2, 4].includes(index) ? row[5] || '' : row[4] || '',
      cta: index === 2 ? 'Watch Their Stories' : row[6] || 'Learn More',
      to: index === 0 ? '/our-leads-agri-story' : index === 1 ? '/30-years-of-growing-together' : index === 2 ? '/watch-their-stories-boss-ng-bukid' : index === 3 ? '/digisaka' : index === 4 ? '/solutions-by-crop' : path,
      external: index <= 4 ? false : path.startsWith('http'),
    }
  }))

pointStorySlide()

export interface SearchHit {
  name: string
  description: string
  to: string
  type: string
  keywords: string
}

export function searchIndex(): SearchHit[] {
  return [
    ...crops.map(item => ({
      name: item.title,
      description: item.text,
      to: item.to,
      type: 'Crop Solutions',
      keywords: item.title === 'Rice' ? 'palay' : item.title === 'Corn' ? 'mais' : '',
    })),
    ...seeds.filter(item => findProduct(item.to)).map(item => ({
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
    {
      name: 'Our LEADS Agri Story',
      description: 'Kaagapay para sa Masaganang Ani at Maunlad na Buhay',
      to: '/our-leads-agri-story',
      type: 'About LEADS',
      keywords: 'story partnership farmers',
    },
    {
      name: '30 Years of Growing Together',
      description: 'Celebrating three decades of partnership with Filipino farmers.',
      to: '/30-years-of-growing-together',
      type: 'About LEADS',
      keywords: 'anniversary partnership farmers',
    },
    {
      name: 'Boss ng Bukid',
      description: 'Ang magsasaka ang Boss ng kanyang bukid. LEADS kaagapay.',
      to: '/boss-ng-bukid',
      type: 'Boss ng Bukid',
      keywords: 'register seed distribution',
    },
    {
      name: 'Watch Their Stories',
      description: 'Stories, tips, and inspiration from Filipino farmers like you.',
      to: '/watch-their-stories-boss-ng-bukid',
      type: 'Boss ng Bukid',
      keywords: 'farmer stories field tips success stories',
    },
    {
      name: 'Digisaka',
      description: 'Real-time farm updates, smart advisories, and practical guides — all in one place.',
      to: '/digisaka',
      type: 'Digisaka',
      keywords: 'weather advisories crop guides farm management download',
    },
    {
      name: 'Solutions by Crop',
      description: 'Practical solutions for healthier crops and higher yields.',
      to: '/solutions-by-crop',
      type: 'Crop Solutions',
      keywords: 'rice corn vegetables mango sugarcane farm solutions',
    },
    {
      name: 'News & Updates',
      description: 'Stories from the field. Connections that move agriculture forward.',
      to: '/news',
      type: 'News',
      keywords: 'news updates stories events farmers',
    },
    {
      name: 'Contact Us',
      description: 'We\'re here to help. Reach out to LEADS Agri for inquiries, product information, or partnerships.',
      to: '/contact-us',
      type: 'Contact Us',
      keywords: 'contact email phone office hours message',
    },
    ...products
      .filter(row => String(row[16] || '').startsWith('/products/'))
      .map(row => ({
        name: row[1] || '',
        description: row[10] || row[2] || '',
        to: row[16] || '/products',
        type: 'Products',
        keywords: productVariants(row).map(item => [item[0], item[2], item[10]].join(' ')).join(' '),
      })),
  ].filter(item => visibleDestination(item.to))
}

export function searchContent(query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  return searchIndex().filter(item => `${item.name} ${item.description} ${item.keywords} ${item.type}`.toLowerCase().includes(needle))
}

export function findProduct(path: string) {
  return products.find(row => row[16] === path) || products.flatMap(productVariants).find(row => row[16] === path) || null
}

export const productSpecLabels = {
  specCrop: 'Crop',
  specProduct: 'Product',
  specCategory: 'Category',
  specRegistration: 'Registration',
  specSizes: 'Available sizes',
  specMode: 'Mode of action',
  specMoa: 'MoA group',
  specActive: 'Active ingredient / variety',
  specFormulation: 'Formulation',
  specDescription: 'Description',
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

interface StageProduct {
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
  const result: StageProduct[] = []
  for (const row of cropStages[cropName] || []) {
    if (row[0]) {
      stage = row[0]
      summary = row[1] || summary
    }
    if (!row[2]) continue
    for (const name of row[2].split(' + ')) {
      const base = products.find(item => (cropNotes[item[16] || '']?.original || item[1]) === name)
      if (!base) continue
      const match = productVariants(base).find(item => normalizeCropName(item[0]) === normalizeCropName(cropName)) || base
      if (result.some(item => item.stage === stage && item.to === match[16])) continue
      result.push({ stage, summary, name: match[1]!, category: match[2] || row[3] || '',
        description: row[4] || match[10] || '', to: match[16]! })
    }
  }
  return result
}

export function normalizeCropName(name: string | null | undefined) {
  return (name || '').trim().toLowerCase().replace(/vegetables\b/g, 'vegetable')
}

export interface NewsArticle {
  to: string
  title: string
  summary: string
  body: string
  image: string
}

const articleOverrides = reactive<Record<string, NewsArticle>>({})

export function newsArticle(slug: string) {
  const path = `/news/${slug}`
  if (!newsCards.some(item => item.to === path)) return null
  const override = articleOverrides[path]
  if (override) {
    return {
      title: override.title,
      summary: override.summary,
      body: override.body,
      image: override.image || asset('news1'),
    }
  }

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

export const catalogProducts = reactive<Row[]>(products.filter(row => String(row[16] || '').startsWith('/')))

export function productCategories() {
  return [...new Set(catalogProducts.map(row => row[2]).filter(Boolean))] as string[]
}

export function cropNames() {
  const names = new Map(Object.keys(cropStages).map(name => [normalizeCropName(name), name]))
  for (const row of catalogProducts.flatMap(productVariants)) {
    const key = normalizeCropName(row[0])
    if (row[0] && !names.has(key)) names.set(key, row[0])
  }
  return [...names.values()]
}

export function stageNames() {
  const names = Object.values(cropStages).flat().map(row => row[0]).filter(Boolean) as string[]
  return [...new Set(names)].sort()
}

export interface Dealer {
  id?: string
  phone?: string
  type?: (typeof import('./where-to-buy-page').whereToBuyFilters.types)[number]
  lat?: number
  lng?: number
  region: string
  province: string
  city: string
  name: string
  address: string
}

export const dealerList = reactive<Dealer[]>(dealerRows
  .filter(row => row[3])
  .map(row => ({
    region: row[0] || '',
    province: row[1] || '',
    city: row[2] || '',
    name: row[3] || '',
    address: row[4] || '',
  })))

const aboutStory = header
  .filter(row => /about leads|30 years/i.test(`${row[1] || ''} ${row[3] || ''} ${row[8] || ''}`))
  .map(row => ({
    title: row[3] || row[4] || 'About LEADS',
    body: row[5] || row[6] || row[4] || '',
  }))
  .filter(item => item.body)

export interface FooterLink {
  label: string
  to: string
}

export interface SocialLink {
  label: string
  href: string
}

export const footerContent = reactive({
  about: 'We provide innovative agri solutions and practical support to help Filipino farmers achieve a more productive and sustainable future.',
  subscribe: 'Receive company news, farming updates, and program announcements.',
  quickLinks: siteFocus.enabled ? siteFocus.menu.map(link => ({ ...link })) : [
    { label: 'Home', to: '/' },
    { label: 'Products', to: '/products' },
    { label: 'Solutions by Crop', to: '/#solutions-by-crop' },
    { label: 'Hybrid Rice Seeds', to: '/hybrid-rice-seeds' },
    { label: 'Kaagapay Tips', to: '/kaagapay-tips' },
    { label: 'Real Farmers', to: '/#real-farmers' },
    { label: 'Boss ng Bukid', to: '/boss-ng-bukid' },
    { label: 'Where to buy', to: '/where-to-buy' },
    { label: 'News', to: '/news' },
    { label: 'About LEADS', to: '/about-us' },
    { label: 'Career', to: '/careers' },
    { label: 'Contact Us', to: '/contact-us' },
  ] as FooterLink[],
  socials: [
    { label: 'Facebook', href: 'https://www.facebook.com/leadsagri/' },
    { label: 'YouTube', href: 'https://www.youtube.com/@LEADSTV1' },
    { label: 'TikTok', href: 'https://www.tiktok.com/search?q=LEADS%20AGRI' },
  ] as SocialLink[],
})

export interface StudioTheme {
  primary: string
  primaryDark: string
  deep: string
  accent: string
  soft: string
  pageBackground: string
  heading: string
  body: string
  headerBackground: string
  footerBackground: string
  footerWave: string
  footerLogo: string
  seedBand: string
  tipsBand: string
  dealerBand: string
  digisakaBand: string
  bodyFont: string
  headingFont: string
  bodySize: number
  smallSize: number
  buttonSize: number
  h1Size: number
  h2Size: number
  h3Size: number
  headingWeight: number
  lineHeight: number
}

export interface StudioHeader {
  logo: string
  nav: FooterLink[]
  ctaLabel: string
  ctaTo: string
}

interface StudioFooterSettings {
  quickLinksLabel: string
  connectLabel: string
  subscribeLabel: string
  emailPlaceholder: string
  subscribeNote: string
}

export interface StudioBlock {
  id?: string
  title: string
  body: string
}

export interface StudioPageBlock {
  componentName?: string
  sourceId?: string
  id: string
  type: string
  hidden: boolean
  props: Record<string, unknown>
}

export interface StudioTextStyle {
  color?: string
  fontFamily?: string
  fontSize?: number
  fontWeight?: number
  lineHeight?: number
}

// Reuse the saved per-element keys so older typography settings still work.
export interface StudioOffset {
  x: number
  y: number
}

type StudioSide = 'top' | 'right' | 'bottom' | 'left'
type StudioMargins = Partial<Record<StudioSide, number>>

export interface StudioAdvanced {
  opacity?: number
  brightness?: number
  contrast?: number
  saturation?: number
  blur?: number
  shadow?: 'soft' | 'lift' | 'glow'
  shape?: 'soft' | 'pill' | 'leaf' | 'hexagon' | 'ticket' | 'circle' | 'arch' | 'diamond'
  fill?: 'primary' | 'deep' | 'soft' | 'paper' | 'none'
  fit?: 'contain' | 'cover'
  focalPoint?: number
  entrance?: 'fade' | 'rise' | 'slide' | 'zoom' | 'pop'
  hover?: 'lift' | 'grow' | 'tilt'
  speed?: 'quick' | 'normal' | 'slow'
  repeat?: boolean
  code?: string
}

export interface StudioElementStyle extends StudioTextStyle {
  advanced?: StudioAdvanced
  offset?: StudioOffset
  // Horizontal lengths use percentages of the containing block. Vertical
  // lengths use the root font size so spacing scales with the reader's text.
  width?: number
  height?: number
  margins?: StudioMargins
  align?: 'left' | 'center' | 'right'
  spacing?: 'compact' | 'balanced' | 'open'
  corners?: 'square' | 'soft' | 'round'
  crop?: 'wide' | 'square' | 'tall'
  surface?: 'paper' | 'tint' | 'brand' | 'deep' | 'none'
}

export interface StudioStyleSet extends StudioElementStyle {
  devices?: Partial<Record<import('../utils/studioDevices').StudioDevice, {
    [K in keyof StudioElementStyle]?: StudioElementStyle[K] | null
  }>>
}

export interface StudioPage {
  linkOverrides?: Record<string, Record<string, string>>
  shapes: import('~/utils/studioShapes').StudioShape[]
  title: string
  summary: string
  backgroundImage: string
  image: string
  body: string
  ctaLabel: string
  ctaTo: string
  fields: Record<string, string>
  blocks: StudioBlock[]
  structure: StudioPageBlock[]
  route: string
  custom: boolean
}

function studioPageBlock(id: string, type: string, props: Record<string, unknown> = {}): StudioPageBlock {
  return { id, type, hidden: false, props }
}

export interface StudioSettings {
  theme: StudioTheme
  header: StudioHeader
  footer: StudioFooterSettings
  pages: Record<keyof typeof builtInPageRoutes, StudioPage> & Record<string, StudioPage>
  textStyles: Record<string, StudioStyleSet>
}

function studioPage(page: Partial<StudioPage> = {}): StudioPage {
  return {
    title: '',
    summary: '',
    backgroundImage: '',
    image: '',
    body: '',
    ctaLabel: '',
    ctaTo: '',
    fields: {},
    blocks: [],
    structure: [],
    shapes: [],
    route: '',
    custom: false,
    ...page,
  }
}

export const studio = reactive<StudioSettings>({
  theme: {
    primary: '#08733e',
    primaryDark: '#07562f',
    deep: '#004c33',
    accent: '#79a52e',
    soft: '#e7f3e2',
    pageBackground: '#ffffff',
    heading: '#07562f',
    body: '#17271e',
    headerBackground: '#ffffff',
    footerBackground: '#02512e',
    footerWave: asset('footerbg'),
    footerLogo: '/leads/footer-logo.png',
    seedBand: asset('seedField'),
    tipsBand: asset('tipbg'),
    dealerBand: asset('dealerbg'),
    digisakaBand: homeBands[1] || homeBands[0] || '',
    bodyFont: 'Arial, Helvetica, sans-serif',
    headingFont: '',
    bodySize: 16,
    smallSize: 13,
    buttonSize: 15,
    h1Size: 48,
    h2Size: 38,
    h3Size: 22,
    headingWeight: 800,
    lineHeight: 1.6,
  },
  header: {
    logo,
    nav: nav.slice(0, -1),
    ctaLabel: 'Where to Buy',
    ctaTo: '/where-to-buy',
  },
  footer: {
    quickLinksLabel: 'Quick Links',
    connectLabel: 'Connect with Us',
    subscribeLabel: 'Subscribe to Updates',
    emailPlaceholder: 'Enter your email address',
    subscribeNote: 'Thank you for subscribing to LEADS Agri updates.',
  },
  textStyles: {},
  pages: {
    products: studioPage({
      title: 'All LEADS Products',
      summary: 'Browse LEADS Agri products and find information suited to your crop and farming needs.',
      fields: {
        search: 'Search products',
        allCrops: 'All crops',
        allCategories: 'All categories',
        allStages: 'All crop stages',
        noResults: 'No results',
        viewDetails: 'View details →',
      },
      structure: [
        studioPageBlock('products-heading', 'pageHeading'),
        studioPageBlock('products-catalog', 'productsCatalog'),
      ],
    }),
    productDetail: studioPage({
      fields: {
        overview: 'Product Overview',
        activeIngredient: 'Active ingredient / variety',
        sizes: 'Sizes',
        buy: 'Where to Buy',
        buyTo: '/where-to-buy',
        packshot: 'Product packshot',
        ...productSpecLabels,
      },
      structure: [
        studioPageBlock('product-detail', 'productDetail'),
      ],
    }),
    home: studioPage({
      fields: {
        searchHelper: siteFocus.enabled ? 'Browse all products' : 'Search crops, products, farming tips, or solutions...',
        popularLabel: 'Popular searches:',
        popular: 'Rice, Corn, Upland Vegetables',
        farmersCta: 'Visit our Facebook page',
        farmersCtaUrl: 'https://www.facebook.com/leadsagri/',
        viewAllNews: 'View all news',
        viewAllNewsTo: '/news',
        ...(siteFocus.enabled ? {} : { seedsCtaTo: '/hybrid-rice-seeds' }),
        dealerCtaTo: '/where-to-buy',
        dealerSelect: 'Select your province or municipality',
        dealerChoose: 'Choose your location',
        dealerChooseTo: '/where-to-buy',
        noSuggestions: 'No matching results. Try another keyword.',
      },
    }),
    cropJourney: studioPage({
      fields: {
        journeyTitle: 'Your Crop Journey',
        journeyText: 'Select a growing stage to see its purpose, key crop challenges, and relevant LEADS Agri products.',
        viewDetails: 'View details →',
      },
      structure: [
        studioPageBlock('crop-journey', 'cropJourney'),
      ],
    }),
    hybrid: studioPage({
      title: 'Hybrid Rice Seeds',
      summary: 'Quality seeds for a promising harvest.',
      image: homeBands[0] || '',
      fields: {
        explore: 'Explore Seed Varieties',
        type: 'Hybrid Rice Seed',
        viewDetails: 'View details →',
        bannerAlt: 'Magandang Ani, Nagsisimula sa Tamang Binhi.',
      },
      structure: [
        studioPageBlock('hybrid-heading', 'pageHeading'),
        studioPageBlock('hybrid-catalog', 'hybridCatalog'),
      ],
    }),
    hybridDetail: studioPage({
      fields: {
        overview: 'Variety Overview',
        registration: 'Registration',
        size: 'Pack size',
        buy: 'Where to Buy',
        buyTo: '/where-to-buy',
        packshot: 'Seed packshot',
        summary: 'Hybrid rice seed',
        ...productSpecLabels,
      },
      structure: [
        studioPageBlock('hybrid-detail', 'hybridDetail'),
      ],
    }),
    boss: studioPage({
      title: 'Boss ng Bukid',
      summary: 'Ang magsasaka ang Boss ng kanyang bukid. LEADS kaagapay.',
      image: bossImage,
      ctaLabel: 'Register Now',
      ctaTo: 'https://digisaka.app/forms/seed-distribution',
      fields: {
        breadcrumb: 'Boss ng Bukid',
        alt: 'Boss ng Bukid. Ang magsasaka ang Boss ng kanyang bukid. LEADS kaagapay.',
      },
      structure: [
        studioPageBlock('boss-page', 'bossPage'),
      ],
    }),
    tips: studioPage({
      title: tipsIntro.title,
      summary: tipsIntro.text,
      fields: {
        explore: 'Explore Tips',
      },
      structure: [
        studioPageBlock('tips-heading', 'pageHeading'),
        studioPageBlock('tips-catalog', 'tipsCatalog'),
      ],
    }),
    tipDetail: studioPage({
      fields: {
        findTips: 'Find Tips for Your Crop',
        findTipsText: 'Search by problem, symptom, or farming concern.',
        searchPlaceholder: 'Search problem or keyword',
        related: 'related LEADS Agri products',
        empty: 'No matching products for this topic yet. Try another keyword.',
        otherTips: 'Other Kaagapay Tips',
        viewDetails: 'View details →',
      },
      structure: [
        studioPageBlock('tip-detail', 'tipDetail'),
      ],
    }),
    news: studioPage({
      title: newsIntro.title,
      summary: newsIntro.text,
      fields: {
        viewAll: 'View all news',
        readMore: 'Read more',
      },
      structure: [
        studioPageBlock('news-heading', 'pageHeading'),
        studioPageBlock('news-catalog', 'newsCatalog'),
      ],
    }),
    newsDetail: studioPage({
      fields: {
        back: 'Back to news',
        backTo: '/news',
      },
      structure: [
        studioPageBlock('news-detail', 'newsDetail'),
      ],
    }),
    about: studioPage({
      title: 'About LEADS Agri',
      summary: '30 Years of Growing Together',
      image: banners[1] || banners[0] || '',
      body: 'Every farm has unique needs. From choosing the right crop solution to managing challenges in the field, LEADS Agri helps Filipino farmers find practical information for every growing stage.',
      blocks: aboutStory.map(block => ({ ...block })),
      structure: [
        studioPageBlock('about-heading', 'pageHeading'),
        studioPageBlock('about-content', 'aboutContent'),
      ],
    }),
    contact: studioPage({
      title: 'Contact Us',
      summary: 'We\'re here to help.',
      fields: {
        fullName: 'Full Name',
        email: 'Email Address',
        mobile: 'Mobile Number',
        province: 'Province',
        city: 'City / Municipality',
        inquiryType: 'Inquiry type',
        topics: 'Product Information | Dealer Inquiry | Boss ng Bukid | Partnership | General Inquiry',
        message: 'Your Message',
        consent: 'I agree to the processing of my information for this inquiry.',
        submit: 'Submit Inquiry',
        success: 'Thank you. We received your inquiry.',
      },
      structure: [
        studioPageBlock('contact-heading', 'pageHeading'),
        studioPageBlock('contact-form', 'contactForm'),
      ],
    }),
    whereToBuy: studioPage({
      title: 'Where to Buy',
      summary: 'Find a LEADS Agri dealer near you.',
      fields: {
        region: 'Region',
        province: 'Province',
        city: 'City / Municipality',
        find: 'Find Dealers',
        clear: 'Clear Filters',
        notice: 'Select your location to find dealers.',
        empty: 'No dealers found in your selected location.',
        showing: 'Showing',
        results: 'dealers.',
      },
      structure: [
        studioPageBlock('dealer-heading', 'pageHeading'),
        studioPageBlock('dealer-finder', 'dealerFinder'),
      ],
    }),
    search: studioPage({
      title: 'Search results',
      summary: 'Search crops, products, and farming information.',
      fields: {
        placeholder: 'Search crops, products, and farming information.',
        search: 'Search',
        noResults: 'No matching results. Try another keyword.',
        viewDetails: 'View details →',
        filterAll: 'All',
        filterCrops: 'Crop Solutions',
        filterProducts: 'Products',
        filterSeeds: 'Hybrid Rice Seeds',
        filterTips: 'Kaagapay Tips',
        filterNews: 'News',
      },
      structure: [
        studioPageBlock('search-results', 'searchResults'),
      ],
    }),
    careers: studioPage({
      title: 'Careers',
      summary: 'Grow with the team that grows with Filipino farmers.',
      body: 'Career openings will be published here. For now, send your interest through the contact page and choose Partnership or a general inquiry.',
      ctaLabel: 'Contact Us',
      ctaTo: '/contact-us',
      structure: [
        studioPageBlock('careers-heading', 'pageHeading'),
        studioPageBlock('careers-content', 'careersContent'),
      ],
    }),
  },
})

const builtInPageRoutes = {
  home: '/',
  products: '/products',
  productDetail: '/products/frontier-200-od',
  cropJourney: '/solutions-by-crop/rice',
  hybrid: '/hybrid-rice-seeds',
  hybridDetail: '/hybrid-rice-seeds/jackpot-102',
  boss: '/boss-ng-bukid',
  tips: '/kaagapay-tips',
  tipDetail: '/kaagapay-tips/weeds-pests-diseases',
  news: '/news',
  newsDetail: '/news/bida-kasaka-dealers-day-brings-leads-agri-and-visayas-dealers-together',
  about: '/about-us',
  contact: '/contact-us',
  whereToBuy: '/where-to-buy',
  search: '/search?q=rice',
  careers: '/careers',
}

for (const [key, route] of Object.entries(builtInPageRoutes)) {
  if (siteFocus.enabled && !siteFocus.pages.includes(key)) {
    delete studio.pages[key]
    continue
  }
  if (studio.pages[key]) studio.pages[key].route = route
}

// Old overrides and drafts must obey the same visibility rules as new content.
function focusedPage(key: string, page: StudioPage) {
  const routes: Record<string, string> = builtInPageRoutes
  const structure = (page.structure ?? studio.pages[key]!.structure).filter(block => siteFocus.blocks.includes(block.type)
    && (key !== 'home' || block.id.startsWith('focus-')))
  const ids = new Set(structure.map(block => block.id))
  if (key === 'home') for (const name of siteFocus.home) ids.add('home-' + name)
  return {
    ...page, structure, custom: false, route: routes[key] || '/',
    shapes: page.shapes?.filter(shape => ids.has(shape.blockId)) || [],
  }
}

function visibleLinks(links: FooterLink[], header = false) {
  if (!siteFocus.enabled) return links
  const required = header ? siteFocus.menu.slice(0, -1) : siteFocus.menu
  const remaining = new Set(required.map(item => item.to))
  return [...links, ...required].filter(link => remaining.delete(link.to)).map(link => ({ ...link }))
}

function applyStudioSettings(value: StudioSettings) {
  if (value.theme) Object.assign(studio.theme, value.theme)
  if (value.header) {
    const navLinks = value.header.nav
    Object.assign(studio.header, value.header)
    if (Array.isArray(navLinks)) {
      studio.header.nav = visibleLinks(navLinks, true)
    }
    if (siteFocus.enabled && studio.header.ctaTo !== '/where-to-buy') {
      studio.header.ctaLabel = 'Where to Buy'
      studio.header.ctaTo = '/where-to-buy'
    }
  }
  if (value.footer) Object.assign(studio.footer, value.footer)
  if (value.textStyles) {
    for (const key of Object.keys(studio.textStyles)) delete studio.textStyles[key]
    for (const [key, style] of Object.entries(value.textStyles)) {
      studio.textStyles[key] = { ...style }
    }
  }
  if (value.pages) {
    for (const [key, page] of Object.entries(studio.pages)) {
      if (page.custom && !value.pages[key]) delete studio.pages[key]
    }
    for (const [key, page] of Object.entries(value.pages)) {
      if (!page || (siteFocus.enabled && (page.custom || !siteFocus.pages.includes(key)))) continue

      let target = studio.pages[key]
      if (!target) {
        target = studio.pages[key] = studioPage()
      }

      const currentFields = { ...target.fields }
      const visible = siteFocus.enabled ? focusedPage(key, page) : page
      Object.assign(target, visible)
      if (!visible.linkOverrides) delete target.linkOverrides
      target.shapes = Array.isArray(visible.shapes) ? visible.shapes : []
      target.fields = { ...currentFields, ...(page.fields || {}) }
      if (Array.isArray(page.blocks)) replaceArray(target.blocks, page.blocks)
    }
  }
}

const baseContent = clone({
  farmerVideos,
  slides,
  solutions,
  crops,
  seedsIntro,
  seeds,
  tipsIntro,
  tips,
  farmers,
  dealerIntro,
  newsIntro,
  newsCards,
  searchPlaceholder: searchPlaceholder.value,
  footerContent,
  products,
  catalogProducts,
  dealerRows,
  dealerList,
  builderLayout,
  studio,
})

/**
 * Restore the bundled content before applying a fresh API response. This keeps
 * SSR state request-safe and makes deleted overrides revert correctly.
 */
export function resetContentOverrides() {
  const base = clone(baseContent)

  replaceRecord(cropNotes, defaultNotes())
  replaceRecord(cropStages, structuredClone(siteContent.crops))
  replaceRecord(images, assetMap.assets)
  replaceArray(farmerVideos, base.farmerVideos)
  facebookReels.splice(0)
  manualReels.splice(0)
  replaceArray(builderLayout, base.builderLayout)
  replaceArray(slides, base.slides)
  Object.assign(solutions, base.solutions)
  replaceArray(crops, base.crops)
  Object.assign(seedsIntro, base.seedsIntro)
  replaceArray(seeds, base.seeds)
  Object.assign(tipsIntro, base.tipsIntro)
  replaceArray(tips, base.tips)
  Object.assign(farmers, base.farmers)
  Object.assign(dealerIntro, base.dealerIntro)
  Object.assign(newsIntro, base.newsIntro)
  replaceArray(newsCards, base.newsCards)
  searchPlaceholder.value = base.searchPlaceholder
  Object.assign(footerContent, base.footerContent)
  replaceArray(products, base.products)
  replaceArray(catalogProducts, base.catalogProducts)
  replaceArray(dealerRows, base.dealerRows)
  replaceArray(dealerList, base.dealerList)
  for (const key of Object.keys(articleOverrides)) delete articleOverrides[key]

  Object.assign(studio.theme, base.studio.theme)
  Object.assign(studio.header, {
    ...base.studio.header,
    nav: base.studio.header.nav.map((link: FooterLink) => ({ ...link })),
  })
  Object.assign(studio.footer, base.studio.footer)
  for (const key of Object.keys(studio.textStyles)) delete studio.textStyles[key]

  for (const key of Object.keys(studio.pages)) {
    if (!base.studio.pages[key]) delete studio.pages[key]
  }

  for (const [key, page] of Object.entries(base.studio.pages) as [string, StudioPage][]) {
    if (!studio.pages[key]) continue
    delete studio.pages[key].linkOverrides
    Object.assign(studio.pages[key], {
      ...page,
      fields: { ...page.fields },
      blocks: page.blocks.map(block => ({ ...block })),
      structure: page.structure.map(block => ({
        ...block,
        props: { ...block.props },
      })),
    })
  }
}

export interface HomepageSettings {
  solutions: { title: string, text: string }
  seeds: { title: string, text: string, cta: string }
  seedCards: CardItem[]
  tips: { title: string, text: string }
  farmers: { title: string, text: string }
  dealer: { title: string, text: string, cta: string }
  news: { title: string, text: string }
  searchPlaceholder: string
}

interface NewsSettings {
  cards: CardItem[]
  articles: NewsArticle[]
}

interface FooterSettings {
  about: string
  subscribe: string
  quickLinks: FooterLink[]
  socials: SocialLink[]
}

interface BuilderSettings {
  layout: string[]
}

interface ContentOverrides {
  builder?: BuilderSettings
  studio?: StudioSettings
  hero?: { slides: Slide[] }
  homepage?: HomepageSettings
  crops?: CardItem[]
  tips?: CardItem[]
  news?: NewsSettings
  products?: Row[]
  dealers?: Dealer[]
  footer?: FooterSettings
}

function replaceArray<T>(target: T[], source: T[]) {
  target.splice(0, target.length, ...source)
}

function replaceRecord<T>(target: Record<string, T>, source: Record<string, T>) {
  for (const key of Object.keys(target)) delete target[key]
  Object.assign(target, source)
}

export function applyContentOverrides(overrides: Record<string, unknown>) {
  if (Array.isArray(overrides.facebookReels)) replaceArray(facebookReels, overrides.facebookReels)
  if (Array.isArray(overrides.manualReels)) replaceArray(manualReels, overrides.manualReels)
  const refs = overrides.references as { assets?: Record<string, string>, stages?: Record<string, Row[]>, videos?: typeof farmerVideos } | undefined
  if (refs?.assets) replaceRecord(images, refs.assets)
  if (refs?.stages) replaceRecord(cropStages, refs.stages)
  // Existing seeds still point at screenshots. Upgrade only the original reels.
  if (refs?.videos) replaceArray(farmerVideos, refs.videos.map(video => {
    const original = baseContent.farmerVideos.find(item => item.href === video.href && item.imageKey === video.imageKey)
    return original && video.image.startsWith('/leads/Screenshot') ? { ...video, image: original.image } : video
  }))
  if (overrides.cropNotes) replaceRecord(cropNotes, overrides.cropNotes as CropNotes)
  const studioOverride = overrides.studio as ContentOverrides['studio']
  if (studioOverride) applyStudioSettings(studioOverride)

  // The saved layout can include IDs from the homepage draft.
  const builder = overrides.builder as ContentOverrides['builder']
  if (builder?.layout && Array.isArray(builder.layout)) applyBuilderLayout(builder.layout)
  else if (studioOverride?.pages?.home) applyBuilderLayout([...builderLayout])

  const hero = overrides.hero as ContentOverrides['hero']
  if (hero?.slides?.length) {
    const visible = hero.slides.filter(slide => visibleDestination(slide.to))
    if (visible.length) replaceArray(slides, visible.map((slide, index) => ({
      ...slide, image: slide.image ?? banners[index] ?? banners[0] ?? '',
    })))
  }
  pointStorySlide()

  const homepage = overrides.homepage as ContentOverrides['homepage']
  if (homepage) {
    if (!siteFocus.enabled) {
      if (homepage.solutions) Object.assign(solutions, homepage.solutions)
      if (homepage.seeds) Object.assign(seedsIntro, homepage.seeds)
      if (Array.isArray(homepage.seedCards)) replaceArray(seeds, homepage.seedCards)
      if (homepage.tips) Object.assign(tipsIntro, homepage.tips)
    }
    if (homepage.farmers) Object.assign(farmers, homepage.farmers)
    if (homepage.dealer) Object.assign(dealerIntro, homepage.dealer)
    if (homepage.news) Object.assign(newsIntro, homepage.news)
    if (typeof homepage.searchPlaceholder === 'string') {
      searchPlaceholder.value = homepage.searchPlaceholder
    }
  }

  if (!siteFocus.enabled && Array.isArray(overrides.crops)) replaceArray(crops, overrides.crops as CardItem[])
  if (!siteFocus.enabled && Array.isArray(overrides.tips)) replaceArray(tips, overrides.tips as CardItem[])

  const news = overrides.news as ContentOverrides['news']
  if (news) {
    if (Array.isArray(news.cards)) replaceArray(newsCards, news.cards.filter(card => visibleDestination(card.to)))
    if (Array.isArray(news.articles)) {
      for (const key of Object.keys(articleOverrides)) delete articleOverrides[key]
      for (const article of news.articles) {
        if (article.to && visibleDestination(article.to)) articleOverrides[article.to] = article
      }
    }
  }

  if (Array.isArray(overrides.products)) {
    const rows = (overrides.products as Row[]).filter(row => !siteFocus.enabled || /^\/products\/[\w-]+$/.test(row[16] || ''))
    const entries = catalogRows(rows)
    replaceArray(products, entries)
    replaceArray(catalogProducts, entries.filter(row => String(row[16] || '').startsWith('/')))
  }

  if (Array.isArray(overrides.dealers)) {
    const list = overrides.dealers as Dealer[]
    replaceArray(dealerList, list)
    replaceArray(dealerRows, list.map(dealer => [
      dealer.region,
      dealer.province,
      dealer.city,
      dealer.name,
      dealer.address,
      '',
    ]))
  }

  const footer = overrides.footer as ContentOverrides['footer']
  if (footer) {
    if (typeof footer.about === 'string') footerContent.about = footer.about
    if (typeof footer.subscribe === 'string') footerContent.subscribe = footer.subscribe
    if (Array.isArray(footer.quickLinks)) replaceArray(footerContent.quickLinks, visibleLinks(footer.quickLinks))
    if (Array.isArray(footer.socials)) replaceArray(footerContent.socials, footer.socials)
  }
}
