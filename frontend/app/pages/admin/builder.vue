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
  type StudioSettings,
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
const pageCtaLabel: StudioFieldDef = { key: '$ctaLabel', label: 'Button label' }
const pageCtaTo: StudioFieldDef = { key: '$ctaTo', label: 'Button destination' }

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
      { key: 'viewAll', label: 'View all label' },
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
  { key: 'palette', label: 'Palette & surfaces', description: 'Primary, accent, backgrounds, and text colors.', icon: 'sparkle' },
  { key: 'header', label: 'Header & navigation', description: 'Logo, navigation, CTA, and header surface.', icon: 'layout' },
  { key: 'footer', label: 'Footer & links', description: 'Wave, background, quick links, socials, and copy.', icon: 'footer' },
  { key: 'bands', label: 'Section backgrounds', description: 'Seed, tips, dealer, and Digisaka artwork.', icon: 'image' },
]

const route = useRoute()
const requestedView = String(route.query.view || '')
const validViews = ['home', 'theme', ...pageSchemaList.map(schema => schema.key)]
const activeView = ref(validViews.includes(requestedView) ? requestedView : 'home')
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

function serializeLinks(links: FooterLink[]) {
  return links.map(link => `${link.label} | ${link.to}`).join('\n')
}

function serializeSocials(socials: SocialLink[]) {
  return socials.map(social => `${social.label} | ${social.href}`).join('\n')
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
  quickLinksText: serializeLinks(footerContent.quickLinks),
  socialsText: serializeSocials(footerContent.socials),
})

const studioForm = ref({
  theme: clone(studio.theme),
  header: clone(studio.header),
  footer: clone(studio.footer),
  pages: clone(studio.pages),
  navText: serializeLinks(studio.header.nav),
})

const activeSchema = computed(() => pageSchemas[activeView.value])
const activePage = computed(() => activeSchema.value ? studioForm.value.pages[activeView.value] : null)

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
  description: 'Search helper, popular searches, and homepage calls to action.',
  icon: 'sparkle',
}

const selected = computed(() => {
  if (selectedKey.value === 'hero') {
    return {
      key: 'hero',
      label: 'Hero & search',
      description: 'The fixed opening of the homepage. Edit the carousel in its dedicated panel.',
      icon: 'slides',
    }
  }
  if (selectedKey.value === 'footer') {
    return {
      key: 'footer',
      label: 'Footer',
      description: 'Shared brand copy and newsletter text at the bottom of every page.',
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

function parseLinks(text: string): FooterLink[] {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split('|')
      return { label: (label || '').trim(), to: rest.join('|').trim() }
    })
    .filter(link => link.label && link.to)
}

function parseSocials(text: string): SocialLink[] {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split('|')
      return { label: (label || '').trim(), href: rest.join('|').trim() }
    })
    .filter(social => social.label && social.href)
}

