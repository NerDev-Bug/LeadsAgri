<script setup lang="ts">
import {
  asset,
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
  slides,
  solutions,
  studio,
  tips,
  tipsIntro,
  type FooterLink,
  type SocialLink,
  type StudioPageBlock,
  type StudioSettings,
  type StudioTextStyle,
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
  help?: string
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
      { key: 'body', label: 'Fallback body', type: 'textarea' },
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
      { key: 'topics', label: 'Inquiry topics', type: 'textarea', help: 'Separate topics with |' },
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

const sectionMeta: Record<string, { key: string, label: string, description: string, icon: string }> = {
  solutions: { key: 'solutions', label: 'Crop Solutions', description: 'The crop card section on the homepage.', icon: 'sprout' },
  seeds: { key: 'seeds', label: 'Hybrid Rice Seeds', description: 'The seed variety feature band on the homepage.', icon: 'package' },
  tips: { key: 'tips', label: 'Kaagapay Tips', description: 'The practical knowledge cards section.', icon: 'bulb' },
  digisaka: { key: 'digisaka', label: 'Digisaka', description: 'The full-width app feature banner.', icon: 'sparkle' },
  farmers: { key: 'farmers', label: 'Real Farmers', description: 'The farmer stories and Facebook video carousel.', icon: 'users' },
  dealer: { key: 'dealer', label: 'Where to Buy', description: 'The dealer locator band with the Philippines map.', icon: 'pin' },
  news: { key: 'news', label: 'Latest News', description: 'The latest three news cards on the homepage.', icon: 'news' },
}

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
      { key: 'imagePosition', label: 'Image side (left or right)' },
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
  homeHero: { label: 'Main banner and search', description: 'The homepage banner and search.', icon: 'slides', key: 'hero' },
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
    title: 'New content section',
    body: 'Add your page content here.',
    image: '',
    imageAlt: '',
    imagePosition: 'right',
    ctaLabel: '',
    ctaTo: '',
  },
  ctaBand: {
    title: 'Ready to grow with LEADS Agri?',
    text: 'Add a short supporting line for this call to action.',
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

function paletteForPage(key: string) {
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
const activePage = computed(() => activeSchema.value ? studioForm.value.pages[activeView.value] : null)
const activeStructure = computed<StudioPageBlock[]>(() => activePage.value?.structure || [])
const selectedStructureBlock = computed(() => activeStructure.value.find(block => block.id === selectedStructureBlockId.value) || null)
const selectedBlockDefinition = computed(() => selectedStructureBlock.value ? blockDefinitions[selectedStructureBlock.value.type] : null)

function addStructureBlock(type: string) {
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

  page.structure.push(block)
  selectedStructureBlockId.value = block.id
  structureTab.value = 'structure'
}

function removeStructureBlock(index: number) {
  const page = activePage.value
  if (!page?.structure) return
  const [removed] = page.structure.splice(index, 1)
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

function blockProp(key: string) {
  const value = selectedStructureBlock.value?.props[key]
  return typeof value === 'string' ? value : ''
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

const detailsMeta = {
  key: 'details',
  label: 'Page details',
  description: 'Search help text, popular searches, and homepage buttons.',
  icon: 'sparkle',
}

const selected = computed(() => {
  if (selectedKey.value === 'hero') {
    return {
      key: 'hero',
      label: 'Banner and search',
      description: 'The top of the homepage. Use the banner editor to change the images and text.',
      icon: 'slides',
    }
  }
  if (selectedKey.value === 'footer') {
    return {
      key: 'footer',
      label: 'Bottom bar',
      description: 'Shared text and newsletter at the bottom of every page.',
      icon: 'footer',
    }
  }
  if (selectedKey.value === 'details') return detailsMeta
  return sectionMeta[selectedKey.value] || detailsMeta
})

function snapshot() {
  return JSON.stringify({
    layout: layout.value,
    homepage: homepage.value,
    footer: footer.value,
    studio: studioForm.value,
  })
}

const baseline = ref(snapshot())
const dirty = computed(() => snapshot() !== baseline.value)

const history = ref<string[]>([baseline.value])
const historyIndex = ref(0)
const layersOpen = ref(false)
let historyTimer: ReturnType<typeof setTimeout> | undefined
let suppressHistory = false

const canUndo = computed(() => historyIndex.value > 0)
const canRedo = computed(() => historyIndex.value < history.value.length - 1)

function pushHistory(state: string) {
  if (suppressHistory) return
  if (history.value[historyIndex.value] === state) return

  history.value = history.value.slice(0, historyIndex.value + 1)
  history.value.push(state)
  if (history.value.length > 100) history.value.shift()
  historyIndex.value = history.value.length - 1
}

watch(() => snapshot(), (state) => {
  if (suppressHistory) return
  if (historyTimer) clearTimeout(historyTimer)
  historyTimer = setTimeout(() => pushHistory(state), 450)
})

function restoreHistory(state: string) {
  suppressHistory = true
  const data = JSON.parse(state) as {
    layout: string[]
    homepage: typeof homepage.value
    footer: typeof footer.value
    studio: typeof studioForm.value
  }

  layout.value = data.layout
  homepage.value = data.homepage
  footer.value = data.footer
  studioForm.value = data.studio
  closeInspectToolkit()

  nextTick(() => {
    setTimeout(() => {
      suppressHistory = false
    }, 30)
  })
}

function undo() {
  if (!canUndo.value) return
  if (historyTimer) clearTimeout(historyTimer)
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
  selectedStructureBlockId.value = copy.id
}

function duplicateInspectBlock() {
  if (!inspectBlock.value) return
  duplicateStructureBlock(inspectBlock.value)
  closeInspectToolkit()
}

function focusBlockOnSite(blockId: string) {
  inspectMode.value = true
  layersOpen.value = false

  nextTick(() => {
    const frame = previewFrame.value
    const element = frame?.contentWindow?.document.querySelector(`[data-studio-block="${blockId}"]`)
    if (!element) return
    element.dispatchEvent(new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      view: frame?.contentWindow,
    }))
  })
}

function onStudioKeydown(event: KeyboardEvent) {
  if (tourOpen.value) return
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
  if (event.key === 'Escape') {
    closeInspectToolkit()
    layersOpen.value = false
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

function themeColor(key: string) {
  return (studioForm.value.theme as unknown as Record<string, string>)[key] || '#000000'
}

function setThemeColor(key: string, value: string) {
  (studioForm.value.theme as unknown as Record<string, string>)[key] = value
}

function addBlock() {
  activePage.value?.blocks.push({ title: 'New story section', body: '' })
}

function removeBlock(index: number) {
  activePage.value?.blocks.splice(index, 1)
}



const previewNav = computed(() => studioForm.value.header.nav)

const linkDestinations = useAdminDestinations()

const previewOpen = ref(!route.query.view)
const previewLoading = ref(!route.query.view)
const previewReady = ref(false)
const previewMounted = ref(false)
const previewStalled = ref(false)
const studioClosing = ref(false)
const tourOpen = ref(!route.query.view)
const previewDevice = ref<'desktop' | 'tablet' | 'mobile'>('desktop')
const previewRoute = ref('/')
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

interface InspectTarget {
  kind: 'block' | 'global'
  global: string
  pageKey: string
  blockId: string
  blockType: string
  text: string
  hasText: boolean
  isImage: boolean
  tag: string
  textKey: string
  textStyle?: StudioTextStyle
  rect: { x: number, y: number, width: number, height: number }
}

const inspectMode = ref(true)
const inspectTarget = ref<InspectTarget | null>(null)
const inspectPosition = ref({ left: 16, top: 16 })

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
const isImageField = (field: StudioFieldDef) =>
  field.type === 'image' || field.key.startsWith('image') || field.key === 'alt'
const inspectImageFields = computed(() => inspectFields.value.filter(field => isImageField(field)))
const inspectTextFields = computed(() => inspectFields.value.filter(field => !isImageField(field)))
const inspectHomeDefinition = computed(() => {
  const target = inspectTarget.value
  return target?.pageKey === 'home' ? homeBlockDefinitions[target.blockType] || null : null
})
const homeInspectIndex = computed(() => {
  const key = inspectHomeDefinition.value?.key
  return key && key !== 'hero' && key !== 'search' ? layout.value.indexOf(key) : -1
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
  if (inspectTarget.value?.blockType === 'homeDigisaka') return 'Open image editor'
  if (inspectHomeDefinition.value) return 'Open homepage editor'
  if (inspectTarget.value?.kind === 'global') return 'Open full editor'
  return 'Open full editor'
})

const inspectTextKey = computed(() => inspectTarget.value?.textKey || '')
const inspectTextLabel = computed(() => {
  const tag = inspectTarget.value?.tag || ''
  if (tag === 'h1') return 'Main heading'
  if (tag === 'h2') return 'Section heading'
  if (/^h[3-6]$/.test(tag)) return 'Small heading'
  if (tag === 'a') return 'Link'
  if (tag === 'button') return 'Button text'
  if (tag === 'li') return 'List text'
  if (tag === 'label') return 'Label'
  return 'Text'
})
const inspectTextStyle = computed<StudioTextStyle>(() => {
  const target = inspectTarget.value
  if (!target) return {}

  const fallback: StudioTextStyle = target.textStyle || {
    fontFamily: studioForm.value.theme.bodyFont,
    fontSize: studioForm.value.theme.bodySize,
    fontWeight: 400,
    lineHeight: studioForm.value.theme.lineHeight,
  }
  const stored = inspectTextKey.value ? studioForm.value.textStyles[inspectTextKey.value] : undefined
  return { ...fallback, ...(stored || {}) }
})
const inspectTextHasOverride = computed(() => Boolean(
  inspectTextKey.value && studioForm.value.textStyles[inspectTextKey.value],
))

function setInspectTextStyle(value: StudioTextStyle) {
  if (!inspectTextKey.value) return
  studioForm.value.textStyles[inspectTextKey.value] = value
}

function resetInspectTextStyle() {
  if (inspectTextKey.value) delete studioForm.value.textStyles[inspectTextKey.value]
}

function moveHomeSection(direction: number) {
  const key = inspectHomeDefinition.value?.key
  if (!key) return
  const index = layout.value.indexOf(key)
  if (index < 0) return
  move(index, direction)
}

const homeBlockIdByKey: Record<string, string> = {
  hero: 'home-hero',
  search: 'home-search',
  solutions: 'home-solutions',
  seeds: 'home-seeds',
  tips: 'home-tips',
  digisaka: 'home-digisaka',
  farmers: 'home-farmers',
  dealer: 'home-dealer',
  news: 'home-news',
}

const homeLayerSections = computed(() => {
  const fixed = Object.values(homeBlockDefinitions)
    .filter(definition => definition.key === 'hero' || definition.key === 'search')
    .map(definition => ({
      key: definition.key,
      label: definition.label,
      icon: definition.icon,
      blockId: homeBlockIdByKey[definition.key],
      fixed: true,
      index: -1,
    }))

  const body = layout.value.map((key, index) => {
    const definition = Object.values(homeBlockDefinitions).find(item => item.key === key)
    return {
      key,
      label: definition?.label || key,
      icon: definition?.icon || 'layout',
      blockId: homeBlockIdByKey[key] || '',
      fixed: false,
      index,
    }
  })

  return [...fixed, ...body]
})

function moveHomeLayer(index: number, direction: number) {
  move(index, direction)
}

watch(layersOpen, (open) => {
  if (open) closeInspectToolkit()
})

function openAdvancedEditor(path: string) {
  previewOpen.value = false
  closeInspectToolkit()
  navigateTo(path)
}

function positionInspectToolkit(rect: InspectTarget['rect']) {
  const frame = previewFrame.value
  if (!frame) return

  const frameRect = frame.getBoundingClientRect()
  const width = 376
  const margin = 16
  let left = frameRect.left + rect.x + 24
  let top = frameRect.top + rect.y

  if (left + width > window.innerWidth - margin) {
    left = frameRect.left + rect.x - width - 16
  }

  left = Math.max(margin, Math.min(left, window.innerWidth - width - margin))
  top = Math.max(78, Math.min(top, window.innerHeight - 460))
  inspectPosition.value = { left, top }
}

function inspectBlockProp(key: string) {
  const value = inspectBlock.value?.props[key]
  return typeof value === 'string' ? value : ''
}

function setInspectBlockProp(key: string, value: string) {
  if (inspectBlock.value) inspectBlock.value.props[key] = value
}

function closeInspectToolkit() {
  inspectTarget.value = null
  previewFrame.value?.contentWindow?.postMessage({ type: 'leads:clear-active' }, window.location.origin)
}

function moveInspectBlock(direction: number) {
  if (inspectBlockIndex.value < 0) return
  moveStructureBlock(inspectBlockIndex.value, direction)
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

  if (target.pageKey === 'home' && inspectHomeDefinition.value) {
    if (target.blockType === 'homeDigisaka') {
      activeView.value = 'theme'
      await nextTick()
      themeFocus.value = 'bands'
    }
    else {
      activeView.value = 'home'
      await nextTick()
      selectedKey.value = target.blockType === 'homeSearch'
        ? 'details'
        : inspectHomeDefinition.value.key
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
const newPageTitle = ref('')
const newPageError = ref('')

function openNewPage() {
  newPageTitle.value = ''
  newPageError.value = ''
  newPageOpen.value = true
}

function closeNewPage() {
  newPageOpen.value = false
}

function normalizeRoute(value: string) {
  const cleaned = value.trim().toLowerCase().replace(/\s+/g, '-')
  if (!cleaned) return ''
  return `/${cleaned.replace(/^\/+/, '').replace(/\/+$/, '')}`
}

async function createCustomPage() {
  const title = newPageTitle.value.trim()
  const route = normalizeRoute(title)

  if (!title) {
    newPageError.value = 'Give the page a title.'
    return
  }
  if (!route || route === '/') {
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

  let key = `custom-${route.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'page'}`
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
        type: 'richText',
        hidden: false,
        props: {
          ...clone(defaultBlockProps.richText),
          title,
          body: 'Add your page content here. Use the Structure tab to add more sections.',
        },
      },
    ],
  }

  activeView.value = key
  await nextTick()
  structureTab.value = 'structure'
  selectedStructureBlockId.value = introId
  newPageOpen.value = false
  layersOpen.value = false

  if (previewOpen.value) {
    storePreviewDraft()
    previewReady.value = false
    previewLoading.value = true
    previewNonce.value += 1
    previewRoute.value = route
  }

  push('Draft page created. Publish the site to show the page.', 'info')
}

function deleteCustomPage() {
  const page = activePage.value
  if (!page?.custom) return
  if (!window.confirm(`Delete “${page.title}”? This removes the page on the next publish.`)) return

  delete studioForm.value.pages[activeView.value]
  activeView.value = 'home'
  selectedStructureBlockId.value = null
  layersOpen.value = false

  if (previewOpen.value) {
    storePreviewDraft()
    previewReady.value = false
    previewLoading.value = true
    previewNonce.value += 1
    previewRoute.value = '/'
  }

  push('Page removed from the draft. Publish the site to update the frontend.', 'info')
}

const currentStudioRoute = computed(() => {
  if (activeView.value === 'home' || activeView.value === 'theme') return '/'
  return activeSchema.value?.route || '/'
})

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

const previewSrc = computed(() => {
  const [path, query = ''] = previewRoute.value.split('?')
  const params = new URLSearchParams(query)
  params.set('studioPreview', '1')
  params.set('studioNonce', String(previewNonce.value))
  if (activePage.value) params.set('previewPage', activeView.value)
  return `${path}?${params.toString()}`
})

function storePreviewDraft() {
  if (!import.meta.client) return
  sessionStorage.setItem('leads:studio-preview', JSON.stringify(buildDraftPayload()))
}

function sendPreviewDraft() {
  if (!previewOpen.value || !previewReady.value) return
  previewFrame.value?.contentWindow?.postMessage({
    type: 'leads:preview',
    payload: buildDraftPayload(),
  }, window.location.origin)
}

function openPreview() {
  closeInspectToolkit()
  tourOpen.value = true
  if (previewStallTimer) clearTimeout(previewStallTimer)
  previewRoute.value = currentStudioRoute.value
  previewReady.value = false
  previewStalled.value = false
  previewLoading.value = true
  previewNonce.value += 1
  storePreviewDraft()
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

function leaveStudio() {
  if (studioClosing.value) return
  studioClosing.value = true
  setTimeout(() => navigateTo('/admin'), 220)
}

function refreshPreview() {
  closeInspectToolkit()
  if (previewStallTimer) clearTimeout(previewStallTimer)
  storePreviewDraft()
  previewReady.value = false
  previewStalled.value = false
  previewLoading.value = true
  previewNonce.value += 1
}

function onPreviewMessage(event: MessageEvent) {
  if (event.origin !== window.location.origin) return
  const data = event.data as { type?: string, nonce?: string, payload?: InspectTarget } | null
  if (!data || (data.nonce || '') !== String(previewNonce.value)) return

  if (data.type === 'leads:preview-ready') {
    previewReady.value = true
    sendPreviewDraft()
    sendInspectMode()
  }
  if (data.type === 'leads:preview-applied') {
    previewLoading.value = false
    previewStalled.value = false
    if (previewStallTimer) clearTimeout(previewStallTimer)
  }
  if (data.type === 'leads:inspect' && data.payload) {
    inspectTarget.value = data.payload
    if (data.payload.pageKey && studioForm.value.pages[data.payload.pageKey]) {
      activeView.value = data.payload.pageKey
    }
    positionInspectToolkit(data.payload.rect)
  }
  if (data.type === 'leads:inspect-cleared' || data.type === 'leads:inspect-scroll') {
    closeInspectToolkit()
  }
}

function onPreviewFrameLoad() {
  if (previewStallTimer) clearTimeout(previewStallTimer)
  previewStallTimer = setTimeout(() => {
    if (previewLoading.value) previewStalled.value = true
  }, 6000)
}

watch(previewRoute, () => {
  closeInspectToolkit()
  if (previewRoute.value === '/') {
    activeView.value = 'home'
  }
  else {
    const schema = allPageSchemas.value.find(page => page.route === previewRoute.value)
    if (schema) activeView.value = schema.key
  }

  if (!previewOpen.value) return
  storePreviewDraft()
  previewReady.value = false
  previewLoading.value = true
  previewNonce.value += 1
})

watch(previewDevice, closeInspectToolkit)
watch(inspectMode, sendInspectMode)

watch(() => JSON.stringify(buildDraftPayload()), () => {
  if (!previewOpen.value) return
  storePreviewDraft()
  if (previewTimer) clearTimeout(previewTimer)
  previewTimer = setTimeout(sendPreviewDraft, 180)
})

watch(previewOpen, (open) => {
  if (!import.meta.client) return
  if (!open) tourOpen.value = false
  document.body.style.overflow = open ? 'hidden' : ''
}, { immediate: true })

onMounted(() => {
  window.addEventListener('message', onPreviewMessage)
  window.addEventListener('keydown', onStudioKeydown)

  // The dedicated Theme/Page modules use the focused editor. The main Site
  // Studio entry opens the immersive live website by default.
  if (!route.query.view) {
    tourOpen.value = true
    previewRoute.value = currentStudioRoute.value
    storePreviewDraft()
    previewMounted.value = true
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
  layout.value = [...defaultBuilderLayout]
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
    push('Every social channel needs a name and a profile URL.', 'error')
    return
  }

  saving.value = true

  try {
    const payload = buildDraftPayload()

    await saveMany(Object.entries(payload).map(([key, value]) => ({ key, value })))

    baseline.value = snapshot()
    savedAt.value = 'just now'
    push('Site content, layout, and theme published to the website.')
  }
  catch {
    push('Could not publish the site changes. Please check your connection and try again.', 'error')
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <AdminModuleShell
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

    <div class="builder-studio-nav">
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
          <span>· {{ activeView === 'home' ? 'Drag sections, then publish.' : activeView === 'theme' ? 'Colors, top bar, bottom bar, and section images.' : activeSchema?.route }}</span>
        </div>
        <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="openNewPage">
          <AdminIcon name="plus" :size="13" />
          New page
        </button>
      </div>
    </div>

    <!-- HOMEPAGE BUILDER -->
    <div v-if="activeView === 'home'" class="builder-layout">
      <aside class="builder-panel builder-layers">
        <div class="builder-panel-head">
          <div>
            <h2>Page layers</h2>
            <p>Drag sections into their new order.</p>
          </div>
          <span class="admin-pill">{{ layout.length }} body</span>
        </div>

        <div class="builder-layer-list">
          <button
            class="builder-layer is-fixed"
            :class="{ 'is-selected': selectedKey === 'hero' }"
            type="button"
            @click="selectedKey = 'hero'"
          >
            <span class="builder-layer-icon"><AdminIcon name="slides" :size="15" /></span>
            <span class="builder-layer-copy">
              <strong>Banner and search</strong>
              <small>Always at the top</small>
            </span>
            <span class="admin-pill">Always shown</span>
          </button>

          <button
            class="builder-layer is-fixed"
            :class="{ 'is-selected': selectedKey === 'details' }"
            type="button"
            @click="selectedKey = 'details'"
          >
            <span class="builder-layer-icon"><AdminIcon name="sparkle" :size="15" /></span>
            <span class="builder-layer-copy">
              <strong>Page details</strong>
              <small>Search help and buttons</small>
            </span>
            <span class="admin-pill">Fixed</span>
          </button>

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
              <strong>{{ sectionMeta[key]?.label }}</strong>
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
            <div
              class="builder-hero-preview"
              :class="{ 'is-selected': selectedKey === 'hero' }"
              :style="{ backgroundImage: `url(${slides[0]?.image || '/leads/banner-1.webp'})` }"
              @click="selectedKey = 'hero'"
            >
              <div class="builder-hero-copy">
                <span class="builder-preview-kicker">Homepage hero</span>
                <h2>{{ slides[0]?.title || 'Your homepage headline' }}</h2>
                <p>{{ slides[0]?.description || 'Add a short supporting line for farmers.' }}</p>
                <span class="builder-preview-cta">{{ slides[0]?.cta || 'Learn more' }} ›</span>
              </div>
            </div>

            <div class="builder-search-preview" @click="selectedKey = 'details'">
              <AdminIcon name="search" :size="12" />
              <span>{{ homepage.searchPlaceholder }}</span>
            </div>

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
                  {{ sectionMeta[key]?.label }}
                </span>

                <div v-if="key === 'solutions'" class="builder-preview-pad">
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
              <p>The opening carousel stays fixed at the top of the page. Its content is edited in the hero panel.</p>
            </div>
            <div class="builder-mini-list">
              <div v-for="(slide, index) in slides.slice(0, 3)" :key="index" class="builder-mini-item">
                <img :src="slide.image" alt="">
                <strong>{{ slide.title }}</strong>
                <span class="builder-mini-count">{{ index + 1 }}</span>
              </div>
            </div>
            <label class="admin-field">
              <span class="admin-label">Search placeholder</span>
              <input v-model="homepage.searchPlaceholder" class="admin-input" type="text">
            </label>
            <NuxtLink class="builder-advanced-link" to="/admin/hero">
              Edit hero slides
              <AdminIcon name="external" :size="13" />
            </NuxtLink>
          </template>

          <template v-else-if="selectedKey === 'details'">
            <label class="admin-field">
              <span class="admin-label">Search help text</span>
              <input v-model="studioForm.pages.home.fields.searchHelper" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Popular searches title</span>
              <input v-model="studioForm.pages.home.fields.popularLabel" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Popular searches list</span>
              <input v-model="studioForm.pages.home.fields.popular" class="admin-input" type="text">
              <span class="admin-help">Separate searches with commas.</span>
            </label>
            <label class="admin-field">
              <span class="admin-label">Farmers button text</span>
              <input v-model="studioForm.pages.home.fields.farmersCta" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Farmers button link</span>
              <AdminDestinationSelect v-model="studioForm.pages.home.fields.farmersCtaUrl" :destinations="linkDestinations" />
            </label>
            <label class="admin-field">
              <span class="admin-label">View all news text</span>
              <input v-model="studioForm.pages.home.fields.viewAllNews" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">View all news link</span>
              <AdminDestinationSelect v-model="studioForm.pages.home.fields.viewAllNewsTo" :destinations="linkDestinations" />
            </label>
            <label class="admin-field">
              <span class="admin-label">Seeds button link</span>
              <AdminDestinationSelect v-model="studioForm.pages.home.fields.seedsCtaTo" :destinations="linkDestinations" />
            </label>
            <label class="admin-field">
              <span class="admin-label">Dealer button link</span>
              <AdminDestinationSelect v-model="studioForm.pages.home.fields.dealerCtaTo" :destinations="linkDestinations" />
            </label>
            <label class="admin-field">
              <span class="admin-label">Dealer question</span>
              <input v-model="studioForm.pages.home.fields.dealerSelect" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Dealer button text</span>
              <input v-model="studioForm.pages.home.fields.dealerChoose" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Dealer button link</span>
              <AdminDestinationSelect v-model="studioForm.pages.home.fields.dealerChooseTo" :destinations="linkDestinations" />
            </label>
            <label class="admin-field">
              <span class="admin-label">Search empty suggestion</span>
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
            <NuxtLink class="builder-advanced-link" to="/admin/news">
              Edit news cards & articles
              <AdminIcon name="external" :size="13" />
            </NuxtLink>
          </template>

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
    <div v-else-if="activeView === 'theme'" class="builder-layout">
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
                <p>This preview uses your published color tokens and surfaces.</p>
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
            <h2>Theme inspector</h2>
            <p>Edit global site styling.</p>
          </div>
          <AdminIcon name="image" :size="16" style="color: #71906f;" />
        </div>

        <div class="builder-inspector-body">
          <template v-if="themeFocus === 'palette'">
            <div class="builder-inspector-group">
              <h3>Colors</h3>
              <p class="group-hint">Choose a color for each part of the site.</p>
              <label v-for="field in [
                { key: 'primary', label: 'Main green' },
                { key: 'primaryDark', label: 'Main green hover' },
                { key: 'deep', label: 'Dark green' },
                { key: 'accent', label: 'Leaf green' },
                { key: 'soft', label: 'Light green' },
                { key: 'pageBackground', label: 'Page background' },
                { key: 'heading', label: 'Heading text' },
                { key: 'body', label: 'Main text' },
              ]" :key="field.key" class="admin-field">
                <span class="admin-label">{{ field.label }}</span>
                <div class="builder-color-row">
                  <input :value="themeColor(field.key)" type="color" @input="setThemeColor(field.key, ($event.target as HTMLInputElement).value)">
                </div>
              </label>
            </div>
          </template>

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
                description="These links show in two columns at the bottom."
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
    <div v-else class="builder-layout">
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
              <span>{{ studioForm.header.nav[0]?.label || 'Home' }} / {{ activePage?.title || activeSchema?.label }}</span>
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
            <template v-for="field in activeSchema?.fields || []" :key="field.key">
              <AdminImageField
                v-if="field.type === 'image'"
                :model-value="pageValue(field.key)"
                :label="field.label"
                @update:model-value="setPageValue(field.key, $event)"
              />
              <label v-else-if="field.key === '$ctaTo'" class="admin-field">
                <span class="admin-label">{{ field.label }}</span>
                <AdminDestinationSelect :model-value="pageValue(field.key)" :destinations="linkDestinations" @update:model-value="setPageValue(field.key, $event)" />
              </label>
              <label v-else-if="field.type === 'textarea'" class="admin-field">
                <span class="admin-label">{{ field.label }}</span>
                <textarea class="admin-textarea" :value="pageValue(field.key)" @input="setPageValue(field.key, ($event.target as HTMLTextAreaElement).value)" />
                <span v-if="field.help" class="admin-help">{{ field.help }}</span>
              </label>
              <label v-else class="admin-field">
                <span class="admin-label">{{ field.label }}</span>
                <input class="admin-input" type="text" :value="pageValue(field.key) || undefined" @input="setPageValue(field.key, ($event.target as HTMLInputElement).value)">
                <span v-if="field.help" class="admin-help">{{ field.help }}</span>
              </label>
            </template>
          </div>

          <div v-if="activeSchema?.blocks" class="builder-inspector-group">
            <h3>Story blocks</h3>
            <div v-for="(block, index) in activePage?.blocks || []" :key="index" class="builder-block-card">
              <label class="admin-field">
                <span class="admin-label">Section title</span>
                <input v-model="block.title" class="admin-input" type="text">
              </label>
              <label class="admin-field">
                <span class="admin-label">Block body</span>
                <textarea v-model="block.body" class="admin-textarea" />
              </label>
              <button class="admin-btn admin-btn-danger admin-btn-sm" type="button" @click="removeBlock(index)">
                <AdminIcon name="trash" :size="13" />
                Remove block
              </button>
            </div>
            <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="addBlock">
              <AdminIcon name="plus" :size="13" />
              Add story block
            </button>
          </div>

          <NuxtLink v-if="activeSchema?.advancedTo" class="builder-advanced-link" :to="activeSchema.advancedTo">
            {{ activeSchema.advancedLabel }}
            <AdminIcon name="external" :size="13" />
          </NuxtLink>
          </template>

          <template v-else>
            <div class="builder-inspector-group">
              <h3>Page structure</h3>
              <p class="group-hint">Drag sections to reorder them, hide them, or add a new section. Use Live preview to see the real page.</p>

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

              <template v-if="selectedBlockDefinition?.fields?.length">
                <template v-for="field in selectedBlockDefinition.fields" :key="field.key">
                  <AdminImageField
                    v-if="field.type === 'image'"
                    :model-value="blockProp(field.key)"
                    :label="field.label"
                    @update:model-value="setBlockProp(field.key, $event)"
                  />
                  <label v-else-if="field.key === 'ctaTo'" class="admin-field">
                    <span class="admin-label">{{ field.label }}</span>
                    <AdminDestinationSelect :model-value="blockProp(field.key)" :destinations="linkDestinations" @update:model-value="setBlockProp(field.key, $event)" />
                  </label>
                  <label v-else-if="field.type === 'textarea'" class="admin-field">
                    <span class="admin-label">{{ field.label }}</span>
                    <textarea class="admin-textarea" :value="blockProp(field.key)" @input="setBlockProp(field.key, ($event.target as HTMLTextAreaElement).value)" />
                  </label>
                  <label v-else class="admin-field">
                    <span class="admin-label">{{ field.label }}</span>
                    <input class="admin-input" type="text" :value="blockProp(field.key) || undefined" @input="setBlockProp(field.key, ($event.target as HTMLInputElement).value)">
                  </label>
                </template>
              </template>

              <div v-else class="builder-info-card">
                <strong>Content section</strong>
                <p>This block reads its content from the Content tab. Use the Content tab to edit its copy, then return here to move it.</p>
              </div>
            </div>

            <div v-else class="builder-info-card">
              <strong>Select a section</strong>
              <p>Choose a block above to edit its settings or move it.</p>
            </div>
          </template>
        </div>
      </aside>
    </div>

    <div v-if="newPageOpen" class="admin-modal-backdrop" @click.self="closeNewPage">
      <div class="admin-modal" role="dialog" aria-modal="true" aria-labelledby="new-page-title">
        <div class="admin-modal-head">
          <h2 id="new-page-title">New page</h2>
          <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Close" @click="closeNewPage">
            <AdminIcon name="close" :size="15" />
          </button>
        </div>
        <div class="admin-modal-body">
          <label class="admin-field">
            <span class="admin-label">Page title</span>
            <input v-model="newPageTitle" class="admin-input" type="text" placeholder="Promotions">
            <span class="admin-help">The site will make the web address from the title.</span>
          </label>
          <p v-if="newPageError" class="admin-error">
            <AdminIcon name="alert" :size="14" />
            {{ newPageError }}
          </p>
          <p class="admin-help" style="margin: 0;">
            The page starts with a title and a text and image section. Publish the site to show the page.
          </p>
        </div>
        <div class="admin-modal-foot">
          <button class="admin-btn admin-btn-ghost" type="button" @click="closeNewPage">Cancel</button>
          <button class="admin-btn admin-btn-primary" type="button" @click="createCustomPage">
            <AdminIcon name="plus" :size="14" />
            Create page
          </button>
        </div>
      </div>
    </div>

    <div v-if="previewOpen" class="studio-preview-backdrop is-full-view" :class="{ 'is-closing': studioClosing }" @click.self="closePreview">
      <div class="studio-preview-modal is-full-view" role="dialog" aria-modal="true" aria-label="Page editor">
        <div class="studio-preview-head">
          <div class="studio-preview-title">
            <button class="studio-modules-button studio-tour-modules" type="button" title="All modules" aria-label="Back to all modules" @click="leaveStudio">
              <AdminIcon name="grid" :size="16" />
            </button>
            <span class="studio-preview-live">
              <span class="studio-preview-live-dot" />
              Page editor
            </span>
            <select v-model="previewRoute" class="admin-select studio-preview-route studio-tour-route" aria-label="Page">
              <option v-for="route in previewRoutes" :key="route.label + route.route" :value="route.route">
                {{ route.label }}
              </option>
            </select>
            <span class="studio-edit-hint">Select any part of the page to change it.</span>
          </div>
          <div class="studio-preview-actions">
            <div class="studio-history-group">
              <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" title="Undo (Ctrl+Z)" aria-label="Undo" :disabled="!canUndo" @click="undo">
                <AdminIcon name="undo" :size="15" />
              </button>
              <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" title="Redo (Ctrl+Shift+Z)" aria-label="Redo" :disabled="!canRedo" @click="redo">
                <AdminIcon name="redo" :size="15" />
              </button>
            </div>
            <button class="admin-btn admin-btn-ghost admin-btn-sm studio-tour-sections" :class="{ 'is-active': layersOpen }" type="button" @click="layersOpen = !layersOpen">
              <AdminIcon name="layers" :size="14" />
              Page sections
            </button>
            <button
              class="admin-btn admin-btn-ghost admin-btn-sm studio-inspect-toggle"
              :class="{ 'is-active': inspectMode }"
              type="button"
              @click="inspectMode = !inspectMode"
            >
              <AdminIcon name="eye" :size="14" />
              Select {{ inspectMode ? 'on' : 'off' }}
            </button>
            <div class="studio-device-toggle" role="group" aria-label="Screen size">
              <button
                v-for="device in previewDevices"
                :key="device.key"
                type="button"
                :class="{ active: previewDevice === device.key }"
                @click="previewDevice = device.key"
              >
                {{ device.label }}
              </button>
            </div>
            <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" @click="tourOpen = true">
              <AdminIcon name="bulb" :size="14" />
              Guide
            </button>
            <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" @click="refreshPreview">
              <AdminIcon name="refresh" :size="14" />
              Reload
            </button>
            <button class="admin-btn admin-btn-primary admin-btn-sm studio-tour-publish" type="button" :disabled="saving" @click="publish">
              <AdminIcon :name="saving ? 'refresh' : 'save'" :size="13" :class="saving ? 'admin-spin' : ''" />
              {{ saving ? 'Publishing…' : 'Publish' }}
            </button>
          </div>
        </div>

        <div class="studio-preview-stage">
          <div class="studio-preview-device" :class="[`is-${previewDevice}`, { 'is-loading': previewLoading }]">
            <iframe
              v-if="previewMounted"
              ref="previewFrame"
              :key="previewNonce"
              :src="previewSrc"
              title="Live website editor"
              @load="onPreviewFrameLoad"
            />
            <div v-if="previewLoading" class="studio-preview-loading">
              <template v-if="!previewStalled">
                <img class="studio-preview-loading-logo" :src="studio.header.logo" alt="LEADS Agri">
                <AdminIcon name="refresh" :size="22" class="admin-spin" />
                <strong>Opening the live editor…</strong>
                <span>Loading the real frontend and applying your draft.</span>
              </template>
              <template v-else>
                <AdminIcon name="alert" :size="24" style="color: #b54708;" />
                <strong>Taking longer than expected</strong>
                <span>The preview server may still be compiling. Try reloading the frame.</span>
                <button class="admin-btn admin-btn-primary admin-btn-sm" type="button" @click="refreshPreview">
                  <AdminIcon name="refresh" :size="14" />
                  Reload preview
                </button>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>

    <AdminStudioTour v-if="tourOpen" @close="tourOpen = false" />

    <div v-if="studioClosing" class="studio-closing-screen">
      <img :src="studio.header.logo" alt="LEADS Agri">
      <span class="studio-closing-spinner"><AdminIcon name="refresh" :size="20" class="admin-spin" /></span>
      <strong>Back to modules</strong>
      <span>Closing the live editor…</span>
    </div>

    <div
      v-if="previewOpen && inspectTarget && !previewLoading"
      class="studio-toolkit"
      :style="{ left: `${inspectPosition.left}px`, top: `${inspectPosition.top}px` }"
    >
      <div class="studio-toolkit-head">
        <span class="studio-toolkit-icon"><AdminIcon :name="inspectIcon" :size="16" /></span>
        <div class="studio-toolkit-heading">
          <strong>{{ inspectTitle }}</strong>
          <small>{{ inspectSubtitle }}</small>
        </div>
        <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Close panel" @click="closeInspectToolkit">
          <AdminIcon name="close" :size="14" />
        </button>
      </div>

      <div class="studio-toolkit-body">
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
            description="These links show in two columns at the bottom."
            add-label="Add quick link"
          />
          <AdminSocialLinksEditor v-model="footer.socials" />
        </template>

        <template v-else-if="inspectHomeDefinition">
          <template v-if="inspectTarget.blockType === 'homeHero'">
            <div class="builder-info-card">
              <strong>{{ slides.length }} banner slides</strong>
              <p>Use the banner editor to change the images and text.</p>
            </div>
            <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="openAdvancedEditor('/admin/hero')">
              <AdminIcon name="external" :size="13" />
              Change banner images
            </button>
          </template>

          <template v-else-if="inspectTarget.blockType === 'homeSearch'">
            <label class="admin-field">
              <span class="admin-label">Search help text</span>
              <input v-model="studioForm.pages.home.fields.searchHelper" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Popular searches title</span>
              <input v-model="studioForm.pages.home.fields.popularLabel" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Popular searches list</span>
              <input v-model="studioForm.pages.home.fields.popular" class="admin-input" type="text">
            </label>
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

          <template v-else-if="inspectTarget.blockType === 'homeDigisaka'">
            <div class="builder-info-card">
              <strong>Full-width app image</strong>
              <p>Change the image in Colors and text &gt; Section images.</p>
            </div>
          </template>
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

        <template v-else-if="inspectFields.length">
          <div v-if="inspectTextFields.length" class="builder-inspector-group">
            <h3>Text and links</h3>
            <template v-for="field in inspectTextFields" :key="field.key">
              <label v-if="field.key === 'ctaTo'" class="admin-field">
                <span class="admin-label">{{ field.label }}</span>
                <AdminDestinationSelect :model-value="inspectBlockProp(field.key)" :destinations="linkDestinations" @update:model-value="setInspectBlockProp(field.key, $event)" />
              </label>
              <label v-else-if="field.type === 'textarea'" class="admin-field">
                <span class="admin-label">{{ field.label }}</span>
                <textarea class="admin-textarea" :value="inspectBlockProp(field.key)" @input="setInspectBlockProp(field.key, ($event.target as HTMLTextAreaElement).value)" />
              </label>
              <label v-else class="admin-field">
                <span class="admin-label">{{ field.label }}</span>
                <input class="admin-input" type="text" :value="inspectBlockProp(field.key) || undefined" @input="setInspectBlockProp(field.key, ($event.target as HTMLInputElement).value)">
              </label>
            </template>
          </div>

          <div v-if="inspectImageFields.length" class="builder-inspector-group">
            <h3>Image</h3>
            <template v-for="field in inspectImageFields" :key="field.key">
              <AdminImageField
                v-if="field.type === 'image'"
                :model-value="inspectBlockProp(field.key)"
                :label="field.label"
                @update:model-value="setInspectBlockProp(field.key, $event)"
              />
              <label v-else class="admin-field">
                <span class="admin-label">{{ field.label }}</span>
                <input class="admin-input" type="text" :value="inspectBlockProp(field.key) || undefined" @input="setInspectBlockProp(field.key, ($event.target as HTMLInputElement).value)">
              </label>
            </template>
          </div>
        </template>

        <div v-else class="builder-info-card">
          <strong>Built-in section</strong>
          <p>This section keeps its built-in tools. Select Open full editor to change its text.</p>
        </div>

        <div v-if="inspectTarget.hasText" class="studio-toolkit-type">
          <div class="builder-info-card">
            <strong>Text on this page</strong>
            <p>These controls change only the text you selected.</p>
          </div>
          <AdminTextStyleEditor
            :model-value="inspectTextStyle"
            :label="inspectTextLabel"
            :has-override="inspectTextHasOverride"
            @update:model-value="setInspectTextStyle"
            @reset="resetInspectTextStyle"
          />
        </div>
      </div>

      <div class="studio-toolkit-foot">
        <template v-if="inspectTarget.kind === 'block' && !inspectHomeDefinition">
          <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" aria-label="Move section up" :disabled="inspectBlockIndex <= 0" @click="moveInspectBlock(-1)">
            <AdminIcon name="chevronLeft" :size="13" style="transform: rotate(90deg);" />
          </button>
          <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" aria-label="Move section down" :disabled="!inspectPage || inspectBlockIndex >= inspectPage.structure.length - 1" @click="moveInspectBlock(1)">
            <AdminIcon name="chevronRight" :size="13" style="transform: rotate(90deg);" />
          </button>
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

        <template v-if="inspectHomeDefinition && homeInspectIndex >= 0">
          <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" aria-label="Move homepage section up" :disabled="homeInspectIndex <= 0" @click="moveHomeSection(-1)">
            <AdminIcon name="chevronLeft" :size="13" style="transform: rotate(90deg);" />
          </button>
          <button class="admin-btn admin-btn-ghost admin-btn-sm" type="button" aria-label="Move homepage section down" :disabled="homeInspectIndex >= layout.length - 1" @click="moveHomeSection(1)">
            <AdminIcon name="chevronRight" :size="13" style="transform: rotate(90deg);" />
          </button>
        </template>

        <button class="admin-btn admin-btn-soft admin-btn-sm studio-toolkit-open" type="button" @click="openInspectInEditor">
          <AdminIcon name="layout" :size="13" />
          {{ inspectOpenLabel }}
        </button>
      </div>
    </div>

    <aside v-if="previewOpen && layersOpen" class="studio-layers-drawer" aria-label="Page sections">
      <div class="studio-layers-head">
        <span class="studio-toolkit-icon"><AdminIcon name="layers" :size="16" /></span>
        <div class="studio-layers-heading">
          <strong>Page sections</strong>
          <small>{{ activeView === 'home' ? 'Homepage sections' : activeSchema?.label || 'Page sections' }}</small>
        </div>
        <button class="admin-btn admin-btn-ghost admin-btn-icon" type="button" aria-label="Close page sections" @click="layersOpen = false">
          <AdminIcon name="close" :size="14" />
        </button>
      </div>

      <div class="studio-layers-body">
        <p class="studio-layers-hint">Click a layer to edit it on the page. Use the arrows to change the order.</p>

        <template v-if="activeView === 'home'">
          <div
            v-for="item in homeLayerSections"
            :key="item.key"
            class="studio-layer-row"
            @click="item.blockId && focusBlockOnSite(item.blockId)"
          >
            <span class="studio-layer-handle" :class="{ muted: item.fixed }">
              <AdminIcon :name="item.fixed ? 'lock' : 'grid'" :size="13" />
            </span>
            <span class="studio-layer-icon"><AdminIcon :name="item.icon" :size="14" /></span>
            <span class="studio-layer-copy">
              <strong>{{ item.label }}</strong>
              <small>{{ item.fixed ? 'Fixed top' : `Section ${item.index + 1}` }}</small>
            </span>
            <span v-if="!item.fixed" class="studio-layer-actions">
              <button type="button" aria-label="Move section up" :disabled="item.index === 0" @click.stop="moveHomeLayer(item.index, -1)">
                <AdminIcon name="chevronLeft" :size="12" style="transform: rotate(90deg);" />
              </button>
              <button type="button" aria-label="Move section down" :disabled="item.index >= layout.length - 1" @click.stop="moveHomeLayer(item.index, 1)">
                <AdminIcon name="chevronRight" :size="12" style="transform: rotate(90deg);" />
              </button>
            </span>
          </div>
        </template>

        <template v-else-if="activePage">
          <label class="admin-field">
            <span class="admin-label">Add a section</span>
            <select
              class="admin-select"
              @change="addStructureBlock(($event.target as HTMLSelectElement).value); ($event.target as HTMLSelectElement).value = ''"
            >
              <option value="">+ Choose a block…</option>
              <option v-for="definition in paletteForPage(activeView)" :key="definition.type" :value="definition.type">
                {{ definition.label }}
              </option>
            </select>
          </label>

          <div
            v-for="(block, index) in activeStructure"
            :key="block.id"
            class="studio-layer-row"
            :class="{
              'is-hidden': block.hidden,
              'is-dragging': draggingBlockIndex === index,
              'is-drop-target': dragOverBlockIndex === index,
            }"
            draggable="true"
            @dragstart="startStructureDrag(index, $event)"
            @dragover.prevent="dragOverBlockIndex = index"
            @drop.prevent.stop="dropStructureBlock(index)"
            @dragend="endStructureDrag"
            @click="focusBlockOnSite(block.id)"
          >
            <span class="studio-layer-handle"><AdminIcon name="grid" :size="13" /></span>
            <span class="studio-layer-icon"><AdminIcon :name="blockIcon(block.type)" :size="14" /></span>
            <span class="studio-layer-copy">
              <strong>{{ blockLabel(block.type) }}</strong>
              <small>{{ block.hidden ? 'Hidden' : blockDefinition(block.type)?.functional ? 'Built-in section' : 'Content section' }}</small>
            </span>
            <span class="studio-layer-actions">
              <button type="button" :aria-label="block.hidden ? 'Show section' : 'Hide section'" @click.stop="toggleStructureBlock(block)">
                <AdminIcon :name="block.hidden ? 'eyeOff' : 'eye'" :size="12" />
              </button>
              <button type="button" aria-label="Move section up" :disabled="index === 0" @click.stop="moveStructureBlock(index, -1)">
                <AdminIcon name="chevronLeft" :size="12" style="transform: rotate(90deg);" />
              </button>
              <button type="button" aria-label="Move section down" :disabled="index === activeStructure.length - 1" @click.stop="moveStructureBlock(index, 1)">
                <AdminIcon name="chevronRight" :size="12" style="transform: rotate(90deg);" />
              </button>
              <button type="button" aria-label="Duplicate section" @click.stop="duplicateStructureBlock(block)">
                <AdminIcon name="copy" :size="12" />
              </button>
              <button type="button" aria-label="Remove section" @click.stop="removeStructureBlock(index)">
                <AdminIcon name="trash" :size="12" />
              </button>
            </span>
          </div>

          <div v-if="!activeStructure.length" class="admin-empty">
            This page has no sections yet. Add a block above.
          </div>
        </template>

        <div v-else class="admin-empty">
          Select a page to manage its layers.
        </div>
      </div>

      <div class="studio-layers-foot">
        <button class="admin-btn admin-btn-soft admin-btn-sm" type="button" @click="openNewPage">
          <AdminIcon name="plus" :size="13" />
          New page
        </button>
        <button v-if="activePage?.custom" class="admin-btn admin-btn-danger admin-btn-sm" type="button" @click="deleteCustomPage">
          <AdminIcon name="trash" :size="13" />
          Delete page
        </button>
      </div>
    </aside>

    <AdminSaveBar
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
