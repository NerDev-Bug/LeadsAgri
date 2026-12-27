import {
  builderLayout, crops, dealerIntro, farmers, farmerVideos, footerContent, newsIntro, searchPlaceholder,
  seeds, seedsIntro, slides, solutions, studio, tips, tipsIntro, type StudioPageBlock,
} from '~/data/content'
import { siteFocus, websiteDestination } from '~/utils/siteFocus'
import { clone } from '~/utils/clone'
import { pageSchemas, homeBlockDefinitions, blockDefinitions } from './catalog'
import { isDetailPage } from '~/composables/useAdminDestinations'

// Boundary between the visual document and Laravel's independently versioned records.
export function readSite() {
  return clone({
    layout: builderLayout, slides, cards: { crops, tips },
    homepage: { searchPlaceholder: searchPlaceholder.value, solutions, seeds: seedsIntro,
      tips: tipsIntro, farmers, dealer: dealerIntro, news: newsIntro },
    footer: footerContent, studio,
  })
}
export type Site = ReturnType<typeof readSite>
export function records(site: Site) {
  const { farmers, dealer, news, searchPlaceholder } = site.homepage
  return {
    builder: { layout: site.layout }, hero: { slides: site.slides },
    ...siteFocus.enabled ? {} : site.cards,
    homepage: siteFocus.enabled ? { farmers, dealer, news, searchPlaceholder } : { ...site.homepage, seedCards: clone(seeds) },
    footer: site.footer, studio: site.studio,
  }
}

export function validate(site: Site) {
  const fields = site.studio.pages.home.fields
  if ([fields.farmersCtaUrl, ...farmerVideos.map(item => fields[item.imageKey + 'Url'])]
    .some(link => link && !websiteDestination(link))) return 'Use a complete HTTPS link or an available page for Real Farmers.'
  if ([...site.studio.header.nav, ...site.footer.quickLinks].some(item => !item.label.trim() || !item.to.trim())) return 'Complete all menu and footer links.'
  if (site.footer.socials.some(item => !item.href.trim() || !item.label.trim())) return 'Enter a name and URL for each social account.'
  if (Object.values(site.studio.pages).some(page => page.custom && !page.title.trim())) return 'Give each custom page a title.'
}

interface Layer {
  id: string
  name: string
  icon: string
  type: string
  children: { key: string, name: string, icon: string }[]
  index: number
  block?: StudioPageBlock
}
export interface Hit {
  blockId: string
  textKey?: string
  href?: string
  originalRoute?: string
  text?: string
  field?: string
  slide?: number
  cardIndex?: number
  isImage?: boolean
  textStyle?: import('~/data/content').StudioTextStyle
}

const homeBlocks = new Map(Object.entries(homeBlockDefinitions).map(([type, def]) => [def.key, { type, ...def }]))

// Only page identity and routing affect the page list. Editing a layer should
// not re-index all product and article URLs.
export function documentPages(settings: Site['studio']) {
  return Object.entries(settings.pages).map(([key, page]) => {
    const schema = !siteFocus.enabled || siteFocus.pages.includes(key) ? pageSchemas[key] : undefined
    const name = key === 'home' ? 'Homepage' : page.custom ? page.title || 'Untitled' : schema?.label || page.title || key
    return {
      key, name, schema, route: schema?.route || page.route, template: isDetailPage(key),
      custom: page.custom, icon: key === 'home' ? 'home' : 'layout',
    }
  }).sort((a,b) => Number(b.key === 'home') - Number(a.key === 'home'))
}

export function project(site: Site, pageId: string, pages: ReturnType<typeof documentPages>) {
  const current = pages.find(item => item.key === pageId) || pages[0]!
  const page = site.studio.pages[current.key]!
  const blocks = new Map(page.structure.map(block => [block.id, block]))
  const entries = current.key === 'home' ? site.layout : [...blocks.keys()]
  const layers: Layer[] = [
    { id: 'header', name: 'Header', icon: 'layout', type: 'global', children: [], index: -1 },
  ]
  for (const [index, key] of entries.entries()) {
    const block = blocks.get(key)
    const base = homeBlocks.get(key)
    const id = block ? key : 'home-' + key
    const type = block?.type || base?.type || key
    const def = block ? blockDefinitions[type] : base
    layers.push({ id, type, index, block, name: def?.label || key, icon: def?.icon || 'layout', children: [] })
  }
  layers.push({ id: 'footer', name: 'Footer', icon: 'footer', type: 'global', children: [], index: -1 })
  const nodes = new Map(layers.map(layer => [layer.id, layer]))
  for (const shape of page.shapes) {
    nodes.get(shape.blockId)?.children.push({ key: shape.id, name: shape.text || shape.kind, icon: 'frames' })
  }
  return { nodes, pages, current, page, layers }
}

export function createBlock(type: string, props: Record<string, unknown> = {}) {
  return { id: (siteFocus.enabled ? 'focus-' : '') + type + '-' + crypto.randomUUID(), type, hidden: false, props: clone(props) }
}
