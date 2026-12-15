<script setup lang="ts">
import type { StudioDrag, StudioLayer } from '~/types/admin'
import { studioSelector } from '~/utils/studioStyles'
import {
  asset,
  banners,
  builderLayout,
  crops,
  dealerIntro,
  defaultBuilderLayout,
  farmers,
  farmerVideos,
  footerContent,
  homeBands,
  newsCards,
  newsIntro,
  searchPlaceholder,
  seeds,
  seedsIntro,
  slides as publishedSlides,
  solutions,
  studio,
  tips,
  tipsIntro,
  type FooterLink,
  type SocialLink,
  type StudioPageBlock,
  type StudioSettings,
  type StudioElementStyle,
  type StudioAdvanced,
  type StudioTextStyle,
  type StudioTheme,
} from '~/data/content'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: 'Site Studio | LEADS Agri Content Studio' })

interface StudioFieldDef {
  key: string
  label: string
  type?: 'text' | 'textarea' | 'image'
}

interface StudioPageSchema {
  key: string
  label: string
  route: string
  icon: string
  description: string
  fields: StudioFieldDef[]
  blocks?: boolean
  advancedTo?: string
  advancedLabel?: string
}

const pageTitle: StudioFieldDef = { key: '$title', label: 'Page title' }
const pageSummary: StudioFieldDef = { key: '$summary', label: 'Page summary', type: 'textarea' }
const pageBackground: StudioFieldDef = { key: '$backgroundImage', label: 'Page heading background', type: 'image' }
const pageImage: StudioFieldDef = { key: '$image', label: 'Page image', type: 'image' }
const pageBody: StudioFieldDef = { key: '$body', label: 'Page body', type: 'textarea' }
const pageCtaLabel: StudioFieldDef = { key: '$ctaLabel', label: 'Button text' }
const pageCtaTo: StudioFieldDef = { key: '$ctaTo', label: 'Button link' }

const pageSchemas: Record<string, StudioPageSchema> = {
  products: {
    key: 'products',
    label: 'Products page',
    route: '/products',
    icon: 'package',
    description: 'Catalog heading, filter labels, and card text.',
    advancedTo: '/admin/products',
    advancedLabel: 'Manage product records',
    fields: [
      pageTitle,
      pageSummary,
      pageBackground,
      { key: 'search', label: 'Search placeholder' },
      { key: 'allCrops', label: 'All crops label' },
      { key: 'allCategories', label: 'All categories label' },
      { key: 'allStages', label: 'All stages label' },
      { key: 'viewDetails', label: 'Card link label' },
      { key: 'noResults', label: 'Empty state' },
    ],
  },
  productDetail: {
    key: 'productDetail',
    label: 'Product detail',
    route: '/products/frontier-200-od',
    icon: 'package',
    description: 'Labels shown on every product detail page.',
    advancedTo: '/admin/products',
    advancedLabel: 'Manage product records',
    fields: [
      pageBackground,
      { key: 'overview', label: 'Overview heading' },
      { key: 'activeIngredient', label: 'Active ingredient label' },
      { key: 'sizes', label: 'Sizes label' },
      { key: 'buy', label: 'Where to buy label' },
      { key: 'buyTo', label: 'Where to buy link' },
      { key: 'packshot', label: 'Packshot placeholder' },
      { key: 'specCrop', label: 'Spec: Crop' },
      { key: 'specProduct', label: 'Spec: Product' },
      { key: 'specCategory', label: 'Spec: Category' },
      { key: 'specRegistration', label: 'Spec: Registration' },
      { key: 'specSizes', label: 'Spec: Available sizes' },
      { key: 'specMode', label: 'Spec: Mode of action' },
      { key: 'specMoa', label: 'Spec: MoA group' },
      { key: 'specActive', label: 'Spec: Active ingredient' },
      { key: 'specFormulation', label: 'Spec: Formulation' },
      { key: 'specDescription', label: 'Spec: Description' },
    ],
  },
  cropJourney: {
    key: 'cropJourney',
    label: 'Crop journey',
    route: '/solutions-by-crop/rice',
    icon: 'sprout',
    description: 'Copy shown on every crop solutions page.',
    fields: [
      pageBackground,
      { key: 'journeyTitle', label: 'Journey heading' },
      { key: 'journeyText', label: 'Journey intro', type: 'textarea' },
      { key: 'viewDetails', label: 'Product link label' },
    ],
  },
  hybrid: {
    key: 'hybrid',
    label: 'Hybrid Rice Seeds',
    route: '/hybrid-rice-seeds',
    icon: 'sprout',
    description: 'Seed variety landing page.',
    advancedTo: '/admin/homepage',
    advancedLabel: 'Edit seed cards',
    fields: [
      pageTitle,
      pageSummary,
      pageBackground,
      pageImage,
      { key: 'explore', label: 'Varieties heading' },
      { key: 'type', label: 'Card type label' },
      { key: 'viewDetails', label: 'Card link label' },
      { key: 'bannerAlt', label: 'Banner alt text' },
    ],
  },
  hybridDetail: {
    key: 'hybridDetail',
    label: 'Seed variety detail',
    route: '/hybrid-rice-seeds/jackpot-102',
    icon: 'sprout',
    description: 'Labels shown on every seed variety detail page.',
    advancedTo: '/admin/products',
    advancedLabel: 'Manage seed records',
    fields: [
      pageBackground,
      { key: 'overview', label: 'Overview heading' },
      { key: 'registration', label: 'Registration label' },
      { key: 'size', label: 'Pack size label' },
      { key: 'buy', label: 'Where to buy label' },
      { key: 'buyTo', label: 'Where to buy link' },
      { key: 'packshot', label: 'Packshot placeholder' },
      { key: 'summary', label: 'Page summary' },
      { key: 'specCrop', label: 'Spec: Crop' },
      { key: 'specProduct', label: 'Spec: Product' },
      { key: 'specCategory', label: 'Spec: Category' },
      { key: 'specRegistration', label: 'Spec: Registration' },
      { key: 'specSizes', label: 'Spec: Available sizes' },
      { key: 'specMode', label: 'Spec: Mode of action' },
      { key: 'specMoa', label: 'Spec: MoA group' },
      { key: 'specActive', label: 'Spec: Active ingredient' },
      { key: 'specFormulation', label: 'Spec: Formulation' },
      { key: 'specDescription', label: 'Spec: Description' },
    ],
  },
  boss: {
    key: 'boss',
    label: 'Boss ng Bukid',
    route: '/boss-ng-bukid',
    icon: 'users',
    description: 'Campaign artwork and registration link.',
    fields: [
      pageTitle,
      pageSummary,
      pageBackground,
      pageImage,
      pageCtaLabel,
      pageCtaTo,
      { key: 'breadcrumb', label: 'Breadcrumb label' },
      { key: 'alt', label: 'Image alt text' },
    ],
  },
  tips: {
    key: 'tips',
    label: 'Kaagapay Tips page',
    route: '/kaagapay-tips',
    icon: 'bulb',
    description: 'Knowledge center heading and intro.',
    advancedTo: '/admin/tips',
    advancedLabel: 'Edit tip cards',
    fields: [pageTitle, pageSummary, pageBackground],
  },
  tipDetail: {
    key: 'tipDetail',
    label: 'Tip detail',
    route: '/kaagapay-tips/weeds-pests-diseases',
    icon: 'bulb',
    description: 'Labels used on every tip article page.',
    fields: [
      pageBackground,
      { key: 'findTips', label: 'Related products heading' },
      { key: 'findTipsText', label: 'Related products intro', type: 'textarea' },
      { key: 'searchPlaceholder', label: 'Search placeholder' },
      { key: 'related', label: 'Related count label' },
      { key: 'empty', label: 'Empty state' },
      { key: 'otherTips', label: 'Other tips heading' },
      { key: 'viewDetails', label: 'Product link label' },
    ],
  },
  news: {
    key: 'news',
    label: 'News page',
    route: '/news',
    icon: 'news',
    description: 'News listing heading and intro.',
    advancedTo: '/admin/news',
    advancedLabel: 'Edit news cards & articles',
    fields: [
      pageTitle,
      pageSummary,
      pageBackground,
      { key: 'viewAll', label: 'View all text' },
      { key: 'readMore', label: 'Read more label' },
    ],
  },
  newsDetail: {
    key: 'newsDetail',
    label: 'News article',
    route: '/news/bida-kasaka-dealers-day-brings-leads-agri-and-visayas-dealers-together',
    icon: 'news',
    description: 'Labels shared by news article pages.',
    fields: [
      pageBackground,
      { key: 'back', label: 'Back link label' },
      { key: 'backTo', label: 'Back link destination' },
    ],
  },
  about: {
    key: 'about',
    label: 'About LEADS',
    route: '/about-us',
    icon: 'users',
    description: 'Company story, image, and story blocks.',
    blocks: true,
    fields: [
      pageTitle,
      pageSummary,
      pageBackground,
      pageImage,
      pageBody,
    ],
  },
  contact: {
    key: 'contact',
    label: 'Contact Us',
    route: '/contact-us',
    icon: 'mail',
    description: 'Contact form labels and confirmation copy.',
    fields: [
      pageTitle,
      pageSummary,
      pageBackground,
      { key: 'fullName', label: 'Full name label' },
      { key: 'email', label: 'Email label' },
      { key: 'mobile', label: 'Mobile label' },
      { key: 'province', label: 'Province label' },
      { key: 'city', label: 'City label' },
      { key: 'inquiryType', label: 'Inquiry type placeholder' },
      { key: 'topics', label: 'Inquiry topics' },
      { key: 'message', label: 'Message placeholder' },
      { key: 'consent', label: 'Consent text', type: 'textarea' },
      { key: 'submit', label: 'Submit button' },
      { key: 'success', label: 'Confirmation message', type: 'textarea' },
    ],
  },
  whereToBuy: {
    key: 'whereToBuy',
    label: 'Where to Buy',
    route: '/where-to-buy',
    icon: 'pin',
    description: 'Dealer finder labels and empty states.',
    advancedTo: '/admin/dealers',
    advancedLabel: 'Manage dealer records',
    fields: [
      pageTitle,
      pageSummary,
      pageBackground,
      { key: 'region', label: 'Region label' },
      { key: 'province', label: 'Province label' },
      { key: 'city', label: 'City label' },
      { key: 'find', label: 'Find dealers button' },
      { key: 'clear', label: 'Clear filters button' },
      { key: 'notice', label: 'Initial notice', type: 'textarea' },
      { key: 'empty', label: 'Empty state', type: 'textarea' },
      { key: 'showing', label: 'Results prefix' },
      { key: 'results', label: 'Results suffix' },
    ],
  },
  search: {
    key: 'search',
    label: 'Search page',
    route: '/search?q=rice',
    icon: 'search',
    description: 'Search results page labels.',
    fields: [
      pageTitle,
      pageSummary,
      pageBackground,
      { key: 'placeholder', label: 'Search placeholder' },
      { key: 'search', label: 'Search button' },
      { key: 'noResults', label: 'Empty state' },
      { key: 'viewDetails', label: 'Card link label' },
      { key: 'filterAll', label: 'Filter: All' },
      { key: 'filterCrops', label: 'Filter: Crop Solutions' },
      { key: 'filterProducts', label: 'Filter: Products' },
      { key: 'filterSeeds', label: 'Filter: Hybrid Rice Seeds' },
      { key: 'filterTips', label: 'Filter: Kaagapay Tips' },
      { key: 'filterNews', label: 'Filter: News' },
    ],
  },
  careers: {
    key: 'careers',
    label: 'Careers',
    route: '/careers',
    icon: 'users',
    description: 'Careers page copy and call to action.',
    fields: [
      pageTitle,
      pageSummary,
      pageBackground,
      pageBody,
      pageCtaLabel,
      pageCtaTo,
    ],
  },
}

const pageSchemaList = Object.values(pageSchemas)

const themeGroups = [
  { key: 'palette', label: 'Colors and backgrounds', description: 'Main colors and page background.', icon: 'sparkle' },
  { key: 'typography', label: 'Text style', description: 'Font, size, and spacing for all pages and links.', icon: 'text' },
  { key: 'header', label: 'Top bar and menu', description: 'Logo, menu links, and button.', icon: 'layout' },
  { key: 'footer', label: 'Bottom bar and links', description: 'Colors, logo, links, and social media.', icon: 'footer' },
  { key: 'bands', label: 'Section images', description: 'Background images for homepage sections.', icon: 'image' },
]

interface StudioBlockDefinition {
  type: string
  label: string
  description: string
  icon: string
  fields?: StudioFieldDef[]
  functional?: boolean
}

const genericBlocks: StudioBlockDefinition[] = [
  {
    type: 'pageHeading',
    label: 'Page title',
    description: 'The page title, summary, and image.',
    icon: 'layout',
  },
  {
    type: 'richText',
    label: 'Text and image',
    description: 'A text and image section with an optional button.',
    icon: 'image',
    fields: [
      { key: 'eyebrow', label: 'Small heading' },
      { key: 'title', label: 'Title' },
      { key: 'body', label: 'Text', type: 'textarea' },
      { key: 'image', label: 'Image', type: 'image' },
      { key: 'imageAlt', label: 'Image description' },
      { key: 'imagePosition', label: 'Image position' },
      { key: 'ctaLabel', label: 'Button text' },
      { key: 'ctaTo', label: 'Button link' },
    ],
  },
  {
    type: 'ctaBand',
    label: 'Message band',
    description: 'A color band with a title, short text, and button.',
    icon: 'sparkle',
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'text', label: 'Text', type: 'textarea' },
      { key: 'ctaLabel', label: 'Button text' },
      { key: 'ctaTo', label: 'Button link' },
      { key: 'backgroundImage', label: 'Background image', type: 'image' },
    ],
  },
  {
    type: 'imageBanner',
    label: 'Image banner',
    description: 'A full-width image with an optional link.',
    icon: 'image',
    fields: [
      { key: 'image', label: 'Image', type: 'image' },
      { key: 'alt', label: 'Image description' },
      { key: 'linkTo', label: 'Link' },
    ],
  },
]

