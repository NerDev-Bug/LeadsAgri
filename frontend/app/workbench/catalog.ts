import { catalogProducts, crops, newsCards, productSpecLabels, tips } from '~/data/content'
import { siteFocus } from '~/utils/siteFocus'

// CMS field definitions belong to the content adapter. They contain no editor state.
interface StudioFieldDef {
  key: string
  label: string
  type?: 'text' | 'textarea' | 'image'
}

interface StudioPageSchema {
  label: string
  route: string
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

const specFields = Object.entries(productSpecLabels).map(([key, label]) => ({ key, label: 'Spec: ' + label }))

const pageSchemas: Record<string, StudioPageSchema> = {
  products: {
    label: 'Products page',
    route: '/products',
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
    label: 'Product detail',
    get route() { return catalogProducts.find(row => row[16]?.startsWith('/products/'))?.[16] || '/products' },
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
      ...specFields,
    ],
  },
  cropJourney: {
    label: 'Crop journey',
    get route() { return crops[0]?.to || '/products' },
    fields: [
      pageBackground,
      { key: 'journeyTitle', label: 'Journey heading' },
      { key: 'journeyText', label: 'Journey intro', type: 'textarea' },
      { key: 'viewDetails', label: 'Product link label' },
    ],
  },
  hybrid: {
    label: 'Hybrid Rice Seeds',
    route: '/hybrid-rice-seeds',
    advancedTo: '/admin-builder/homepage',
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
    label: 'Seed variety detail',
    get route() { return catalogProducts.find(row => row[16]?.startsWith('/hybrid-rice-seeds/'))?.[16] || '/hybrid-rice-seeds' },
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
      ...specFields,
    ],
  },
  boss: {
    label: 'Boss ng Bukid',
    route: '/boss-ng-bukid',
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
    label: 'Kaagapay Tips page',
    route: '/kaagapay-tips',
    advancedTo: '/admin-builder/tips',
    advancedLabel: 'Edit tip cards',
    fields: [pageTitle, pageSummary, pageBackground],
  },
  tipDetail: {
    label: 'Tip detail',
    get route() { return tips[0]?.to || '/kaagapay-tips' },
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
    label: 'News page',
    route: '/news',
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
    label: 'News article',
    get route() { return newsCards.find(card => card.to?.startsWith('/news/'))?.to || '/news' },
    fields: [
      pageBackground,
      { key: 'back', label: 'Back link label' },
      { key: 'backTo', label: 'Back link destination' },
    ],
  },
  about: {
    label: 'About LEADS',
    route: '/about-us',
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
    label: 'Contact Us',
    route: '/contact-us',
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
    label: 'Where to Buy',
    route: '/where-to-buy',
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
    label: 'Search page',
    route: '/search?q=rice',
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
    label: 'Careers',
    route: '/careers',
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
    description: 'A text and image block with an optional button.',
    icon: 'image',
    fields: [
      { key: 'eyebrow', label: 'Small heading' },
      { key: 'title', label: 'Title' },
      { key: 'body', label: 'Text', type: 'textarea' },
      { key: 'image', label: 'Image', type: 'image' },
      { key: 'imageAlt', label: 'Image description' },
      { key: 'imagePosition', label: 'Image position' },
      { key: 'textLinkLabel', label: 'Link text' },
      { key: 'textLinkTo', label: 'Link destination' },
      { key: 'ctaLabel', label: 'Button text' },
      { key: 'ctaTo', label: 'Button link' },
    ],
  },
  {
    type: 'textLink',
    label: 'Text link',
    description: 'A link to a page or directory.',
    icon: 'link',
    fields: [
      { key: 'ctaLabel', label: 'Link text' },
      { key: 'ctaTo', label: 'Link destination' },
    ],
  },
  {
    type: 'button',
    label: 'Button',
    description: 'A button that opens a page or directory.',
    icon: 'external',
    fields: [
      { key: 'ctaLabel', label: 'Button text' },
      { key: 'ctaTo', label: 'Button link' },
    ],
  },
  {
    type: 'carousel',
    label: 'Carousel',
    description: 'A set of slides with images, captions, and optional buttons.',
    icon: 'slides',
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

if (!siteFocus.enabled) genericBlocks.push({
  type: 'autoLayout', label: 'Auto layout', icon: 'guides',
  description: 'Linked cards that wrap to fit the screen.',
})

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

const homeBlockDefinitions: Record<string, { label: string, icon: string, key: string }> = {
  homeHero: { label: siteFocus.enabled ? 'About LEADS banner' : 'Main banner', icon: 'slides', key: 'hero' },
  homeSearch: { label: siteFocus.enabled ? 'Product search' : 'Search', icon: 'search', key: 'search' },
  homeSolutions: { label: 'Crop Solutions', icon: 'sprout', key: 'solutions' },
  homeSeeds: { label: 'Hybrid Rice Seeds', icon: 'package', key: 'seeds' },
  homeTips: { label: 'Kaagapay Tips', icon: 'bulb', key: 'tips' },
  homeDigisaka: { label: 'Digisaka banner', icon: 'sparkle', key: 'digisaka' },
  homeFarmers: { label: 'Real Farmers', icon: 'users', key: 'farmers' },
  homeDealer: { label: 'Where to Buy', icon: 'pin', key: 'dealer' },
  homeNews: { label: 'Latest News', icon: 'news', key: 'news' },
}

const defaultBlockProps: Record<string, Record<string, unknown>> = {
  pageHeading: {},
  autoLayout: {
    columns: 3, gap: 20, padding: 24,
    slides: [
      { id: 'rice', image: '/leads/rice.webp', alt: 'Rice', title: 'Rice', caption: '', ctaLabel: 'Explore rice', ctaTo: '/solutions-by-crop/rice' },
      { id: 'corn', image: '/leads/corn.webp', alt: 'Corn', title: 'Corn', caption: '', ctaLabel: 'Explore corn', ctaTo: '/solutions-by-crop/corn' },
      { id: 'vegetables', image: '/leads/upland-vegetables.webp', alt: 'Vegetables', title: 'Vegetables', caption: '', ctaLabel: 'Browse products', ctaTo: '/products' },
    ],
  },
  richText: {
    eyebrow: '',
    title: 'New block',
    body: 'Add text here.',
    image: '/leads/rice.webp',
    imageAlt: '',
    imagePosition: 'right',
    ctaLabel: '',
    ctaTo: '',
  },
  textLink: { ctaLabel: 'Explore products', ctaTo: '/products' },
  button: { ctaLabel: 'Find a dealer', ctaTo: '/where-to-buy' },
  carousel: {
    slides: [
      { id: 'rice', image: '/leads/rice.webp', alt: 'Rice', title: 'Rice', caption: '', ctaLabel: siteFocus.enabled ? 'Browse products' : 'Explore rice solutions', ctaTo: siteFocus.enabled ? '/products' : '/solutions-by-crop/rice' },
      { id: 'corn', image: '/leads/corn.webp', alt: 'Corn', title: 'Corn', caption: '', ctaLabel: siteFocus.enabled ? 'Browse products' : 'Explore corn solutions', ctaTo: siteFocus.enabled ? '/products' : '/solutions-by-crop/corn' },
    ],
  },
  ctaBand: {
    title: 'Ready to grow with LEADS Agri?',
    text: 'Add a short message here.',
    ctaLabel: siteFocus.enabled ? 'Find a dealer' : 'Contact Us',
    ctaTo: siteFocus.enabled ? '/where-to-buy' : '/contact-us',
    backgroundImage: '',
  },
  imageBanner: {
    image: '/leads/banner-1.webp',
    alt: 'LEADS Agri',
    linkTo: '',
  },
}

export { pageSchemas, pageTitle, pageSummary, pageBackground, homeBlockDefinitions, blockDefinitions, defaultBlockProps, genericBlocks, functionalBlocks }