const previewNav = computed(() => parseLinks(studioForm.value.navText))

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
  const navLines = studioForm.value.navText.split('\n').map(line => line.trim()).filter(Boolean)
  if (navLines.some(line => !line.includes('|'))) {
    push('Navigation links must use Label | /destination on each line.', 'error')
    return
  }

  const footerLines = [
    ...footer.value.quickLinksText.split('\n'),
    ...footer.value.socialsText.split('\n'),
  ].map(line => line.trim()).filter(Boolean)
  if (footerLines.some(line => !line.includes('|'))) {
    push('Footer links and socials must use Label | destination on each line.', 'error')
    return
  }

  saving.value = true

  try {
    const headerNav = parseLinks(studioForm.value.navText)
    const studioPayload: StudioSettings = {
      theme: clone(studioForm.value.theme),
      header: {
        ...clone(studioForm.value.header),
        nav: headerNav,
      },
      footer: clone(studioForm.value.footer),
      pages: clone(studioForm.value.pages),
    }

    await saveMany([
      { key: 'builder', value: { layout: layout.value } },
      {
        key: 'homepage',
        value: {
          ...clone(homepage.value),
          seedCards: clone(seeds),
        },
      },
      {
        key: 'footer',
        value: {
          about: footer.value.about,
          subscribe: footer.value.subscribe,
          quickLinks: parseLinks(footer.value.quickLinksText),
          socials: parseSocials(footer.value.socialsText),
        },
      },
      { key: 'studio', value: studioPayload },
    ])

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
    description="One workspace for every page, link, image, and color on the public website."
    icon="layout"
  >
    <template #actions>
      <NuxtLink class="admin-btn admin-btn-ghost" to="/" target="_blank">
        Preview site
        <AdminIcon name="external" :size="14" />
      </NuxtLink>
      <button v-if="activeView === 'home'" class="admin-btn admin-btn-soft" type="button" @click="resetOrder">
        <AdminIcon name="refresh" :size="14" />
        Reset home order
      </button>
      <NuxtLink v-else class="admin-btn admin-btn-soft" to="/admin/builder">
        <AdminIcon name="layout" :size="14" />
        Homepage builder
      </NuxtLink>
    </template>

    <div class="builder-studio-nav">
      <label class="admin-field">
        <span class="admin-label">Editing</span>
        <select v-model="activeView" class="admin-select">
          <optgroup label="Studio">
            <option value="home">Homepage builder</option>
            <option value="theme">Theme & brand</option>
          </optgroup>
          <optgroup label="Pages">
            <option v-for="schema in pageSchemaList" :key="schema.key" :value="schema.key">
              {{ schema.label }}
            </option>
          </optgroup>
        </select>
      </label>
      <div class="builder-studio-nav-note">
        <AdminIcon :name="activeView === 'home' ? 'layout' : activeView === 'theme' ? 'sparkle' : activeSchema?.icon || 'layout'" :size="14" />
        <strong>{{ activeView === 'home' ? 'Homepage builder' : activeView === 'theme' ? 'Theme & brand' : activeSchema?.label }}</strong>
        <span>· {{ activeView === 'home' ? 'Drag sections, then publish.' : activeView === 'theme' ? 'Colors, header, footer, and section artwork.' : activeSchema?.route }}</span>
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
              <strong>Hero & search</strong>
              <small>Fixed at the top</small>
            </span>
            <span class="admin-pill">Fixed</span>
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
              <small>Search helper & CTAs</small>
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
            <h2>Inspector</h2>
            <p>Edit the selected section.</p>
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
              <span class="admin-label">Search helper text</span>
              <input v-model="studioForm.pages.home.fields.searchHelper" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Popular searches label</span>
              <input v-model="studioForm.pages.home.fields.popularLabel" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Popular searches</span>
              <input v-model="studioForm.pages.home.fields.popular" class="admin-input" type="text">
              <span class="admin-help">Separate searches with commas.</span>
            </label>
            <label class="admin-field">
              <span class="admin-label">Farmers button label</span>
              <input v-model="studioForm.pages.home.fields.farmersCta" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Farmers button link</span>
              <input v-model="studioForm.pages.home.fields.farmersCtaUrl" class="admin-input" type="url">
            </label>
            <label class="admin-field">
              <span class="admin-label">View all news label</span>
              <input v-model="studioForm.pages.home.fields.viewAllNews" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">View all news link</span>
              <input v-model="studioForm.pages.home.fields.viewAllNewsTo" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Seeds button link</span>
              <input v-model="studioForm.pages.home.fields.seedsCtaTo" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Dealer button link</span>
              <input v-model="studioForm.pages.home.fields.dealerCtaTo" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Dealer prompt</span>
              <input v-model="studioForm.pages.home.fields.dealerSelect" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Dealer action label</span>
              <input v-model="studioForm.pages.home.fields.dealerChoose" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Dealer action link</span>
              <input v-model="studioForm.pages.home.fields.dealerChooseTo" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Search empty suggestion</span>
              <input v-model="studioForm.pages.home.fields.noSuggestions" class="admin-input" type="text">
            </label>
          </template>

          <template v-else-if="selectedKey === 'solutions'">
            <label class="admin-field">
              <span class="admin-label">Headline</span>
              <input v-model="homepage.solutions.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Supporting copy</span>
              <textarea v-model="homepage.solutions.text" class="admin-textarea" />
            </label>
            <NuxtLink class="builder-advanced-link" to="/admin/crops">
              Edit {{ crops.length }} crop cards
              <AdminIcon name="external" :size="13" />
            </NuxtLink>
          </template>

          <template v-else-if="selectedKey === 'seeds'">
            <label class="admin-field">
              <span class="admin-label">Headline</span>
              <input v-model="homepage.seeds.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Supporting copy</span>
              <textarea v-model="homepage.seeds.text" class="admin-textarea" />
            </label>
            <label class="admin-field">
              <span class="admin-label">Button label</span>
              <input v-model="homepage.seeds.cta" class="admin-input" type="text">
            </label>
            <NuxtLink class="builder-advanced-link" to="/admin/homepage">
              Edit {{ seeds.length }} seed cards
              <AdminIcon name="external" :size="13" />
            </NuxtLink>
          </template>

          <template v-else-if="selectedKey === 'tips'">
            <label class="admin-field">
              <span class="admin-label">Headline</span>
              <input v-model="homepage.tips.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Supporting copy</span>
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
              <p>This band uses the approved Digisaka artwork and the live app link. Its image is controlled in Theme & brand → Section backgrounds.</p>
            </div>
          </template>

          <template v-else-if="selectedKey === 'farmers'">
            <label class="admin-field">
              <span class="admin-label">Headline</span>
              <input v-model="homepage.farmers.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Supporting copy</span>
              <textarea v-model="homepage.farmers.text" class="admin-textarea" />
            </label>
            <div class="builder-info-card">
              <strong>{{ farmerVideos.length }} farmer videos</strong>
              <p>The video cards are linked to the official LEADS Agri Facebook stories.</p>
            </div>
          </template>

          <template v-else-if="selectedKey === 'dealer'">
            <label class="admin-field">
              <span class="admin-label">Headline</span>
              <input v-model="homepage.dealer.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Supporting copy</span>
              <textarea v-model="homepage.dealer.text" class="admin-textarea" />
            </label>
            <label class="admin-field">
              <span class="admin-label">Button label</span>
              <input v-model="homepage.dealer.cta" class="admin-input" type="text">
            </label>
            <NuxtLink class="builder-advanced-link" to="/admin/dealers">
              Manage dealer directory
              <AdminIcon name="external" :size="13" />
            </NuxtLink>
          </template>

          <template v-else-if="selectedKey === 'news'">
            <label class="admin-field">
              <span class="admin-label">Headline</span>
              <input v-model="homepage.news.title" class="admin-input" type="text">
            </label>
            <label class="admin-field">
              <span class="admin-label">Supporting copy</span>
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
              <span class="admin-label">Newsletter blurb</span>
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
            <h2>Theme sections</h2>
            <p>Global styles for every route.</p>
          </div>
          <span class="admin-pill">Global</span>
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
                <p :style="{ color: studioForm.theme.body }">Supporting page summary copy.</p>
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
              <h3>Palette</h3>
              <p class="group-hint">These colors drive the main site surfaces, buttons, headings, and page headings.</p>
              <label v-for="field in [
                { key: 'primary', label: 'Primary' },
                { key: 'primaryDark', label: 'Primary hover' },
                { key: 'deep', label: 'Deep brand' },
                { key: 'accent', label: 'Accent' },
                { key: 'soft', label: 'Soft surface' },
                { key: 'pageBackground', label: 'Page background' },
                { key: 'heading', label: 'Heading text' },
                { key: 'body', label: 'Body text' },
              ]" :key="field.key" class="admin-field">
                <span class="admin-label">{{ field.label }}</span>
                <div class="builder-color-row">
                  <input :value="themeColor(field.key)" type="color" @input="setThemeColor(field.key, ($event.target as HTMLInputElement).value)">
                  <input :value="themeColor(field.key)" class="admin-input" type="text" @input="setThemeColor(field.key, ($event.target as HTMLInputElement).value)">
                </div>
              </label>
            </div>
          </template>

          <template v-else-if="themeFocus === 'header'">
            <div class="builder-inspector-group">
              <h3>Header & navigation</h3>
              <AdminImageField v-model="studioForm.header.logo" label="Header logo" />
              <label class="admin-field">
                <span class="admin-label">Header background</span>
                <div class="builder-color-row">
                  <input v-model="studioForm.theme.headerBackground" type="color">
                  <input v-model="studioForm.theme.headerBackground" class="admin-input" type="text">
                </div>
              </label>
              <label class="admin-field">
                <span class="admin-label">Navigation links</span>
                <textarea v-model="studioForm.navText" class="admin-textarea tall" />
                <span class="admin-help">One per line: Label | /destination</span>
              </label>
              <label class="admin-field">
                <span class="admin-label">CTA button label</span>
                <input v-model="studioForm.header.ctaLabel" class="admin-input" type="text">
              </label>
              <label class="admin-field">
                <span class="admin-label">CTA destination</span>
                <input v-model="studioForm.header.ctaTo" class="admin-input" type="text">
              </label>
            </div>
          </template>

          <template v-else-if="themeFocus === 'footer'">
            <div class="builder-inspector-group">
              <h3>Footer surface</h3>
              <label class="admin-field">
                <span class="admin-label">Footer background</span>
                <div class="builder-color-row">
                  <input v-model="studioForm.theme.footerBackground" type="color">
                  <input v-model="studioForm.theme.footerBackground" class="admin-input" type="text">
                </div>
              </label>
              <AdminImageField v-model="studioForm.theme.footerWave" label="Footer wave image" />
              <AdminImageField v-model="studioForm.theme.footerLogo" label="Footer logo" />
            </div>
            <div class="builder-inspector-group">
              <h3>Footer copy</h3>
              <label class="admin-field">
                <span class="admin-label">About LEADS Agri</span>
                <textarea v-model="footer.about" class="admin-textarea" />
              </label>
              <label class="admin-field">
                <span class="admin-label">Newsletter blurb</span>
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
                <span class="admin-label">Email placeholder</span>
                <input v-model="studioForm.footer.emailPlaceholder" class="admin-input" type="text">
              </label>
              <label class="admin-field">
                <span class="admin-label">Subscribe confirmation</span>
                <input v-model="studioForm.footer.subscribeNote" class="admin-input" type="text">
              </label>
            </div>
            <div class="builder-inspector-group">
              <h3>Quick links</h3>
              <label class="admin-field">
                <span class="admin-label">Links</span>
                <textarea v-model="footer.quickLinksText" class="admin-textarea tall" />
                <span class="admin-help">One per line: Label | /destination</span>
              </label>
              <label class="admin-field">
                <span class="admin-label">Social channels</span>
                <textarea v-model="footer.socialsText" class="admin-textarea tall" />
                <span class="admin-help">One per line: Label | https://url</span>
              </label>
            </div>
          </template>

          <template v-else>
            <div class="builder-inspector-group">
              <h3>Section backgrounds</h3>
              <p class="group-hint">These images sit behind the homepage feature bands and Digisaka strip.</p>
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
            <p>Route content and metadata.</p>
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
            Open live page
          </NuxtLink>
          <NuxtLink v-if="activeSchema?.advancedTo" class="admin-btn admin-btn-soft admin-btn-sm" :to="activeSchema.advancedTo">
            <AdminIcon name="package" :size="13" />
            {{ activeSchema.advancedLabel }}
          </NuxtLink>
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
            <h2>Page inspector</h2>
            <p>Edit the selected route.</p>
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

          <div class="builder-inspector-group">
            <h3>Content</h3>
            <template v-for="field in activeSchema?.fields || []" :key="field.key">
              <AdminImageField
                v-if="field.type === 'image'"
                :model-value="pageValue(field.key)"
                :label="field.label"
                @update:model-value="setPageValue(field.key, $event)"
              />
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
                <span class="admin-label">Block title</span>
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
        </div>
      </aside>
    </div>

    <AdminSaveBar
      :dirty="dirty"
      :saving="saving"
      :saved-at="savedAt"
      label="Publish site"
      @save="publish"
    >
      <template #secondary>
        <NuxtLink class="admin-btn admin-btn-ghost" to="/" target="_blank">
          <AdminIcon name="eye" :size="14" />
          Preview
        </NuxtLink>
      </template>
    </AdminSaveBar>
  </AdminModuleShell>
</template>
