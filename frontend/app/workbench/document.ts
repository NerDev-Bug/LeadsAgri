import {
  builderLayout, crops, dealerIntro, farmers, farmerVideos, footerContent, newsIntro, searchPlaceholder,
  seeds, seedsIntro, slides, solutions, studio, tips, tipsIntro, type StudioPageBlock,
} from '~/data/content'
import { siteFocus, websiteDestination } from '~/utils/siteFocus'
import { clone } from '~/utils/clone'
import { pageSchemaList, homeBlockDefinitions, blockDefinitions } from './catalog'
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
    homepage: siteFocus.enabled ? { farmers, dealer, news, searchPlaceholder } : { ...site.homepage, seedCards: seeds },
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

export interface Layer {
  id: string
  name: string
  icon: string
  parent: string
  type: string
  children: string[]
  index: number
  block?: StudioPageBlock
}
export interface Hit {
  kind: 'block' | 'global'
  global?: string
  blockId: string
  blockType: string
  textKey?: string
  href?: string
  originalRoute?: string
  tag?: string
  text?: string
  field?: string
  slide?: number
  cardIndex?: number
  isImage?: boolean
  isButton?: boolean
  textStyle?: import('~/data/content').StudioTextStyle
}

// Resolve templates against the current records, including changes made after
// the first render. The browser and canvas use these same ids and routes.
export function documentPages(settings: Site['studio'], layout: string[]) {
  return Object.entries(settings.pages).map(([key, page]) => {
    const schema = pageSchemaList.find(item => item.key === key)
    const name = key === 'home' ? 'Homepage' : page.custom ? page.title || 'Untitled' : schema?.label || page.title || key
    return {
      key, name, schema, route: schema?.route || page.route, template: isDetailPage(key),
      blocks: key === 'home' ? layout.length : page.structure.length, custom: page.custom,
      menu: settings.header.nav.some(link => link.to === page.route),
    }
  }).sort((a,b) => Number(b.key === 'home') - Number(a.key === 'home'))
}

// Stable ids connect the navigator, artboards, inspector and saved styles.
// A device is a view of the same page. Only style overrides belong to it.
export function project(site: Site, pageId: string) {
  const nodes = new Map<string, Layer>()
  const root: Layer = { id: 'document', name: 'LEADS Agri', icon: 'grid', parent: '', type: 'document', children: [], index: -1 }
  nodes.set(root.id, root)
  function add(node: Layer) {
    nodes.get(node.parent)!.children.push(node.id)
    nodes.set(node.id, node)
    return node
  }
  const pages = documentPages(site.studio, site.layout).map((file,index) => {
    const node = add({ id: 'page:' + file.key, parent: root.id, name: file.name, icon: file.key === 'home' ? 'home' : 'layout', type: 'page', children: [], index })
    return { ...node, ...file }
  })
  const current = pages.find(item => item.key === pageId) || pages[0]!
  const page = site.studio.pages[current.key]!
  const entries = current.key === 'home' ? site.layout : page.structure.map(item => item.id)
  const global = (id: string, name: string) => add({ id, name, icon: id === 'header' ? 'layout' : 'footer', parent: current.id, type: 'global', children: [], index: -1 })
  global('header', 'Header')
  for (const [index, key] of entries.entries()) {
    const block = page.structure.find(item => item.id === key)
    const base = Object.entries(homeBlockDefinitions).find(([, item]) => item.key === key)
    const id = block ? key : 'home-' + key
    const type = block?.type || base?.[0] || key
    const def = block ? blockDefinitions[type] : base?.[1]
    add({ id, type, parent: current.id, index, block, name: def?.label || key, icon: def?.icon || 'layout', children: [] })
    for (const shape of page.shapes.filter(item => item.blockId === id)) {
      add({ id: shape.id, parent: id, type: 'shape', index: -1, name: shape.text || shape.kind, icon: 'frames', children: [] })
    }
  }
  global('footer', 'Footer')
  return { nodes, pages, current, page, layers: current.children.map(id => nodes.get(id)!) }
}

export function createBlock(type: string, props: Record<string, unknown> = {}) {
  return { id: (siteFocus.enabled ? 'focus-' : '') + type + '-' + crypto.randomUUID(), type, hidden: false, props: clone(props) }
}