const functionalBlocks: Record<string, StudioBlockDefinition[]> = {
  products: [{ type: 'productsCatalog', label: 'Product catalog', description: 'Search, filters, and the product grid.', icon: 'package', functional: true }],
  productDetail: [{ type: 'productDetail', label: 'Product detail', description: 'Product overview, specs, and where-to-buy action.', icon: 'package', functional: true }],
  hybrid: [{ type: 'hybridCatalog', label: 'Seed variety grid', description: 'Seed banner and variety cards.', icon: 'sprout', functional: true }],
  hybridDetail: [{ type: 'hybridDetail', label: 'Seed variety detail', description: 'Variety overview and specifications.', icon: 'sprout', functional: true }],
  cropJourney: [{ type: 'cropJourney', label: 'Crop journey', description: 'Stage-by-stage crop recommendations.', icon: 'sprout', functional: true }],
  boss: [{ type: 'bossPage', label: 'Boss ng Bukid artwork', description: 'Campaign banner and registration hotspot.', icon: 'users', functional: true }],
  tips: [{ type: 'tipsCatalog', label: 'Tips grid', description: 'Knowledge topic cards.', icon: 'bulb', functional: true }],
  tipDetail: [{ type: 'tipDetail', label: 'Tip article', description: 'Related products and other tips.', icon: 'bulb', functional: true }],
  news: [{ type: 'newsCatalog', label: 'News grid', description: 'Latest news cards.', icon: 'news', functional: true }],
  newsDetail: [{ type: 'newsDetail', label: 'News article', description: 'Full article text and back link.', icon: 'news', functional: true }],
  about: [{ type: 'aboutContent', label: 'About story', description: 'Company image, story text, and fallback text.', icon: 'users', functional: true }],
  contact: [{ type: 'contactForm', label: 'Contact form', description: 'Form fields, topics, consent, and message.', icon: 'mail', functional: true }],
  whereToBuy: [{ type: 'dealerFinder', label: 'Dealer finder', description: 'Region, province, and city filters with dealer results.', icon: 'pin', functional: true }],
  search: [{ type: 'searchResults', label: 'Search results', description: 'Search form, filters, and result cards.', icon: 'search', functional: true }],
  careers: [{ type: 'careersContent', label: 'Careers text', description: 'Careers text and contact button.', icon: 'users', functional: true }],
}

const blockDefinitions: Record<string, StudioBlockDefinition> = Object.fromEntries(
  [...genericBlocks, ...Object.values(functionalBlocks).flat()].map(block => [block.type, block]),
)

const homeBlockDefinitions: Record<string, { label: string, description: string, icon: string, key: string }> = {
  homeHero: { label: 'Main banner', description: 'The slides on the homepage.', icon: 'slides', key: 'hero' },
  homeSearch: { label: 'Search', description: 'Search help, suggestions, and popular searches.', icon: 'search', key: 'search' },
  homeSolutions: { label: 'Crop Solutions', description: 'The crop selection section.', icon: 'sprout', key: 'solutions' },
  homeSeeds: { label: 'Hybrid Rice Seeds', description: 'The seed variety section.', icon: 'package', key: 'seeds' },
  homeTips: { label: 'Kaagapay Tips', description: 'The knowledge cards section.', icon: 'bulb', key: 'tips' },
  homeDigisaka: { label: 'Digisaka banner', description: 'The full-width app image.', icon: 'sparkle', key: 'digisaka' },
  homeFarmers: { label: 'Real Farmers', description: 'Farmer stories and the Facebook carousel.', icon: 'users', key: 'farmers' },
  homeDealer: { label: 'Where to Buy', description: 'The dealer locator section.', icon: 'pin', key: 'dealer' },
  homeNews: { label: 'Latest News', description: 'The latest news cards.', icon: 'news', key: 'news' },
}

const defaultBlockProps: Record<string, Record<string, string>> = {
  pageHeading: {},
  richText: {
    eyebrow: '',
    title: 'New section',
    body: 'Add text here.',
    image: '/leads/rice.webp',
    imageAlt: '',
    imagePosition: 'right',
    ctaLabel: '',
    ctaTo: '',
  },
  ctaBand: {
    title: 'Ready to grow with LEADS Agri?',
    text: 'Add a short message here.',
    ctaLabel: 'Contact Us',
    ctaTo: '/contact-us',
    backgroundImage: '',
  },
  imageBanner: {
    image: '/leads/banner-1.webp',
    alt: 'LEADS Agri',
    linkTo: '',
  },
}

const structureTab = ref<'content' | 'structure'>('content')
const selectedStructureBlockId = ref<string | null>(null)
const draggingBlockIndex = ref<number | null>(null)
const dragOverBlockIndex = ref<number | null>(null)

const starterSections = genericBlocks.filter(block => block.type !== 'pageHeading')
function paletteForPage(key: string) {
  if (key === 'home') return starterSections
  return [...genericBlocks, ...(functionalBlocks[key] || [])]
}

function blockDefinition(type: string) {
  return blockDefinitions[type]
}

function blockLabel(type: string) {
  return blockDefinitions[type]?.label || type
}

function blockIcon(type: string) {
  return blockDefinitions[type]?.icon || 'layout'
}

const route = useRoute()
const requestedView = String(route.query.view || '')
const initialView = requestedView === 'home'
  || requestedView === 'theme'
  || Boolean(pageSchemas[requestedView])
  || Boolean(studio.pages[requestedView]?.custom)
  ? requestedView
  : 'home'
const activeView = ref(initialView)
const themeFocus = ref('palette')
const selectedKey = ref('hero')
const draggingIndex = ref<number | null>(null)
const dragOverIndex = ref<number | null>(null)
const endDropActive = ref(false)
const saving = ref(false)
const savedAt = ref<string | null>(null)
const { saveMany } = useAdminContent()
const { push } = useAdminToast()

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

const layout = ref<string[]>([...builderLayout])
const slides = ref(clone(publishedSlides))
const slideIndex = ref(0)
const currentSlide = computed(() => slides.value[slideIndex.value])
const homepage = ref({
  searchPlaceholder: searchPlaceholder.value,
  solutions: clone(solutions),
  seeds: clone(seedsIntro),
  tips: clone(tipsIntro),
  farmers: clone(farmers),
  dealer: clone(dealerIntro),
  news: clone(newsIntro),
})

const footer = ref({
  about: footerContent.about,
  subscribe: footerContent.subscribe,
  quickLinks: clone(footerContent.quickLinks) as FooterLink[],
  socials: clone(footerContent.socials) as SocialLink[],
})

const studioForm = ref({
  theme: clone(studio.theme),
  header: clone(studio.header),
  footer: clone(studio.footer),
  pages: clone(studio.pages),
  textStyles: clone(studio.textStyles),
})

const customPageSchemas = computed<StudioPageSchema[]>(() => Object.entries(studioForm.value.pages)
  .filter(([, page]) => page.custom)
  .map(([key, page]) => ({
    key,
    label: page.title || 'Untitled page',
    route: page.route,
    icon: 'layout',
    description: 'Custom page',
    fields: [pageTitle, pageSummary, pageBackground],
  })))

const allPageSchemas = computed(() => [...pageSchemaList, ...customPageSchemas.value])
const activeSchema = computed(() => allPageSchemas.value.find(schema => schema.key === activeView.value))
const activePage = computed(() => studioForm.value.pages[activeView.value] || null)
const onHome = computed(() => activeView.value === 'home')
const homeExtras = computed(() => new Map(studioForm.value.pages.home!.structure.map(block => [block.id, block] as const)))
const selectedHomeExtra = computed(() => homeExtras.value.get(selectedKey.value))
function setHomeProp(key: string, value: string) {
  if (selectedHomeExtra.value) selectedHomeExtra.value.props[key] = value
}
const activeStructure = computed<StudioPageBlock[]>(() => activePage.value?.structure || [])
const pageOrder = computed(() => onHome.value ? layout.value : activeStructure.value.map(block => block.id))
const selectedStructureBlock = computed(() => activeStructure.value.find(block => block.id === selectedStructureBlockId.value) || null)
const selectedBlockDefinition = computed(() => selectedStructureBlock.value ? blockDefinitions[selectedStructureBlock.value.type] : null)

function addStructureBlock(type: string, slot = pageOrder.value.length) {
  const page = activePage.value
  const definition = blockDefinitions[type]
  if (!page || !definition) return

  if (!page.structure) page.structure = []

  const block: StudioPageBlock = {
    id: `${type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    hidden: false,
    props: { ...(defaultBlockProps[type] || {}) },
  }

  if (onHome.value) layout.value.splice(slot, 0, block.id)
  page.structure.splice(slot, 0, block)
  selectedStructureBlockId.value = block.id
  structureTab.value = 'structure'
  if (previewOpen.value) focusBlockOnSite(block.id, block.type, true)
}

function removeStructureBlock(index: number) {
  const page = activePage.value
  if (!page?.structure) return
  const [removed] = page.structure.splice(index, 1)
  if (onHome.value && removed) layout.value = layout.value.filter(id => id !== removed.id)
  if (removed?.id === selectedStructureBlockId.value) {
    selectedStructureBlockId.value = null
  }
}

function toggleStructureBlock(block: StudioPageBlock) {
  block.hidden = !block.hidden
}

function moveStructureBlock(index: number, direction: number) {
  const page = activePage.value
  if (!page?.structure) return
  const target = index + direction
  if (target < 0 || target >= page.structure.length) return
  const [block] = page.structure.splice(index, 1)
  if (block) page.structure.splice(target, 0, block)
}

function startStructureDrag(index: number, event: DragEvent) {
  draggingBlockIndex.value = index
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(index))
  }
}

function dropStructureBlock(target: number) {
  const page = activePage.value
  const from = draggingBlockIndex.value
  if (!page?.structure || from === null) return

  const clamped = Math.min(Math.max(target, 0), page.structure.length)
  const adjusted = from < clamped ? clamped - 1 : clamped

  if (adjusted !== from) {
    const [block] = page.structure.splice(from, 1)
    if (block) page.structure.splice(adjusted, 0, block)
  }

  endStructureDrag()
}

function endStructureDrag() {
  draggingBlockIndex.value = null
  dragOverBlockIndex.value = null
}

function setBlockProp(key: string, value: string) {
  if (!selectedStructureBlock.value) return
  selectedStructureBlock.value.props[key] = value
}

watch(activeView, () => {
  structureTab.value = 'content'
  selectedStructureBlockId.value = null
})

function previewCopy(key: string) {
  switch (key) {
    case 'solutions': return homepage.value.solutions
    case 'seeds': return homepage.value.seeds
    case 'tips': return homepage.value.tips
    case 'farmers': return homepage.value.farmers
    case 'dealer': return homepage.value.dealer
    case 'news': return homepage.value.news
    case 'digisaka': return { title: 'More farming information at Digisaka', text: 'Weather updates, farm advisories, and practical guides in one app.' }
    default: return { title: '', text: '' }
  }
}

const sectionMeta = Object.fromEntries(Object.values(homeBlockDefinitions).map(item => [item.key, item]))

const selected = computed(() => {
  if (selectedKey.value === 'footer') {
    return {
      key: 'footer',
      label: 'Bottom bar',
      description: 'Shared text and newsletter at the bottom of every page.',
      icon: 'footer',
    }
  }
  const extra = homeExtras.value.get(selectedKey.value)
  if (extra) return blockDefinition(extra.type) || homeBlockDefinitions.homeSearch
  return sectionMeta[selectedKey.value] || homeBlockDefinitions.homeSearch
})

function snapshot() {
  return JSON.stringify({
    layout: layout.value,
    slides: slides.value,
    homepage: homepage.value,
    footer: footer.value,
    studio: studioForm.value,
  })
}

const baseline = ref(snapshot())
const dirty = computed(() => snapshot() !== baseline.value)

const history = ref<string[]>([baseline.value])
const historyIndex = ref(0)
const panel = ref<'sections' | 'theme' | null>(null)
let historyTimer: ReturnType<typeof setTimeout> | undefined
let editingField: Element | null = null
let suppressHistory = false

const pendingEdit = computed(() => snapshot() !== history.value[historyIndex.value])
const canUndo = computed(() => historyIndex.value > 0 || pendingEdit.value)
const canRedo = computed(() => !pendingEdit.value && historyIndex.value < history.value.length - 1)

function pushHistory(state: string) {
  if (suppressHistory) return
  if (history.value[historyIndex.value] === state) return

  history.value = history.value.slice(0, historyIndex.value + 1)
  history.value.push(state)
  if (history.value.length > 100) history.value.shift()
  historyIndex.value = history.value.length - 1
}

watch(snapshot, (state, previous) => {
  if (suppressHistory) return
  // Group typing in a single field. Keep each drag, button or menu choice
  // separate so Undo always reverses one visual change.
  const field = document.activeElement?.closest('textarea, input:not([type=checkbox]):not([type=radio])') || null
  if (historyTimer) clearTimeout(historyTimer)
  if (editingField && editingField !== field) pushHistory(previous)
  editingField = field
  if (!field) return pushHistory(state)
  historyTimer = setTimeout(() => {
    editingField = null
    pushHistory(state)
  }, 450)
})

function restoreHistory(state: string) {
  editingField = null
  suppressHistory = true
  const data = JSON.parse(state) as {
    layout: string[]
    slides: typeof slides.value
    homepage: typeof homepage.value
    footer: typeof footer.value
    studio: typeof studioForm.value
  }

  layout.value = data.layout
  slides.value = data.slides
  homepage.value = data.homepage
  footer.value = data.footer
  studioForm.value = data.studio
  closeInspectToolkit()

  if (!studioForm.value.pages[activeView.value] && activeView.value !== 'theme') {
    activeView.value = 'home'
    if (previewOpen.value) refreshPreview()
  }
  nextTick(() => { suppressHistory = false })
}

function undo() {
  if (!canUndo.value) return
  if (historyTimer) clearTimeout(historyTimer)
  if (pendingEdit.value) pushHistory(snapshot())
  historyIndex.value -= 1
  restoreHistory(history.value[historyIndex.value])
}

function redo() {
  if (!canRedo.value) return
  if (historyTimer) clearTimeout(historyTimer)
  historyIndex.value += 1
  restoreHistory(history.value[historyIndex.value])
}

function duplicateStructureBlock(block: StudioPageBlock) {
  const page = activePage.value
  if (!page?.structure) return
  const index = page.structure.indexOf(block)
  if (index < 0) return

  const copy: StudioPageBlock = {
    id: `${block.type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    type: block.type,
    hidden: false,
    props: clone(block.props),
  }

  page.structure.splice(index + 1, 0, copy)
  if (onHome.value) layout.value.splice(layout.value.indexOf(block.id) + 1, 0, copy.id)
  selectedStructureBlockId.value = copy.id
}

function duplicateInspectBlock() {
  if (!inspectBlock.value) return
  duplicateStructureBlock(inspectBlock.value)
  closeInspectToolkit()
}

function onStudioKeydown(event: KeyboardEvent) {
  if (newPageOpen.value || document.querySelector('.admin-image-gallery-backdrop')) return
  if (event.key === 'Escape' && tourOpen.value) {
    dismissTour()
    return
  }
  if (event.key === 'Escape' && (inspectTarget.value || panel.value)) {
    closeInspectToolkit()
    panel.value = null
    return
  }
  const target = event.target as HTMLElement | null
  if (target?.closest('input, textarea, select, [contenteditable="true"]')) return

  const mod = event.ctrlKey || event.metaKey
  if (mod && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    if (event.shiftKey) redo()
    else undo()
    return
  }
  if (mod && event.key.toLowerCase() === 'y') {
    event.preventDefault()
    redo()
    return
  }
  if (mod && event.key.toLowerCase() === 's') {
    event.preventDefault()
    publish()
    return
  }
}

function pageValue(key: string) {
  const page = activePage.value
  if (!page) return ''

  switch (key) {
    case '$title': return page.title
    case '$summary': return page.summary
    case '$backgroundImage': return page.backgroundImage
    case '$image': return page.image
    case '$body': return page.body
    case '$ctaLabel': return page.ctaLabel
    case '$ctaTo': return page.ctaTo
    default: return page.fields[key] || ''
  }
}

function setPageValue(key: string, value: string) {
  const page = activePage.value
  if (!page) return

  switch (key) {
    case '$title': page.title = value; break
    case '$summary': page.summary = value; break
    case '$backgroundImage': page.backgroundImage = value; break
    case '$image': page.image = value; break
    case '$body': page.body = value; break
    case '$ctaLabel': page.ctaLabel = value; break
    case '$ctaTo': page.ctaTo = value; break
    default: page.fields[key] = value
  }
}

const pageFields = computed(() => (activeSchema.value?.fields || []).filter(field =>
  field.key !== '$body' || !activeSchema.value?.blocks || !activePage.value?.blocks.length,
))
const pageFieldValues = computed(() => Object.fromEntries(pageFields.value.map(field => [field.key, pageValue(field.key)])))
const sectionFields = computed(() => {
  if (!activeStructure.value.some(block => block.type === 'pageHeading')) return pageFields.value
  return pageFields.value.filter(field => !['$title', '$summary', '$backgroundImage'].includes(field.key))
})

const previewNav = computed(() => studioForm.value.header.nav)

const linkDestinations = useAdminDestinations(undefined, () => studioForm.value.pages)

const previewOpen = ref(!route.query.view)
const previewLoading = ref(!route.query.view)
const previewReady = ref(false)
const previewMounted = ref(false)
const previewStalled = ref(false)
const studioClosing = ref(false)
const tourOpen = ref(false)
const tourKey = 'leads:studio-guide-seen'
function dismissTour() {
  if (!tourOpen.value) return
  tourOpen.value = false
  try { localStorage.setItem(tourKey, '1') } catch { /* Storage is optional. */ }
}
const previewDevice = ref<'desktop' | 'tablet' | 'mobile'>('desktop')
const previewSrc = ref('')
const previewNonce = ref(0)
const previewFrame = ref<HTMLIFrameElement | null>(null)
let previewTimer: ReturnType<typeof setTimeout> | undefined
let previewStallTimer: ReturnType<typeof setTimeout> | undefined

const previewDevices = [
  { key: 'desktop', label: 'Desktop' },
  { key: 'tablet', label: 'Tablet' },
  { key: 'mobile', label: 'Mobile' },
] as const

const previewRoutes = computed(() => [
  { label: 'Homepage', route: '/' },
  ...allPageSchemas.value.map(page => ({ label: page.label, route: page.route })),
])

const previewRoute = computed({
  get: () => activeSchema.value?.route || '/',
  set(route: string) {
    activeView.value = allPageSchemas.value.find(page => page.route === route)?.key || 'home'
    refreshPreview()
  },
})

interface InspectTarget {
  kind: 'block' | 'global'
  global?: string
  pageKey: string
  blockId: string
  blockType: string
  text?: string
  isImage?: boolean
  canFrameText?: boolean
  tag?: string
  textKey?: string
  textStyle?: StudioTextStyle
  slide?: number
}

const inspectMode = ref(true)
const inspectTarget = ref<InspectTarget | null>(null)
const inspectToolkit = ref<HTMLElement | null>(null)
const inspector = ref<'content' | 'adjust' | 'advance' | null>(null)
const previousInspector = ref<'content' | 'adjust'>('content')
const draggedShape = ref<StudioAdvanced['shape']>()
const scope = ref<'section' | 'part'>('section')
const marginMode = ref(false)
const boxControls = useTemplateRef('boxControls')
const selectionVisible = computed(() => inspectMode.value && inspectTarget.value && !previewLoading.value)
const sectionKey = computed(() => {
  const target = inspectTarget.value
  if (!target) return ''
  return target.kind + '::' + (target.global || target.blockId) + '::'
})
const partKey = computed(() => {
  const key = inspectTarget.value?.textKey
  return key && key !== sectionKey.value ? key : ''
})
const styleKey = computed(() => scope.value === 'part' && partKey.value ? partKey.value : sectionKey.value)
const elementStyle = computed<StudioElementStyle>(() => studioForm.value.textStyles[styleKey.value] || {})

function changeAppearance(patch?: StudioElementStyle) {
  if (!styleKey.value) return
  const next: StudioElementStyle = patch ? { ...elementStyle.value, ...patch } : {}
  if (!next.advanced) delete next.advanced
  if (!next.offset || (!next.offset.x && !next.offset.y)) delete next.offset
  for (const key of ['margins', 'height', 'width'] as const) {
    if (next[key] == null) delete next[key]
  }
  if (Object.keys(next).length) studioForm.value.textStyles[styleKey.value] = next
  else delete studioForm.value.textStyles[styleKey.value]
}
function openAdvance(from: 'adjust' | 'content') {
  previousInspector.value = from
  marginMode.value = false
  inspector.value = 'advance'
}

function changeAdvanced(patch?: StudioAdvanced) {
  const next: StudioAdvanced = patch ? { ...elementStyle.value.advanced, ...patch } : {}
  if (!next.shape) {
    delete next.fill
    delete next.fit
    delete next.focalPoint
  }
  if (!next.entrance) delete next.repeat
  if (!next.entrance && !next.hover) delete next.speed
  for (const key of ['opacity', 'brightness', 'contrast', 'saturation'] as const) {
    if (next[key] === 100) delete next[key]
  }
  if (next.speed === 'normal') delete next.speed
  if (next.fit === 'cover') delete next.fit
  if (next.fill === 'primary') delete next.fill
  if (next.focalPoint === 4) delete next.focalPoint
  if (!next.blur) delete next.blur
  for (const key of Object.keys(next) as (keyof StudioAdvanced)[]) {
    if (next[key] === undefined || next[key] === false || next[key] === '') delete next[key]
  }
  changeAppearance({ advanced: Object.keys(next).length ? next : undefined })
}

function dropShape() {
  if (draggedShape.value && inspector.value === 'advance') changeAdvanced({ shape: draggedShape.value })
  draggedShape.value = undefined
}

function toggleMargins() {
  if (inspector.value !== 'adjust') inspector.value = null
  marginMode.value = !marginMode.value
}

function toggleInspector(next: 'content' | 'adjust') {
  if (next === 'content') marginMode.value = false
  inspector.value = inspector.value === next ? null : next
}

const inspectPage = computed(() => {
  const key = inspectTarget.value?.pageKey
  return key ? studioForm.value.pages[key] || null : null
})

const inspectBlock = computed(() => {
  const target = inspectTarget.value
  if (!target?.blockId || !inspectPage.value) return null
  return inspectPage.value.structure.find(block => block.id === target.blockId) || null
})

const inspectDefinition = computed(() => inspectBlock.value ? blockDefinitions[inspectBlock.value.type] : null)
const inspectFields = computed(() => inspectDefinition.value?.fields || [])
const inspectHomeDefinition = computed(() => {
  const target = inspectTarget.value
  return target?.pageKey === 'home' ? homeBlockDefinitions[target.blockType] || null : null
})
const inspectBlockIndex = computed(() => {
  if (!inspectBlock.value || !inspectPage.value) return -1
  return inspectPage.value.structure.indexOf(inspectBlock.value)
})

const inspectTitle = computed(() => {
  const target = inspectTarget.value
  if (!target) return ''
  if (target.kind === 'global') return target.global === 'header' ? 'Top bar' : 'Bottom bar'
  return inspectHomeDefinition.value?.label || inspectDefinition.value?.label || 'Page section'
})

const inspectSubtitle = computed(() => {
  const target = inspectTarget.value
  if (!target) return ''
  if (target.kind === 'global') return 'All pages'
  if (inspectHomeDefinition.value) return 'Homepage'
  if (target.isImage) return 'Image'
  return inspectPage.value?.title || target.text || 'Page section'
})

const inspectIcon = computed(() => {
  const target = inspectTarget.value
  if (!target) return 'layout'
  if (target.kind === 'global') return target.global === 'header' ? 'layout' : 'footer'
  if (target.isImage) return 'image'
  return inspectHomeDefinition.value?.icon || inspectDefinition.value?.icon || 'layout'
})

const inspectOpenLabel = computed(() => {
  if (inspectTarget.value?.blockType === 'homeDigisaka') return 'All section images'
  if (inspectHomeDefinition.value) return 'Open homepage editor'
  if (inspectTarget.value?.kind === 'global') return 'Open full editor'
  return 'Open full editor'
})

const partLabel = computed(() => {
  if (inspectTarget.value?.isImage) return 'Image'
  const tag = inspectTarget.value?.tag || ''
  if (/^h[1-6]$/.test(tag)) return 'Heading'
  if (tag === 'a') return 'Link'
  if (tag === 'button') return 'Button'
  return inspectTarget.value?.text ? 'Text' : 'Item'
})
const partText = computed(() => {
  const target = inspectTarget.value
  if (scope.value !== 'part' || !target?.text || target.isImage) return undefined
  return { ...target.textStyle, ...elementStyle.value }
})

const layerRows = computed<StudioLayer[]>(() => {
  const section = (block: StudioPageBlock, index: number): StudioLayer => ({
    id: block.id,
    type: block.type,
    index,
    label: blockLabel(block.type),
    thumbnail: String(block.props.image || block.props.backgroundImage
      || (block.type === 'pageHeading' && activePage.value?.backgroundImage) || ''),
    icon: blockIcon(block.type),
    hidden: block.hidden,
  })
  if (!onHome.value) return activeStructure.value.map(section)

  const images: Record<string, string | undefined> = {
    hero: slides.value[0]?.image || banners[0], solutions: crops[0]?.image, seeds: seeds[0]?.image,
    tips: tips[0]?.image, digisaka: studioForm.value.theme.digisakaBand,
    farmers: farmerVideos[0]?.image, dealer: asset('map'), news: newsCards[0]?.image,
  }
  const rows = Object.entries(homeBlockDefinitions).map(([type, item]) => ({
    type, id: 'home-' + item.key, icon: item.icon, label: item.label,
    thumbnail: images[item.key],
    index: layout.value.indexOf(item.key),
  }))
  const extras = activeStructure.value.map(block => section(block, layout.value.indexOf(block.id)))
  return [...rows, ...extras].sort((a, b) => a.index - b.index)
})

function moveLayer(from: number, to: number) {
  if (from === to) return
  if (onHome.value) move(from, to - from)
  else moveStructureBlock(from, to - from)
}

function toggleLayer(id: string) {
  const block = activeStructure.value.find(item => item.id === id)
  if (block) toggleStructureBlock(block)
}

const {
  drag, marker, startDrag: startVisualDrag, endDrag: endVisualDrag, dragOver, drop, trackSection, dropSection,
} = useStudioDrag(previewFrame, layerRows, (item, slot) => {
  if (item.kind === 'theme') Object.assign(studioForm.value.theme, item.values)
  else if (item.kind === 'add') addStructureBlock(item.type, slot)
  else moveLayer(item.index, slot > item.index ? slot - 1 : slot)
})

function dragTheme(event: DragEvent, label: string, values: Partial<StudioTheme>) {
  startVisualDrag(event, { kind: 'theme', label, values })
}

function togglePanel(name: 'sections' | 'theme') {
  dismissTour()
  closeInspectToolkit()
  panel.value = panel.value === name ? null : name
}

function showGuide() {
  panel.value = null
  closeInspectToolkit()
  tourOpen.value = true
}

function selectSlide(index: number) {
  slideIndex.value = index
  previewFrame.value?.contentWindow?.postMessage({ type: 'leads:slide', index }, window.location.origin)
}

function openNewPageFromStudio() {
  dismissTour()
  panel.value = null
  closeInspectToolkit()
  openNewPage()
}

function openAdvancedEditor(path: string) {
  return navigateTo(path)
}

function selectTarget(target: InspectTarget, edit = false) {
  marginMode.value = false
  inspector.value = edit ? 'content' : null
  dismissTour()
  panel.value = null
  if (target.blockType === 'homeHero') selectSlide(target.slide ?? 0)
  if (target.pageKey && studioForm.value.pages[target.pageKey]) {
    activeView.value = target.pageKey
  }
  inspectTarget.value = target
  scope.value = partKey.value ? 'part' : 'section'
}

function focusBlockOnSite(blockId: string, blockType: string, added = false) {
  // A hidden section has no on-page controls. Open its settings directly.
  const hidden = activeStructure.value.some(block => block.id === blockId && block.hidden)
  inspectMode.value = true
  selectTarget({ kind: 'block', pageKey: activeView.value, blockId, blockType }, added || hidden)
  nextTick(() => {
    if (inspectTarget.value?.blockId !== blockId) return
    if (previewTimer) sendPreviewDraft()
    previewFrame.value?.contentWindow?.postMessage({ type: 'leads:focus-block', blockId }, window.location.origin)
  })
}

watch(inspectToolkit, element => element?.focus({ preventScroll: true }), { flush: 'post' })

// Docking a panel can change the site's responsive layout. Keep the current
// target in view without snapping back when the editor scrolls intentionally.
function revealSelection() {
  const doc = previewFrame.value?.contentDocument
  const selector = studioSelector(styleKey.value)
  if (!doc || !selector) return
  const target = doc.querySelector(selector)
  if (!target) return
  const rect = target.getBoundingClientRect()
  if (target.closest('header')) return
  const top = doc.querySelector('header')?.getBoundingClientRect().bottom || 0
  const bottom = doc.documentElement.clientHeight
  const fits = rect.height <= bottom - top
  if (rect.top >= bottom || rect.bottom <= top || (fits && (rect.top < top || rect.bottom > bottom))) {
    doc.defaultView?.scrollBy({ top: (rect.top + rect.bottom - top - bottom) / 2, behavior: 'instant' })
  }
}
watch([inspector, styleKey], revealSelection, { flush: 'post' })
watch(previewFrame, (frame, _, onCleanup) => {
  if (!frame) return
  const observer = new ResizeObserver(revealSelection)
  observer.observe(frame)
  onCleanup(() => observer.disconnect())
}, { flush: 'post' })

function setInspectBlockProp(key: string, value: string) {
  if (inspectBlock.value) inspectBlock.value.props[key] = value
}

function closeInspectToolkit() {
  inspector.value = null
  inspectTarget.value = null
  previewFrame.value?.contentWindow?.postMessage({ type: 'leads:clear-active' }, window.location.origin)
}

const activeIndex = computed(() => layerRows.value.find(row => row.id === inspectTarget.value?.blockId)?.index ?? -1)
let revealAfterMove = false
function moveSelection(direction?: number) {
  const index = activeIndex.value
  if (index < 0) return
  const before = pageOrder.value[index]
  if (direction === undefined) dropSection(index)
  else moveLayer(index, index + direction)
  revealAfterMove = pageOrder.value[index] !== before
}

function toggleInspectBlock() {
  if (!inspectBlock.value) return
  toggleStructureBlock(inspectBlock.value)
  closeInspectToolkit()
}

function removeInspectBlock() {
  if (inspectBlockIndex.value < 0) return
  removeStructureBlock(inspectBlockIndex.value)
  closeInspectToolkit()
}

async function openInspectInEditor() {
  const target = inspectTarget.value
  if (!target) return

  if (target.kind === 'block' && target.pageKey === 'home' && !inspectHomeDefinition.value) {
    selectedKey.value = target.blockId
    closePreview()
    return
  }
  if (target.pageKey === 'home' && inspectHomeDefinition.value) {
    if (target.blockType === 'homeDigisaka') {
      activeView.value = 'theme'
      await nextTick()
      themeFocus.value = 'bands'
    }
    else {
      activeView.value = 'home'
      await nextTick()
      selectedKey.value = inspectHomeDefinition.value.key
    }

    previewOpen.value = false
    closeInspectToolkit()
    return
  }

  if (target.kind === 'global') {
    activeView.value = 'theme'
    await nextTick()
    themeFocus.value = target.global === 'header' ? 'header' : 'footer'
  }
  else if (target.pageKey) {
    activeView.value = target.pageKey
    await nextTick()
    selectedStructureBlockId.value = target.blockId || null
    structureTab.value = target.blockType === 'pageHeading' || inspectDefinition.value?.functional
      ? 'content'
      : 'structure'
  }

  previewOpen.value = false
  previewMounted.value = false
  closeInspectToolkit()
}

function sendInspectMode() {
  previewFrame.value?.contentWindow?.postMessage({
    type: 'leads:inspect-mode',
    enabled: inspectMode.value,
  }, window.location.origin)
}

const newPageOpen = ref(false)
const newPageDialog = ref<HTMLDialogElement | null>(null)
watch(newPageDialog, dialog => dialog?.showModal(), { flush: 'post' })
const newPageTitle = ref('')
const newPageError = ref('')
const newPageSection = ref('richText')
const addToMenu = ref(false)
const newPageAddress = computed(() => {
  const slug = newPageTitle.value.normalize('NFKD').toLowerCase()
    .replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return slug ? '/' + slug : ''
})

function openNewPage() {
  newPageTitle.value = ''
  newPageError.value = ''
  newPageSection.value = 'richText'
  addToMenu.value = false
  newPageOpen.value = true
}

function closeNewPage() {
  newPageDialog.value?.close()
  newPageOpen.value = false
}

async function createCustomPage() {
  const title = newPageTitle.value.trim()
  const route = newPageAddress.value

  if (!title) {
    newPageError.value = 'Give the page a title.'
    return
  }
  if (!route) {
    newPageError.value = 'Use a title with letters or numbers.'
    return
  }

  const reservedPrefixes = [
    '/admin', '/api', '/products', '/news', '/kaagapay-tips',
    '/hybrid-rice-seeds', '/solutions-by-crop',
  ]
  if (reservedPrefixes.some(prefix => route === prefix || route.startsWith(`${prefix}/`))) {
    newPageError.value = 'This title makes an address that is already in use. Use another title.'
    return
  }
  if (allPageSchemas.value.some(schema => schema.route.split('?')[0] === route)) {
    newPageError.value = 'This title makes an address that is already in use. Use another title.'
    return
  }

  let key = `custom-${route.slice(1)}`
  if (studioForm.value.pages[key]) key = `${key}-${Date.now().toString(36)}`

  const headingId = `${key}-heading`
  const introId = `${key}-intro`

  studioForm.value.pages[key] = {
    title,
    summary: '',
    backgroundImage: '',
    image: '',
    body: '',
    ctaLabel: '',
    ctaTo: '',
    fields: {},
    blocks: [],
    route,
    custom: true,
    structure: [
      { id: headingId, type: 'pageHeading', hidden: false, props: {} },
      {
        id: introId,
        type: newPageSection.value,
        hidden: false,
        props: { ...defaultBlockProps[newPageSection.value] },
      },
    ],
  }

  if (addToMenu.value) studioForm.value.header.nav.push({ label: title, to: route })
  activeView.value = key
  await nextTick()
  structureTab.value = 'structure'
  selectedStructureBlockId.value = introId
  closeNewPage()
  panel.value = null

  if (previewOpen.value) {
    inspectMode.value = true
    refreshPreview()
  }
  else push('Draft page created. Select Publish to show the page.', 'info')
}

function deleteCustomPage() {
  const page = activePage.value
  if (!page?.custom) return
  if (!window.confirm(`Delete “${page.title}” and its menu and footer links? Select Publish to update the website.`)) return

  studioForm.value.header.nav = studioForm.value.header.nav.filter(link => link.to !== page.route)
  footer.value.quickLinks = footer.value.quickLinks.filter(link => link.to !== page.route)
  delete studioForm.value.pages[activeView.value]
  activeView.value = 'home'
  selectedStructureBlockId.value = null
  panel.value = null

  if (previewOpen.value) refreshPreview()

  push('Page removed from the draft. Select Publish to remove the page from the website.', 'info')
}

function buildStudioPayload(): StudioSettings {
  return {
    theme: clone(studioForm.value.theme),
    header: clone(studioForm.value.header),
    footer: clone(studioForm.value.footer),
    pages: clone(studioForm.value.pages),
    textStyles: clone(studioForm.value.textStyles),
  }
}

function buildDraftPayload() {
  return {
    builder: { layout: [...layout.value] },
    hero: { slides: clone(slides.value) },
    homepage: {
      ...clone(homepage.value),
      seedCards: clone(seeds),
    },
    footer: {
      about: footer.value.about,
      subscribe: footer.value.subscribe,
      quickLinks: clone(footer.value.quickLinks),
      socials: clone(footer.value.socials),
    },
    studio: buildStudioPayload(),
  }
}

// Update the iframe URL only on explicit navigation. Following a link inside
// the frame should update the editor's selection without reloading the page.
function buildPreviewSrc() {
  const [path, query = ''] = previewRoute.value.split('?')
  const params = new URLSearchParams(query)
  params.set('studioPreview', '1')
  params.set('studioNonce', String(previewNonce.value))
  if (activePage.value?.custom) params.set('previewPage', activeView.value)
  return `${path}?${params.toString()}`
}

function storePreviewDraft() {
  if (!import.meta.client) return
  sessionStorage.setItem('leads:studio-preview', JSON.stringify(buildDraftPayload()))
}

function sendPreviewDraft() {
  if (previewTimer) clearTimeout(previewTimer)
  previewTimer = undefined
  if (!previewOpen.value || !previewReady.value) return
  previewFrame.value?.contentWindow?.postMessage({
    type: 'leads:preview',
    payload: buildDraftPayload(),
  }, window.location.origin)
}

function openPreview() {
  refreshPreview()
  previewMounted.value = true
  previewOpen.value = true
}

function closePreview() {
  previewOpen.value = false
  previewReady.value = false
  previewMounted.value = false
  previewStalled.value = false
  if (previewStallTimer) clearTimeout(previewStallTimer)
  closeInspectToolkit()
}

function confirmLeave() {
  return !dirty.value || window.confirm('If you leave, you will lose the draft. Leave the editor?')
}

// The exit animation starts after confirmation. Other links and browser
// navigation must ask before the current draft is discarded, too.
onBeforeRouteLeave(() => studioClosing.value || confirmLeave())

function warnBeforeUnload(event: BeforeUnloadEvent) {
  event.preventDefault()
  event.returnValue = true
}

watch(dirty, (hasChanges, _, onCleanup) => {
  if (!hasChanges || !import.meta.client) return
  window.addEventListener('beforeunload', warnBeforeUnload)
  onCleanup(() => window.removeEventListener('beforeunload', warnBeforeUnload))
})

function leaveStudio() {
  if (studioClosing.value) return
  if (!confirmLeave()) return
  studioClosing.value = true
  setTimeout(() => navigateTo('/admin'), 220)
}

function refreshPreview() {
  endVisualDrag()
  closeInspectToolkit()
  if (previewStallTimer) clearTimeout(previewStallTimer)
  storePreviewDraft()
  previewReady.value = false
  previewStalled.value = false
  previewLoading.value = true
  previewNonce.value += 1
  previewSrc.value = buildPreviewSrc()
}

function onPreviewMessage(event: MessageEvent) {
  if (event.origin !== window.location.origin || event.source !== previewFrame.value?.contentWindow) return
  const data = event.data as { type?: string, nonce?: string, pageKey?: string, payload?: InspectTarget } | null
  if (!data || (data.nonce || '') !== String(previewNonce.value)) return

  if (data.type === 'leads:preview-page' && data.pageKey && studioForm.value.pages[data.pageKey]) {
    if (activeView.value === data.pageKey) return
    closeInspectToolkit()
    activeView.value = data.pageKey
  }
  if (data.type === 'leads:preview-ready') {
    previewReady.value = true
    sendPreviewDraft()
    sendInspectMode()
  }
  if (data.type === 'leads:preview-applied') {
    if (revealAfterMove || inspector.value === 'advance') {
      revealAfterMove = false
      requestAnimationFrame(revealSelection)
    }
    previewLoading.value = false
    previewStalled.value = false
    if (previewStallTimer) clearTimeout(previewStallTimer)
  }
  if (data.type === 'leads:inspect' && data.payload && inspectMode.value) {
    selectTarget(data.payload)
  }
  if (data.type === 'leads:inspect-cleared') {
    inspector.value = null
    inspectTarget.value = null
  }
}

function onPreviewFrameLoad() {
  if (previewStallTimer) clearTimeout(previewStallTimer)
  previewStallTimer = setTimeout(() => {
    if (previewLoading.value) previewStalled.value = true
  }, 6000)
}

watch(previewDevice, () => {
  dismissTour()
  closeInspectToolkit()
})
watch(inspectMode, (enabled) => {
  if (!enabled) {
    panel.value = null
    dismissTour()
    closeInspectToolkit()
  }
  sendInspectMode()
})

watch(() => JSON.stringify(buildDraftPayload()), () => {
  if (!previewOpen.value) return
  storePreviewDraft()
  if (previewTimer) clearTimeout(previewTimer)
  if (inspectTarget.value && inspector.value !== 'content') sendPreviewDraft()
  else previewTimer = setTimeout(sendPreviewDraft, 180)
})

watch(previewOpen, (open) => {
  if (!import.meta.client) return
  if (!open) {
    panel.value = null
    dismissTour()
  }
  document.body.style.overflow = open ? 'hidden' : ''
}, { immediate: true })

onMounted(() => {
  window.addEventListener('message', onPreviewMessage)
  window.addEventListener('keydown', onStudioKeydown)

  // The dedicated Theme/Page modules use the focused editor. The main Site
  // Studio entry opens the immersive live website by default.
  if (!route.query.view) {
    openPreview()
    try { tourOpen.value = !localStorage.getItem(tourKey) } catch { tourOpen.value = true }
  }
})

onUnmounted(() => {
  window.removeEventListener('message', onPreviewMessage)
  window.removeEventListener('keydown', onStudioKeydown)
  if (previewTimer) clearTimeout(previewTimer)
  if (previewStallTimer) clearTimeout(previewStallTimer)
  if (historyTimer) clearTimeout(historyTimer)
  if (import.meta.client) document.body.style.overflow = ''
})

const pagePreviewStyle = computed(() => {
  const image = activePage.value?.backgroundImage
  const theme = studioForm.value.theme

  return {
    backgroundImage: image
      ? `linear-gradient(110deg, rgba(255, 255, 255, 0.92), rgba(255, 255, 255, 0.68)), url(${image})`
      : `linear-gradient(110deg, ${theme.soft}, ${theme.pageBackground})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }
})

function startDrag(index: number, event: DragEvent) {
  draggingIndex.value = index
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(index))
  }
}

function dropOn(target: number) {
  const from = draggingIndex.value
  if (from === null) return

  const clamped = Math.min(Math.max(target, 0), layout.value.length)
  const adjusted = from < clamped ? clamped - 1 : clamped

  if (adjusted !== from) {
    const [item] = layout.value.splice(from, 1)
    if (item) layout.value.splice(adjusted, 0, item)
  }

  endDrag()
}

function dropAtEnd() {
  dropOn(layout.value.length)
}

function endDrag() {
  draggingIndex.value = null
  dragOverIndex.value = null
  endDropActive.value = false
}

function move(index: number, direction: number) {
  const target = index + direction
  if (target < 0 || target >= layout.value.length) return
  const [item] = layout.value.splice(index, 1)
  if (item) layout.value.splice(target, 0, item)
}

function resetOrder() {
  layout.value = [...defaultBuilderLayout, ...homeExtras.value.keys()]
  push('Default section order restored. Publish to apply it.', 'info')
}

async function publish() {
  if (studioForm.value.header.nav.some(link => !link.label.trim() || !link.to.trim())) {
    push('Every navigation link needs a label and a destination.', 'error')
    return
  }
  if (footer.value.quickLinks.some(link => !link.label.trim() || !link.to.trim())) {
    push('Every footer quick link needs a label and a destination.', 'error')
    return
  }
  if (footer.value.socials.some(link => !link.label.trim() || !link.href.trim())) {
    push('Enter a name and a web address for each social media account.', 'error')
    return
  }

  saving.value = true

  try {
    const payload = buildDraftPayload()

    const submitted = snapshot()
    const entries = Object.entries(payload).filter(([key]) =>
      key !== 'hero' || JSON.stringify(slides.value) !== JSON.stringify(publishedSlides))
    await saveMany(entries.map(([key, value]) => ({ key, value })))

    baseline.value = submitted
    savedAt.value = 'just now'
    push('The website shows your changes.')
  }
  catch {
    push('The site did not publish all changes. Check the connection. Try again.', 'error')
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <AdminModuleShell
    :class="{ 'studio-full': previewOpen }"
    title="Site Studio"
    description="Change every page, link, image, and color in one place."
    icon="layout"
  >
    <template #actions>
      <button class="admin-btn admin-btn-primary" type="button" @click="openPreview">
        <AdminIcon name="eye" :size="15" />
        Live preview
      </button>
      <button v-if="activeView === 'home'" class="admin-btn admin-btn-soft" type="button" @click="resetOrder">
        <AdminIcon name="refresh" :size="14" />
        Reset home order
      </button>
      <NuxtLink v-else class="admin-btn admin-btn-soft" to="/admin/builder">
        <AdminIcon name="layout" :size="14" />
        Homepage
      </NuxtLink>
    </template>

    <div v-if="!previewOpen" class="builder-studio-nav">
      <label class="admin-field">
        <span class="admin-label">Editing</span>
        <select v-model="activeView" class="admin-select">
          <optgroup label="Studio">
            <option value="home">Homepage</option>
            <option value="theme">Colors and text</option>
          </optgroup>
          <optgroup label="Pages">
            <option v-for="schema in allPageSchemas" :key="schema.key" :value="schema.key">
              {{ schema.label }}
            </option>
          </optgroup>
        </select>
      </label>
      <div class="builder-studio-nav-actions">
        <div class="builder-studio-nav-note">
          <AdminIcon :name="activeView === 'home' ? 'layout' : activeView === 'theme' ? 'sparkle' : activeSchema?.icon || 'layout'" :size="14" />
          <strong>{{ activeView === 'home' ? 'Homepage' : activeView === 'theme' ? 'Colors and text' : activeSchema?.label }}</strong>
          <span>· {{ activeView === 'home' ? 'Drag a section to move it.' : activeView === 'theme' ? 'Colors, top bar, bottom bar, and section images.' : activeSchema?.route }}</span>
        </div>
        <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="openNewPage">
          <AdminIcon name="plus" :size="13" />
          New page
        </button>
      </div>
    </div>

    <!-- HOMEPAGE BUILDER -->
    <div v-if="!previewOpen && activeView === 'home'" class="builder-layout">
      <aside class="builder-panel builder-layers">
        <div class="builder-panel-head">
          <div>
            <h2>Page sections</h2>
            <p>Drag sections into their new order.</p>
          </div>
          <span class="admin-pill">{{ layout.length }} sections</span>
        </div>

        <div class="builder-layer-list">
          <div
            v-for="(key, index) in layout"
            :key="key"
            class="builder-layer"
            :class="{
              'is-selected': selectedKey === key,
              'is-dragging': draggingIndex === index,
              'is-drop-target': dragOverIndex === index,
            }"
            role="button"
            tabindex="0"
            draggable="true"
            @click="selectedKey = key"
            @keydown.enter="selectedKey = key"
            @keydown.space.prevent="selectedKey = key"
            @dragstart="startDrag(index, $event)"
            @dragover.prevent="dragOverIndex = index"
            @drop.prevent.stop="dropOn(index)"
            @dragend="endDrag"
          >
            <span class="builder-drag-handle" title="Drag to reorder">
              <AdminIcon name="grid" :size="14" />
            </span>
            <span class="builder-layer-icon"><AdminIcon :name="sectionMeta[key]?.icon || 'layout'" :size="15" /></span>
            <span class="builder-layer-copy">
              <strong>{{ sectionMeta[key]?.label || blockLabel(homeExtras.get(key)?.type || '') }}</strong>
              <small>Section {{ index + 1 }}</small>
            </span>
            <span class="builder-layer-actions">
              <button type="button" aria-label="Move section up" :disabled="index === 0" @click.stop="move(index, -1)">
                <AdminIcon name="chevronLeft" :size="12" style="transform: rotate(90deg);" />
              </button>
              <button type="button" aria-label="Move section down" :disabled="index === layout.length - 1" @click.stop="move(index, 1)">
                <AdminIcon name="chevronRight" :size="12" style="transform: rotate(90deg);" />
              </button>
            </span>
          </div>

          <div
            class="builder-drop-end"
            :class="{ 'is-active': endDropActive }"
            @dragover.prevent="draggingIndex !== null && (endDropActive = true)"
            @dragleave="endDropActive = false"
            @drop.prevent="dropAtEnd"
          >
            Drop here to move a section to the end
          </div>

          <button
            class="builder-layer is-fixed"
            :class="{ 'is-selected': selectedKey === 'footer' }"
            type="button"
            @click="selectedKey = 'footer'"
          >
            <span class="builder-layer-icon"><AdminIcon name="footer" :size="15" /></span>
            <span class="builder-layer-copy">
              <strong>Footer</strong>
              <small>Shared at the bottom</small>
            </span>
            <span class="admin-pill">Fixed</span>
          </button>
        </div>

        <div class="builder-panel-foot">
          <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" @click="resetOrder">
            <AdminIcon name="refresh" :size="13" />
            Restore original order
          </button>
        </div>
      </aside>

      <section class="builder-panel builder-canvas-panel">
        <div class="builder-canvas-head">
          <div class="builder-browser-dots"><span /><span /><span /></div>
          <span class="builder-canvas-url">
            <strong>leadsagri.com</strong>
            <span class="builder-live-dot">Live preview</span>
          </span>
          <span class="builder-canvas-size">Desktop</span>
        </div>

        <div class="builder-canvas">
          <div class="builder-page">
            <div class="builder-page-sections">
              <article
                v-for="(key, index) in layout"
                :key="key"
                class="builder-preview-section"
                :class="{
                  'is-selected': selectedKey === key,
                  'is-dragging': draggingIndex === index,
                  'is-drop-target': dragOverIndex === index,
                }"
                draggable="true"
                @click="selectedKey = key"
                @dragstart="startDrag(index, $event)"
                @dragover.prevent="dragOverIndex = index"
                @drop.prevent.stop="dropOn(index)"
                @dragend="endDrag"
              >
                <span class="builder-preview-section-badge">
                  <AdminIcon name="grid" :size="9" />
                  {{ sectionMeta[key]?.label || blockLabel(homeExtras.get(key)?.type || '') }}
                </span>

                <div
                  v-if="key === 'hero'" class="builder-hero-preview"
                  :style="{ backgroundImage: `url(${slides[0]?.image || '/leads/banner-1.webp'})` }"
                >
                  <div class="builder-hero-copy">
                    <h2>{{ slides[0]?.title || 'Your homepage headline' }}</h2>
                    <p>{{ slides[0]?.description || 'Add a short supporting line for farmers.' }}</p>
                    <span class="builder-preview-cta">{{ slides[0]?.cta || 'Learn more' }} ›</span>
                  </div>
                </div>

                <div v-else-if="key === 'search'" class="builder-search-preview">
                  <AdminIcon name="search" :size="12" />
                  <span>{{ homepage.searchPlaceholder }}</span>
                </div>

                <div v-else-if="homeExtras.has(key)" class="builder-preview-pad">
                  <h3>{{ homeExtras.get(key)?.props.title || blockLabel(homeExtras.get(key)!.type) }}</h3>
                  <p>{{ homeExtras.get(key)?.hidden ? 'Hidden' : homeExtras.get(key)?.props.body }}</p>
                </div>
                <div v-else-if="key === 'solutions'" class="builder-preview-pad">
                  <h3>{{ previewCopy(key).title }}</h3>
                  <p>{{ previewCopy(key).text }}</p>
                  <div class="builder-preview-thumbs">
                    <img v-for="crop in crops" :key="crop.to" :src="crop.image" :alt="crop.title">
                  </div>
                </div>

                <div v-else-if="key === 'seeds'" class="builder-preview-seeds">
                  <h3>{{ previewCopy(key).title }}</h3>
                  <p>{{ previewCopy(key).text }}</p>
                  <div class="builder-preview-packshots">
                    <img v-for="seed in seeds" :key="seed.to" :src="seed.image" :alt="seed.title">
                  </div>
                </div>

                <div v-else-if="key === 'tips'" class="builder-preview-pad">
                  <h3>{{ previewCopy(key).title }}</h3>
                  <p>{{ previewCopy(key).text }}</p>
                  <div class="builder-preview-tips">
                    <img v-for="tip in tips" :key="tip.to" :src="tip.image" :alt="tip.title">
                  </div>
                </div>

                <div v-else-if="key === 'digisaka'" class="builder-preview-banner">
                  <img :src="studioForm.theme.digisakaBand || homeBands[1]" alt="Digisaka feature banner">
                </div>

                <div v-else-if="key === 'farmers'" class="builder-preview-pad">
                  <h3>{{ previewCopy(key).title }}</h3>
                  <p>{{ previewCopy(key).text }}</p>
                  <div class="builder-preview-videos">
                    <img v-for="video in farmerVideos" :key="video.href" :src="video.image" :alt="video.title">
                  </div>
                </div>

                <div v-else-if="key === 'dealer'" class="builder-preview-dealer">
                  <div>
                    <h3>{{ previewCopy(key).title }}</h3>
                    <p>{{ previewCopy(key).text }}</p>
                  </div>
                  <img :src="asset('map')" alt="Dealer map">
                </div>

                <div v-else-if="key === 'news'" class="builder-preview-pad">
                  <h3>{{ previewCopy(key).title }}</h3>
                  <p>{{ previewCopy(key).text }}</p>
                  <div class="builder-preview-news">
                    <figure v-for="article in newsCards" :key="article.to">
                      <img :src="article.image" :alt="article.title">
                      <figcaption>{{ article.title }}</figcaption>
                    </figure>
                  </div>
                </div>
              </article>

              <div
                class="builder-drop-end"
                :class="{ 'is-active': endDropActive }"
                @dragover.prevent="draggingIndex !== null && (endDropActive = true)"
                @dragleave="endDropActive = false"
                @drop.prevent="dropAtEnd"
              >
                Drop a section here to move it last
              </div>
            </div>

            <div
              class="builder-footer-preview"
              :class="{ 'is-selected': selectedKey === 'footer' }"
              @click="selectedKey = 'footer'"
            >
              <div>
                <strong>Footer</strong>
                <p>{{ footer.about }}</p>
              </div>
              <span class="builder-footer-meta">{{ footerContent.quickLinks.length }} links · {{ footerContent.socials.length }} socials</span>
            </div>
          </div>
        </div>
      </section>

      <aside class="builder-panel builder-inspector">
        <div class="builder-panel-head">
          <div>
            <h2>Editor</h2>
            <p>Change the selected section.</p>
          </div>
          <AdminIcon name="sparkle" :size="16" style="color: #71906f;" />
        </div>

        <div class="builder-inspector-body">
          <div class="builder-inspector-title">
            <span class="builder-layer-icon"><AdminIcon :name="selected.icon" :size="18" /></span>
            <div>
              <h2>{{ selected.label }}</h2>
              <p>{{ selected.description }}</p>
            </div>
          </div>

          <template v-if="selectedKey === 'hero'">
            <div class="builder-info-card">
              <strong>{{ slides.length }} hero slides</strong>
              <p>Select a slide in the preview to change it.</p>
            </div>
            <div class="builder-mini-list">
              <div v-for="(slide, index) in slides.slice(0, 3)" :key="index" class="builder-mini-item">
                <img :src="slide.image" alt="">
                <strong>{{ slide.title }}</strong>
                <span class="builder-mini-count">{{ index + 1 }}</span>
              </div>
            </div>
            <NuxtLink class="builder-advanced-link" to="/admin/hero">
              Edit hero slides
              <AdminIcon name="external" :size="13" />
            </NuxtLink>
          </template>

          <template v-else-if="selectedKey === 'search'">
            <label class="admin-field">
              <span class="admin-label">Search box text</span>
              <input v-model="homepage.searchPlaceholder" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Search help text</span>
              <input v-model="studioForm.pages.home.fields.searchHelper" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Popular searches title</span>
              <input v-model="studioForm.pages.home.fields.popularLabel" class="admin-input" type="text">
            </label>
            <AdminStudioList v-model="studioForm.pages.home.fields.popular" label="Popular searches" item="search" separator="," />
            <label class="admin-field">
              <span class="admin-label">No result text</span>
              <input v-model="studioForm.pages.home.fields.noSuggestions" class="admin-input" type="text">
            </label>
          </template>

          <template v-else-if="selectedKey === 'solutions'">
            <label class="admin-field">
              <span class="admin-label">Title</span>
              <input v-model="homepage.solutions.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Text</span>
              <textarea v-model="homepage.solutions.text" class="admin-textarea" />
            </label>
            <NuxtLink class="builder-advanced-link" to="/admin/crops">
              Edit {{ crops.length }} crop cards
              <AdminIcon name="external" :size="13" />
            </NuxtLink>
          </template>

          <template v-else-if="selectedKey === 'seeds'">
            <label class="admin-field">
              <span class="admin-label">Title</span>
              <input v-model="homepage.seeds.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Text</span>
              <textarea v-model="homepage.seeds.text" class="admin-textarea" />
            </label>
            <label class="admin-field">
              <span class="admin-label">Button text</span>
              <input v-model="homepage.seeds.cta" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Button link</span>
              <AdminDestinationSelect v-model="studioForm.pages.home.fields.seedsCtaTo" :destinations="linkDestinations" />
            </label>
            <NuxtLink class="builder-advanced-link" to="/admin/homepage">
              Edit {{ seeds.length }} seed cards
              <AdminIcon name="external" :size="13" />
            </NuxtLink>
          </template>

          <template v-else-if="selectedKey === 'tips'">
            <label class="admin-field">
              <span class="admin-label">Title</span>
              <input v-model="homepage.tips.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Text</span>
              <textarea v-model="homepage.tips.text" class="admin-textarea" />
            </label>
            <NuxtLink class="builder-advanced-link" to="/admin/tips">
              Edit {{ tips.length }} tip cards
              <AdminIcon name="external" :size="13" />
            </NuxtLink>
          </template>

          <template v-else-if="selectedKey === 'digisaka'">
            <div class="builder-info-card">
              <strong>Full-width app banner</strong>
              <p>This banner shows the Digisaka app and its link. Change the image in Colors and text &gt; Section images.</p>
            </div>
          </template>

          <template v-else-if="selectedKey === 'farmers'">
            <label class="admin-field">
              <span class="admin-label">Title</span>
              <input v-model="homepage.farmers.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Text</span>
              <textarea v-model="homepage.farmers.text" class="admin-textarea" />
            </label>
            <label class="admin-field">
              <span class="admin-label">Farmers button text</span>
              <input v-model="studioForm.pages.home.fields.farmersCta" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Farmers button link</span>
              <AdminDestinationSelect v-model="studioForm.pages.home.fields.farmersCtaUrl" :destinations="linkDestinations" />
            </label>
            <div class="builder-info-card">
              <strong>{{ farmerVideos.length }} farmer videos</strong>
              <p>The video cards are linked to the official LEADS Agri Facebook stories.</p>
            </div>
          </template>

          <template v-else-if="selectedKey === 'dealer'">
            <label class="admin-field">
              <span class="admin-label">Title</span>
              <input v-model="homepage.dealer.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Text</span>
              <textarea v-model="homepage.dealer.text" class="admin-textarea" />
            </label>
            <label class="admin-field">
              <span class="admin-label">Button text</span>
              <input v-model="homepage.dealer.cta" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Button link</span>
              <AdminDestinationSelect v-model="studioForm.pages.home.fields.dealerCtaTo" :destinations="linkDestinations" />
            </label>
            <label class="admin-field">
              <span class="admin-label">Dealer question</span>
              <input v-model="studioForm.pages.home.fields.dealerSelect" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Select location button text</span>
              <input v-model="studioForm.pages.home.fields.dealerChoose" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Select location button link</span>
              <AdminDestinationSelect v-model="studioForm.pages.home.fields.dealerChooseTo" :destinations="linkDestinations" />
            </label>
            <NuxtLink class="builder-advanced-link" to="/admin/dealers">
              Manage dealer directory
              <AdminIcon name="external" :size="13" />
            </NuxtLink>
          </template>

          <template v-else-if="selectedKey === 'news'">
            <label class="admin-field">
              <span class="admin-label">Title</span>
              <input v-model="homepage.news.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Text</span>
              <textarea v-model="homepage.news.text" class="admin-textarea" />
            </label>
            <label class="admin-field">
              <span class="admin-label">View all news text</span>
              <input v-model="studioForm.pages.home.fields.viewAllNews" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">View all news link</span>
              <AdminDestinationSelect v-model="studioForm.pages.home.fields.viewAllNewsTo" :destinations="linkDestinations" />
            </label>
            <NuxtLink class="builder-advanced-link" to="/admin/news">
              Edit news cards & articles
              <AdminIcon name="external" :size="13" />
            </NuxtLink>
          </template>

          <AdminStudioFields
            v-else-if="selectedHomeExtra" :values="selectedHomeExtra.props" :destinations="linkDestinations"
            :fields="blockDefinition(selectedHomeExtra.type)?.fields || []" @change="setHomeProp"
          />

          <template v-else-if="selectedKey === 'footer'">
            <label class="admin-field">
              <span class="admin-label">About LEADS Agri</span>
              <textarea v-model="footer.about" class="admin-textarea" />
            </label>
            <label class="admin-field">
              <span class="admin-label">Newsletter text</span>
              <textarea v-model="footer.subscribe" class="admin-textarea" />
            </label>
            <NuxtLink class="builder-advanced-link" to="/admin/footer">
              Edit quick links & socials
              <AdminIcon name="external" :size="13" />
            </NuxtLink>
          </template>
        </div>
      </aside>
    </div>

    <!-- THEME & BRAND -->
    <div v-else-if="!previewOpen && activeView === 'theme'" class="builder-layout">
      <aside class="builder-panel builder-layers">
        <div class="builder-panel-head">
          <div>
            <h2>Style sections</h2>
            <p>Color and text for every page.</p>
          </div>
          <span class="admin-pill">All pages</span>
        </div>
        <div class="builder-layer-list">
          <button
            v-for="group in themeGroups"
            :key="group.key"
            class="builder-layer"
            :class="{ 'is-selected': themeFocus === group.key }"
            type="button"
            @click="themeFocus = group.key"
          >
            <span class="builder-layer-icon"><AdminIcon :name="group.icon" :size="15" /></span>
            <span class="builder-layer-copy">
              <strong>{{ group.label }}</strong>
              <small>{{ group.description }}</small>
            </span>
          </button>
        </div>
      </aside>

      <section class="builder-panel builder-canvas-panel">
        <div class="builder-canvas-head">
          <div class="builder-browser-dots"><span /><span /><span /></div>
          <span class="builder-canvas-url">
            <strong>Theme preview</strong>
            <span class="builder-live-dot">Live</span>
          </span>
          <span class="builder-canvas-size">Global</span>
        </div>
        <div class="builder-canvas">
          <div class="builder-theme-preview">
            <div class="builder-theme-mini" :style="{ backgroundColor: studioForm.theme.pageBackground }">
              <div class="builder-theme-mini-header" :style="{ backgroundColor: studioForm.theme.headerBackground }">
                <img :src="studioForm.header.logo" alt="LEADS Agri">
                <nav>
                  <span v-for="link in previewNav.slice(0, 5)" :key="link.label + link.to">{{ link.label }}</span>
                </nav>
                <span class="builder-theme-mini-cta" :style="{ backgroundColor: studioForm.theme.primary }">{{ studioForm.header.ctaLabel }}</span>
              </div>
              <div
                class="builder-theme-mini-hero"
                :style="{ background: `linear-gradient(135deg, ${studioForm.theme.deep}, ${studioForm.theme.primary})` }"
              >
                <h3>Growing together with Filipino farmers.</h3>
                <p>Check the text and button colors on this background.</p>
                <span class="builder-theme-mini-btn" :style="{ backgroundColor: studioForm.theme.accent }">Explore solutions ›</span>
              </div>
              <div class="builder-theme-mini-pagehead" :style="{ backgroundColor: studioForm.theme.soft }">
                <h3 :style="{ color: studioForm.theme.heading }">Page heading</h3>
                <p :style="{ color: studioForm.theme.body }">Short page summary.</p>
              </div>
              <div
                class="builder-theme-mini-footer"
                :style="{ backgroundColor: studioForm.theme.footerBackground, backgroundImage: `url(${studioForm.theme.footerWave})` }"
              >
                <img :src="studioForm.theme.footerLogo" alt="LEADS Agri">
                <p>{{ footer.about }}</p>
              </div>
              <div class="builder-palette">
                <span v-for="color in [studioForm.theme.primary, studioForm.theme.primaryDark, studioForm.theme.deep, studioForm.theme.accent, studioForm.theme.soft, studioForm.theme.pageBackground, studioForm.theme.heading, studioForm.theme.footerBackground]" :key="color" :style="{ backgroundColor: color }" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <aside class="builder-panel builder-inspector">
        <div class="builder-panel-head">
          <div>
            <h2>Theme</h2>
            <p>Changes apply to all pages.</p>
          </div>
          <AdminIcon name="image" :size="16" style="color: #71906f;" />
        </div>

        <div class="builder-inspector-body">
          <AdminStudioTheme v-if="themeFocus === 'palette'" v-model="studioForm.theme" />

          <template v-else-if="themeFocus === 'typography'">
            <AdminTypographyEditor v-model="studioForm.theme" />
          </template>

          <template v-else-if="themeFocus === 'header'">
            <div class="builder-inspector-group">
              <h3>Top bar and menu</h3>
              <AdminImageField v-model="studioForm.header.logo" label="Top bar logo" />
              <label class="admin-field">
                <span class="admin-label">Top bar color</span>
                <div class="builder-color-row">
                  <input v-model="studioForm.theme.headerBackground" type="color">
                </div>
              </label>
              <AdminNavLinksEditor v-model="studioForm.header.nav" :destinations="linkDestinations" />
              <label class="admin-field">
                <span class="admin-label">Button text</span>
                <input v-model="studioForm.header.ctaLabel" class="admin-input" type="text">
              </label>
              <label class="admin-field">
                <span class="admin-label">Button link</span>
                <AdminDestinationSelect v-model="studioForm.header.ctaTo" :destinations="linkDestinations" />
              </label>
            </div>
          </template>

          <template v-else-if="themeFocus === 'footer'">
            <div class="builder-inspector-group">
              <h3>Bottom bar style</h3>
              <label class="admin-field">
                <span class="admin-label">Bottom bar color</span>
                <div class="builder-color-row">
                  <input v-model="studioForm.theme.footerBackground" type="color">
                </div>
              </label>
              <AdminImageField v-model="studioForm.theme.footerWave" label="Bottom wave image" />
              <AdminImageField v-model="studioForm.theme.footerLogo" label="Bottom logo" />
            </div>
            <div class="builder-inspector-group">
              <h3>Bottom bar text</h3>
              <label class="admin-field">
                <span class="admin-label">About LEADS Agri</span>
                <textarea v-model="footer.about" class="admin-textarea" />
              </label>
              <label class="admin-field">
                <span class="admin-label">Newsletter text</span>
                <textarea v-model="footer.subscribe" class="admin-textarea" />
              </label>
              <label class="admin-field">
                <span class="admin-label">Quick links heading</span>
                <input v-model="studioForm.footer.quickLinksLabel" class="admin-input" type="text">
              </label>
              <label class="admin-field">
                <span class="admin-label">Social heading</span>
                <input v-model="studioForm.footer.connectLabel" class="admin-input" type="text">
              </label>
              <label class="admin-field">
                <span class="admin-label">Subscribe heading</span>
                <input v-model="studioForm.footer.subscribeLabel" class="admin-input" type="text">
              </label>
              <label class="admin-field">
                <span class="admin-label">Email hint</span>
                <input v-model="studioForm.footer.emailPlaceholder" class="admin-input" type="text">
              </label>
              <label class="admin-field">
                <span class="admin-label">Subscribe message</span>
                <input v-model="studioForm.footer.subscribeNote" class="admin-input" type="text">
              </label>
            </div>
            <div class="builder-inspector-group">
              <AdminNavLinksEditor
                v-model="footer.quickLinks"
                :destinations="linkDestinations"
                title="Quick links"
                add-label="Add quick link"
              />
              <AdminSocialLinksEditor v-model="footer.socials" />
            </div>
          </template>

          <template v-else>
            <div class="builder-inspector-group">
              <h3>Section images</h3>
              <p class="group-hint">These images show behind homepage sections.</p>
              <AdminImageField v-model="studioForm.theme.seedBand" label="Hybrid Rice Seeds band" />
              <AdminImageField v-model="studioForm.theme.tipsBand" label="Kaagapay Tips band" />
              <AdminImageField v-model="studioForm.theme.dealerBand" label="Where to Buy band" />
              <AdminImageField v-model="studioForm.theme.digisakaBand" label="Digisaka banner" />
            </div>
          </template>
        </div>
      </aside>
    </div>

    <!-- ROUTE PAGE EDITOR -->
    <div v-else-if="!previewOpen" class="builder-layout">
      <aside class="builder-panel builder-layers">
        <div class="builder-panel-head">
          <div>
            <h2>{{ activeSchema?.label }}</h2>
            <p>Page text and details.</p>
          </div>
          <span class="admin-pill">Page</span>
        </div>
        <div class="builder-studio-summary">
          <h3>{{ activeSchema?.label }}</h3>
          <p>{{ activeSchema?.description }}</p>
          <div class="summary-meta">
            <span class="admin-pill">{{ activeSchema?.route }}</span>
          </div>
          <NuxtLink class="admin-btn admin-btn-ghost admin-btn-sm" :to="activeSchema?.route || '/'" target="_blank">
            <AdminIcon name="external" :size="13" />
            Open page
          </NuxtLink>
          <NuxtLink v-if="activeSchema?.advancedTo" class="admin-btn admin-btn-soft admin-btn-sm" :to="activeSchema.advancedTo">
            <AdminIcon name="package" :size="13" />
            {{ activeSchema.advancedLabel }}
          </NuxtLink>
          <button v-if="activePage?.custom" class="admin-btn admin-btn-danger admin-btn-sm" type="button" @click="deleteCustomPage">
            <AdminIcon name="trash" :size="13" />
            Delete page
          </button>
        </div>
      </aside>

      <section class="builder-panel builder-canvas-panel">
        <div class="builder-canvas-head">
          <div class="builder-browser-dots"><span /><span /><span /></div>
          <span class="builder-canvas-url">
            <strong>{{ activeSchema?.route }}</strong>
            <span class="builder-live-dot">Live</span>
          </span>
          <span class="builder-canvas-size">{{ activePage?.title || 'Page' }}</span>
        </div>
        <div class="builder-canvas">
          <div class="builder-page">
            <div class="builder-page-banner" :style="pagePreviewStyle">
              <span>{{ studioForm.header.nav.find(link => link.to === '/')?.label || 'Home' }} / {{ activePage?.title || activeSchema?.label }}</span>
              <h2>{{ activePage?.title || activeSchema?.label }}</h2>
              <p>{{ activePage?.summary || activeSchema?.description }}</p>
            </div>
            <div class="builder-page-preview-body">
              <img v-if="activePage?.image" :src="activePage.image" alt="">
              <h3 v-if="activePage?.body">{{ activePage.title }}</h3>
              <p v-if="activePage?.body">{{ activePage.body }}</p>
              <div v-if="activePage?.blocks.length" class="builder-mini-list" style="margin-top: 10px;">
                <div v-for="block in activePage.blocks" :key="block.title" class="builder-mini-item">
                  <strong>{{ block.title }}</strong>
                  <span class="builder-mini-count">{{ block.body.length }} chars</span>
                </div>
              </div>
              <div v-if="activePage?.ctaLabel" class="builder-page-preview-tags" style="margin-top: 12px;">
                <span class="builder-preview-cta" :style="{ backgroundColor: studioForm.theme.primary }">{{ activePage.ctaLabel }} ›</span>
              </div>
              <div class="builder-page-preview-tags">
                <span v-for="field in (activeSchema?.fields || []).filter(field => !field.key.startsWith('$')).slice(0, 8)" :key="field.key">
                  {{ field.label }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <aside class="builder-panel builder-inspector">
        <div class="builder-panel-head">
          <div>
            <h2>Page editor</h2>
            <p>Change the page text and links.</p>
          </div>
          <AdminIcon :name="activeSchema?.icon || 'layout'" :size="16" style="color: #71906f;" />
        </div>

        <div class="builder-inspector-body">
          <div class="builder-inspector-title">
            <span class="builder-layer-icon"><AdminIcon :name="activeSchema?.icon || 'layout'" :size="18" /></span>
            <div>
              <h2>{{ activeSchema?.label }}</h2>
              <p>{{ activeSchema?.description }}</p>
            </div>
          </div>

          <div class="builder-tabs">
            <button type="button" :class="{ active: structureTab === 'content' }" @click="structureTab = 'content'">
              Content
            </button>
            <button type="button" :class="{ active: structureTab === 'structure' }" @click="structureTab = 'structure'">
              Structure <span>{{ activeStructure.length }}</span>
            </button>
          </div>

          <template v-if="structureTab === 'content'">
            <div class="builder-inspector-group">
              <h3>Content</h3>
              <AdminStudioFields :values="pageFieldValues" :fields="pageFields" :destinations="linkDestinations" @change="setPageValue" />
            </div>

            <AdminStudioStories v-if="activeSchema?.blocks && activePage" v-model="activePage.blocks" />

            <NuxtLink v-if="activeSchema?.advancedTo" class="builder-advanced-link" :to="activeSchema.advancedTo">
              {{ activeSchema.advancedLabel }}
              <AdminIcon name="external" :size="13" />
            </NuxtLink>
          </template>

          <template v-else>
            <div class="builder-inspector-group">
              <h3>Page structure</h3>
              <p class="group-hint">Drag a section to move it. Select Live preview to check the page.</p>

              <select
                class="admin-select"
                aria-label="Add a page section"
                @change="addStructureBlock(($event.target as HTMLSelectElement).value); ($event.target as HTMLSelectElement).value = ''"
              >
                <option value="">+ Add a section…</option>
                <option v-for="definition in paletteForPage(activeView)" :key="definition.type" :value="definition.type">
                  {{ definition.label }}
                </option>
              </select>

              <div class="studio-structure-list">
                <div
                  v-for="(item, index) in activeStructure"
                  :key="item.id"
                  class="studio-structure-item"
                  :class="{
                    'is-selected': selectedStructureBlockId === item.id,
                    'is-hidden': item.hidden,
                    'is-dragging': draggingBlockIndex === index,
                    'is-drop-target': dragOverBlockIndex === index,
                  }"
                  draggable="true"
                  @click="selectedStructureBlockId = item.id"
                  @dragstart="startStructureDrag(index, $event)"
                  @dragover.prevent="dragOverBlockIndex = index"
                  @drop.prevent.stop="dropStructureBlock(index)"
                  @dragend="endStructureDrag"
                >
                  <span class="builder-drag-handle" title="Drag to reorder"><AdminIcon name="grid" :size="13" /></span>
                  <span class="studio-structure-icon"><AdminIcon :name="blockIcon(item.type)" :size="14" /></span>
                  <span class="studio-structure-copy">
                    <strong>{{ blockLabel(item.type) }}</strong>
                    <small>{{ item.hidden ? 'Hidden' : 'Visible section' }}</small>
                  </span>
                  <span class="studio-structure-actions">
                    <button type="button" :aria-label="item.hidden ? 'Show section' : 'Hide section'" @click.stop="toggleStructureBlock(item)">
                      <AdminIcon :name="item.hidden ? 'eyeOff' : 'eye'" :size="13" />
                    </button>
                    <button type="button" aria-label="Move section up" :disabled="index === 0" @click.stop="moveStructureBlock(index, -1)">
                      <AdminIcon name="chevronLeft" :size="12" style="transform: rotate(90deg);" />
                    </button>
                    <button type="button" aria-label="Move section down" :disabled="index === activeStructure.length - 1" @click.stop="moveStructureBlock(index, 1)">
                      <AdminIcon name="chevronRight" :size="12" style="transform: rotate(90deg);" />
                    </button>
                    <button type="button" aria-label="Remove section" @click.stop="removeStructureBlock(index)">
                      <AdminIcon name="trash" :size="13" />
                    </button>
                  </span>
                </div>
              </div>

              <div v-if="!activeStructure.length" class="admin-empty">
                No sections yet. Add one above to start building this page.
              </div>
            </div>

            <div v-if="selectedStructureBlock" class="builder-inspector-group">
              <h3>{{ blockLabel(selectedStructureBlock.type) }} settings</h3>
              <p class="group-hint">{{ blockDefinition(selectedStructureBlock.type)?.description }}</p>

              <AdminStudioFields
                v-if="selectedBlockDefinition?.fields?.length" :values="selectedStructureBlock.props"
                :fields="selectedBlockDefinition.fields" :destinations="linkDestinations" @change="setBlockProp"
              />

              <div v-else class="builder-info-card">
                <strong>Content section</strong>
                <p>Select Content to change the text. Select Structure to move the section.</p>
              </div>
            </div>

            <div v-else class="builder-info-card">
              <strong>Select a section</strong>
              <p>Select a section to change it.</p>
            </div>
          </template>
        </div>
      </aside>
    </div>

    <dialog
      v-if="newPageOpen" ref="newPageDialog" class="admin-modal-backdrop studio-page-dialog"
      aria-labelledby="new-page-title" @click.self="closeNewPage" @cancel.prevent="closeNewPage"
    >
      <form class="admin-modal" @submit.prevent="createCustomPage">
        <div class="admin-modal-head">
          <h2 id="new-page-title">New page</h2>
          <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Close" @click="closeNewPage">
            <AdminIcon name="close" :size="15" />
          </button>
        </div>
        <div class="admin-modal-body">
          <label class="admin-field">
            <span class="admin-label">Page title</span>
            <input v-model="newPageTitle" class="admin-input" type="text" autofocus placeholder="Promotions" @input="newPageError = ''">
          </label>
          <span class="admin-help">{{ newPageAddress || 'The page title sets the web address.' }}</span>
          <p v-if="newPageError" class="admin-error" role="alert">
            <AdminIcon name="alert" :size="14" />
            {{ newPageError }}
          </p>
          <span class="admin-label">Select the first section below the title.</span>
          <div class="studio-page-samples" role="group" aria-label="First section">
            <AdminStudioSample
              v-for="item in starterSections" :key="item.type" :item="item"
              :aria-pressed="newPageSection === item.type" @click="newPageSection = item.type"
            />
          </div>
          <label class="studio-menu-check">
            <input v-model="addToMenu" type="checkbox"> Add this page to the menu
          </label>
          <p class="admin-help">Select Publish to show the page on the website.</p>
        </div>
        <div class="admin-modal-foot">
          <button class="admin-btn admin-btn-ghost" type="button" @click="closeNewPage">Cancel</button>
          <button class="admin-btn admin-btn-primary" type="submit">
            <AdminIcon name="plus" :size="14" />
            Create page
          </button>
        </div>
      </form>
    </dialog>

    <div v-if="previewOpen" class="studio-preview-backdrop is-full-view" :class="{ 'is-closing': studioClosing }" @click.self="closePreview">
      <div class="studio-preview-modal is-full-view" role="region" aria-label="Page editor">
        <div class="studio-preview-head">
          <div class="studio-preview-title">
            <button class="studio-tour-modules" type="button" title="All modules" aria-label="Back to all modules" @click="leaveStudio">
              <AdminIcon name="grid" :size="18" />
            </button>
            <strong>Site Studio</strong>
            <select v-model="previewRoute" class="studio-preview-route studio-tour-route" aria-label="Page" @change="dismissTour">
              <option v-for="route in previewRoutes" :key="route.route" :value="route.route">{{ route.label }}</option>
            </select>
          </div>
          <div class="studio-device-toggle" role="group" aria-label="Screen size">
            <button
              v-for="device in previewDevices" :key="device.key" type="button"
              :aria-label="device.label" :title="device.label" :aria-pressed="previewDevice === device.key"
              @click="previewDevice = device.key"
            >
              <AdminIcon :name="device.key" :size="17" />
            </button>
          </div>
          <div class="studio-preview-actions">
            <span v-if="dirty || savedAt" class="studio-status" :class="{ 'is-draft': dirty }" role="status">
              {{ dirty ? 'Draft' : 'Published' }}
            </span>
            <div class="studio-history-group">
              <button type="button" title="Undo (Ctrl+Z)" aria-label="Undo" :disabled="!canUndo" @click="undo">
                <AdminIcon name="undo" :size="17" />
              </button>
              <button type="button" title="Redo (Ctrl+Shift+Z)" aria-label="Redo" :disabled="!canRedo" @click="redo">
                <AdminIcon name="redo" :size="17" />
              </button>
            </div>
            <button class="studio-inspect-toggle" type="button" :aria-pressed="!inspectMode" @click="inspectMode = !inspectMode">
              <AdminIcon :name="inspectMode ? 'eye' : 'edit'" :size="17" />
              {{ inspectMode ? 'Preview' : 'Edit' }}
            </button>
            <button class="studio-tour-publish" type="button" :disabled="saving" @click="publish">
              <AdminIcon :name="saving ? 'refresh' : 'upload'" :size="15" :class="{ 'admin-spin': saving }" />
              {{ saving ? 'Publishing…' : 'Publish' }}
            </button>
          </div>
        </div>

        <div v-if="selectionVisible" class="studio-selection-bar" role="group" aria-label="Selection">
          <strong><AdminIcon :name="inspectIcon" :size="17" />{{ inspectTitle }}</strong>
          <div v-if="partKey" class="studio-scope" role="group" aria-label="Adjust what">
            <button type="button" :aria-pressed="scope === 'section'" @click="scope = 'section'">Section</button>
            <button type="button" :aria-pressed="scope === 'part'" @click="scope = 'part'">{{ partLabel }}</button>
          </div>
          <span v-if="marginMode && !inspector" class="studio-margin-hint">Drag out for more space. Drag in for less.</span>
          <button
            type="button" class="studio-margin-toggle" :aria-pressed="marginMode"
            :title="marginMode ? 'Show the resize handles' : 'Adjust the space around your selection'"
            @click="toggleMargins"
          >
            <AdminIcon name="margins" :size="16" />Margins
          </button>
          <button v-if="marginMode && !inspector" type="button" aria-label="Reset margins" title="Reset margins" :disabled="!elementStyle.margins" @click="changeAppearance({ margins: undefined })">
            <AdminIcon name="refresh" :size="15" />
          </button>
          <button type="button" aria-label="Edit content" :aria-pressed="inspector === 'content'" @click="toggleInspector('content')">
            <AdminIcon name="edit" :size="15" /><span>Edit<span class="studio-edit-detail"> content</span></span>
          </button>
          <button type="button" class="studio-adjust-toggle" :aria-pressed="inspector === 'adjust'" @click="toggleInspector('adjust')">
            <AdminIcon name="adjust" :size="16" />Adjust
          </button>
          <button type="button" aria-label="Clear selection" @click="closeInspectToolkit"><AdminIcon name="close" :size="16" /></button>
        </div>

        <div class="studio-workspace">
          <div class="studio-rail" role="group" aria-label="Page tools">
            <button type="button" class="studio-tour-sections" aria-label="Page sections" :aria-expanded="panel === 'sections'" @click="togglePanel('sections')">
              <AdminIcon name="layers" :size="21" />Sections
            </button>
            <button type="button" class="studio-tour-theme" :aria-expanded="panel === 'theme'" @click="togglePanel('theme')">
              <AdminIcon name="palette" :size="21" />Theme
            </button>
            <button type="button" @click="openNewPageFromStudio">
              <AdminIcon name="pageAdd" :size="21" />New page
            </button>
            <button type="button" class="studio-reload" @click="refreshPreview">
              <AdminIcon name="refresh" :size="18" />Reload
            </button>
            <button type="button" @click="showGuide">
              <AdminIcon name="help" :size="20" />Guide
            </button>
          </div>

          <aside v-if="panel" class="studio-layers-drawer" :class="{ 'is-theme': panel === 'theme' }" :aria-label="panel === 'theme' ? 'Theme' : 'Page sections'">
            <div class="studio-layers-head">
              <div>
                <h2>{{ panel === 'theme' ? 'Theme' : 'Page sections' }}</h2>
                <span>{{ panel === 'theme' ? 'All pages' : activeSchema?.label || 'Homepage' }}</span>
              </div>
              <button type="button" :aria-label="panel === 'theme' ? 'Close theme' : 'Close page sections'" @click="panel = null">
                <AdminIcon name="close" :size="17" />
              </button>
            </div>
            <div v-if="panel === 'theme'" class="studio-theme-body">
              <AdminStudioTheme v-model="studioForm.theme" can-drag @drag="dragTheme" @end="endVisualDrag" />
            </div>
            <template v-else>
              <AdminStudioSections
                :key="activeView" :rows="layerRows" :options="paletteForPage(activeView)" :drag="drag"
                @select="focusBlockOnSite" @add="addStructureBlock" @move="moveLayer" @toggle="toggleLayer"
                @drag="startVisualDrag" @drop="drop" @end="endVisualDrag"
              />
              <div v-if="activePage?.custom" class="studio-layers-foot">
                <button type="button" class="admin-btn admin-btn-danger admin-btn-sm" @click="deleteCustomPage">
                  <AdminIcon name="trash" :size="14" />Delete page
                </button>
              </div>
            </template>
          </aside>

          <div
            v-if="selectionVisible && inspectTarget && inspector === 'content'"
            ref="inspectToolkit"
            class="studio-toolkit"
            role="region"
            aria-labelledby="studio-toolkit-title"
            tabindex="-1"
          >
            <div class="studio-toolkit-head">
              <span class="studio-toolkit-icon"><AdminIcon :name="inspectIcon" :size="16" /></span>
              <div class="studio-toolkit-heading">
                <strong id="studio-toolkit-title">{{ inspectTitle }}</strong>
                <small>{{ inspectSubtitle }}</small>
              </div>
              <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Close panel" @click="inspector = null">
                <AdminIcon name="close" :size="14" />
              </button>
            </div>

            <AdminStudioAdvanceButton :active="!!elementStyle.advanced" @click="openAdvance('content')" />
            <div :key="inspectTarget.textKey || inspectTarget.blockId" class="studio-toolkit-body">
              <template v-if="inspectTarget.kind === 'global' && inspectTarget.global === 'header'">
                <AdminImageField v-model="studioForm.header.logo" label="Top bar logo" />
                <label class="admin-field">
                  <span class="admin-label">Top bar color</span>
                  <div class="builder-color-row">
                    <input v-model="studioForm.theme.headerBackground" type="color">
                  </div>
                </label>
                <AdminNavLinksEditor v-model="studioForm.header.nav" :destinations="linkDestinations" />
                <label class="admin-field">
                  <span class="admin-label">Button text</span>
                  <input v-model="studioForm.header.ctaLabel" class="admin-input" type="text">
                </label>
                <label class="admin-field">
                  <span class="admin-label">Button link</span>
                  <AdminDestinationSelect v-model="studioForm.header.ctaTo" :destinations="linkDestinations" />
                </label>
              </template>

              <template v-else-if="inspectTarget.kind === 'global'">
                <AdminImageField v-model="studioForm.theme.footerLogo" label="Bottom logo" />
                <AdminImageField v-model="studioForm.theme.footerWave" label="Bottom wave image" />
                <label class="admin-field">
                  <span class="admin-label">About LEADS Agri</span>
                  <textarea v-model="footer.about" class="admin-textarea" />
                </label>
                <label class="admin-field">
                  <span class="admin-label">Newsletter text</span>
                  <textarea v-model="footer.subscribe" class="admin-textarea" />
                </label>
                <AdminNavLinksEditor
                  v-model="footer.quickLinks"
                  :destinations="linkDestinations"
                  title="Quick links"
                  add-label="Add quick link"
                />
                <AdminSocialLinksEditor v-model="footer.socials" />
              </template>

              <template v-else-if="inspectHomeDefinition">
                <template v-if="inspectTarget.blockType === 'homeHero' && currentSlide">
                  <div class="studio-slides" role="group" aria-label="Banners">
                    <button v-for="(slide, index) in slides" :key="index" type="button"
                      :aria-label="`Banner ${index + 1}`" :aria-pressed="slideIndex === index" @click="selectSlide(index)">
                      <img :src="slide.image || banners[index] || banners[0]" alt="">
                    </button>
                  </div>
                  <AdminImageField :key="slideIndex" :model-value="currentSlide.image || banners[slideIndex] || banners[0]" label="Banner image" @update:model-value="currentSlide.image = $event" />
                  <label class="admin-field">
                    <span class="admin-label">Title</span>
                    <input v-model="currentSlide.title" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Text</span>
                    <textarea v-model="currentSlide.description" class="admin-textarea" />
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Button text</span>
                    <input v-model="currentSlide.cta" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Button link</span>
                    <AdminDestinationSelect v-model="currentSlide.to" :destinations="linkDestinations" @update:model-value="currentSlide.external = /^https?:/.test($event)" />
                  </label>
                  <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" @click="openAdvancedEditor('/admin/hero')">
                    <AdminIcon name="external" :size="14" /> Manage banners
                  </button>
                </template>

                <template v-else-if="inspectTarget.blockType === 'homeSearch'">
                  <label class="admin-field">
                    <span class="admin-label">Search box text</span>
                    <input v-model="homepage.searchPlaceholder" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Search help text</span>
                    <input v-model="studioForm.pages.home.fields.searchHelper" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Popular searches title</span>
                    <input v-model="studioForm.pages.home.fields.popularLabel" class="admin-input" type="text">
                  </label>
                  <AdminStudioList v-model="studioForm.pages.home.fields.popular" label="Popular searches" item="search" separator="," />
                  <label class="admin-field">
                    <span class="admin-label">No result text</span>
                    <input v-model="studioForm.pages.home.fields.noSuggestions" class="admin-input" type="text">
                  </label>
                </template>

                <template v-else-if="inspectTarget.blockType === 'homeSolutions'">
                  <label class="admin-field">
                    <span class="admin-label">Title</span>
                    <input v-model="homepage.solutions.title" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Text</span>
                    <textarea v-model="homepage.solutions.text" class="admin-textarea" />
                  </label>
                </template>

                <template v-else-if="inspectTarget.blockType === 'homeSeeds'">
                  <AdminImageField v-model="studioForm.theme.seedBand" label="Background image" />
                  <label class="admin-field">
                    <span class="admin-label">Title</span>
                    <input v-model="homepage.seeds.title" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Text</span>
                    <textarea v-model="homepage.seeds.text" class="admin-textarea" />
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Button text</span>
                    <input v-model="homepage.seeds.cta" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Button link</span>
                    <AdminDestinationSelect v-model="studioForm.pages.home.fields.seedsCtaTo" :destinations="linkDestinations" />
                  </label>
                </template>

                <template v-else-if="inspectTarget.blockType === 'homeTips'">
                  <AdminImageField v-model="studioForm.theme.tipsBand" label="Background image" />
                  <label class="admin-field">
                    <span class="admin-label">Title</span>
                    <input v-model="homepage.tips.title" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Text</span>
                    <textarea v-model="homepage.tips.text" class="admin-textarea" />
                  </label>
                </template>

                <template v-else-if="inspectTarget.blockType === 'homeFarmers'">
                  <label class="admin-field">
                    <span class="admin-label">Title</span>
                    <input v-model="homepage.farmers.title" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Text</span>
                    <textarea v-model="homepage.farmers.text" class="admin-textarea" />
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Button text</span>
                    <input v-model="studioForm.pages.home.fields.farmersCta" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Button link</span>
                    <AdminDestinationSelect v-model="studioForm.pages.home.fields.farmersCtaUrl" :destinations="linkDestinations" />
                  </label>
                </template>

                <template v-else-if="inspectTarget.blockType === 'homeDealer'">
                  <AdminImageField v-model="studioForm.theme.dealerBand" label="Background image" />
                  <label class="admin-field">
                    <span class="admin-label">Title</span>
                    <input v-model="homepage.dealer.title" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Text</span>
                    <textarea v-model="homepage.dealer.text" class="admin-textarea" />
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Button text</span>
                    <input v-model="homepage.dealer.cta" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Dealer question</span>
                    <input v-model="studioForm.pages.home.fields.dealerSelect" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Dealer button text</span>
                    <input v-model="studioForm.pages.home.fields.dealerChoose" class="admin-input" type="text">
                  </label>
                </template>

                <template v-else-if="inspectTarget.blockType === 'homeNews'">
                  <label class="admin-field">
                    <span class="admin-label">Title</span>
                    <input v-model="homepage.news.title" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Text</span>
                    <textarea v-model="homepage.news.text" class="admin-textarea" />
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">View all text</span>
                    <input v-model="studioForm.pages.home.fields.viewAllNews" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">View all link</span>
                    <AdminDestinationSelect v-model="studioForm.pages.home.fields.viewAllNewsTo" :destinations="linkDestinations" />
                  </label>
                </template>

                <AdminImageField v-else-if="inspectTarget.blockType === 'homeDigisaka'" v-model="studioForm.theme.digisakaBand" label="Banner image" />
              </template>

              <template v-else-if="inspectTarget.blockType === 'pageHeading' && inspectPage">
                <div class="builder-inspector-group">
                  <h3>Text</h3>
                  <label class="admin-field">
                    <span class="admin-label">Page title</span>
                    <input v-model="inspectPage.title" class="admin-input" type="text">
                  </label>
                  <label class="admin-field">
                    <span class="admin-label">Page summary</span>
                    <textarea v-model="inspectPage.summary" class="admin-textarea" />
                  </label>
                </div>
                <div class="builder-inspector-group">
                  <h3>Image</h3>
                  <AdminImageField v-model="inspectPage.backgroundImage" label="Page title image" />
                </div>
              </template>

              <AdminStudioFields
                v-else-if="inspectFields.length && inspectBlock" :values="inspectBlock.props" :fields="inspectFields"
                :destinations="linkDestinations" @change="setInspectBlockProp"
              />
              <template v-else-if="inspectDefinition?.functional && activeSchema && activePage">
                <AdminStudioFields :values="pageFieldValues" :fields="sectionFields" :destinations="linkDestinations" @change="setPageValue" />
                <AdminStudioStories v-if="activeSchema.blocks" v-model="activePage.blocks" />
                <button v-if="activeSchema.advancedTo" class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="openAdvancedEditor(activeSchema.advancedTo)">
                  <AdminIcon name="external" :size="14" /> {{ activeSchema.advancedLabel }}
                </button>
              </template>
              <div v-else class="builder-info-card">
                <strong>Page content</strong>
                <p>Select Open full editor to change the text.</p>
              </div>

            </div>

            <div class="studio-toolkit-foot">
              <template v-if="activeIndex >= 0">
                <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" aria-label="Move section up" :disabled="activeIndex === 0" @click="moveSelection(-1)">
                  <AdminIcon name="chevronLeft" :size="13" style="transform: rotate(90deg);" />
                </button>
                <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" aria-label="Move section down" :disabled="activeIndex >= pageOrder.length - 1" @click="moveSelection(1)">
                  <AdminIcon name="chevronRight" :size="13" style="transform: rotate(90deg);" />
                </button>
              </template>
              <template v-if="inspectTarget.kind === 'block' && !inspectHomeDefinition">
                <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" @click="toggleInspectBlock">
                  <AdminIcon :name="inspectBlock?.hidden ? 'eye' : 'eyeOff'" :size="13" />
                  {{ inspectBlock?.hidden ? 'Show' : 'Hide' }}
                </button>
                <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" @click="duplicateInspectBlock">
                  <AdminIcon name="copy" :size="13" />
                  Duplicate
                </button>
                <button class="admin-btn admin-btn-danger admin-btn-sm" type="button" aria-label="Remove section" @click="removeInspectBlock">
                  <AdminIcon name="trash" :size="13" />
                </button>
              </template>

              <button class="admin-btn admin-btn-soft admin-btn-sm studio-toolkit-open" type="button" @click="openInspectInEditor">
                <AdminIcon name="layout" :size="13" />
                {{ inspectOpenLabel }}
              </button>
            </div>
          </div>

          <AdminStudioAdvance
            v-if="selectionVisible && inspector === 'advance' && previewFrame" :key="styleKey"
            :settings="elementStyle.advanced" :theme="studioForm.theme" :frame="previewFrame" :target-key="styleKey"
            :image="scope === 'part' && !!inspectTarget?.isImage" :text="scope === 'part' && !!inspectTarget?.canFrameText"
            :label="scope === 'part' ? inspectTitle + ' · ' + partLabel : inspectTitle + ' · Section'"
            @change="changeAdvanced" @reset="changeAdvanced()" @drag="draggedShape = $event"
            @back="inspector = previousInspector" @close="inspector = null"
          />

          <AdminStudioAdjust
            v-if="selectionVisible && inspector === 'adjust'" :key="styleKey"
            :settings="elementStyle" :theme="studioForm.theme" :text-style="partText" :part="scope === 'part'" :margins="marginMode"
            :image="scope === 'part' && !!inspectTarget?.isImage"
            @change="changeAppearance" @reset="changeAppearance()" @advance="openAdvance('adjust')"
            @step="(side, direction) => boxControls?.step(side, direction)" @spacing="marginMode = $event"
          />

          <div class="studio-preview-stage">
            <div class="studio-preview-device" :class="[`is-${previewDevice}`, { 'is-loading': previewLoading }]">
              <iframe
                v-if="previewMounted" ref="previewFrame" :key="previewNonce" :src="previewSrc"
                title="Live website editor" @load="onPreviewFrameLoad"
              />
              <AdminStudioResize
                v-if="selectionVisible && previewFrame && !drag && (!inspector || inspector === 'adjust')"
                ref="boxControls" :key="styleKey" :frame="previewFrame" :target-key="styleKey" :settings="elementStyle" :margins="marginMode"
                :part="scope === 'part'" :movable="activeIndex >= 0" :label="inspectTitle"
                @resize="changeAppearance" @move="changeAppearance({ offset: $event })"
                @track="trackSection" @drop="moveSelection()" @reorder="moveSelection" @cancel="endVisualDrag"
              />
              <div v-if="draggedShape" class="studio-drop-surface" @dragover.prevent @drop.prevent="dropShape">
                <span>Drop to fit the selected {{ partLabel.toLowerCase() }} in this shape.</span>
              </div>
              <i v-if="!drag && marker !== null" class="studio-insert-line" :style="{ top: marker + 'px' }" />
              <div v-if="drag" class="studio-drop-surface" @dragover.prevent="dragOver" @drop.prevent="drop()">
                <span v-if="drag.kind === 'theme'">Drop here to change all pages.</span>
                <span v-else>Drop {{ drag.label }} at the line.</span>
                <i v-if="marker !== null" :style="{ top: marker + 'px' }" />
              </div>
              <div v-if="previewLoading" class="studio-preview-loading">
                <img class="studio-preview-loading-logo" :src="studio.header.logo" alt="LEADS Agri">
                <template v-if="!previewStalled">
                  <AdminIcon name="refresh" :size="22" class="admin-spin" />
                  <strong>Opening the page…</strong>
                </template>
                <template v-else>
                  <strong>The page did not open.</strong>
                  <button class="admin-btn admin-btn-primary admin-btn-sm" type="button" @click="refreshPreview">
                    <AdminIcon name="refresh" :size="14" />Reload preview
                  </button>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <AdminStudioTour v-if="previewOpen && tourOpen" @close="dismissTour" />

    <div v-if="studioClosing" class="studio-closing-screen">
      <img :src="studio.header.logo" alt="LEADS Agri">
      <span class="studio-closing-spinner"><AdminIcon name="refresh" :size="20" class="admin-spin" /></span>
      <strong>Back to modules</strong>
      <span>Closing the live editor…</span>
    </div>

    <AdminSaveBar
      v-if="!previewOpen"
      :dirty="dirty"
      :saving="saving"
      :saved-at="savedAt"
      label="Publish site"
      @save="publish"
    >
      <template #secondary>
        <button class="admin-btn admin-btn-ghost" type="button" @click="openPreview">
          <AdminIcon name="eye" :size="14" />
          Live preview
        </button>
      </template>
    </AdminSaveBar>
  </AdminModuleShell>
</template>
