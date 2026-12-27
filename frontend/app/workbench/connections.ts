import { farmerVideos, setHomeCardLink } from '~/data/content'
import { siteFocus } from '~/utils/siteFocus'
import { carouselSlides } from '~/utils/studioCarousel'
import type { Editor } from './editor'

export interface Connection {
  label: string
  href: string
  change: (to: string) => void
  remove?: () => void
  original?: string
}

// Write back to the same fields as Content, so edits participate in draft
// history and stay in sync with the existing navigation and card editors.
export function connections(e: Editor, id: string, records: { href: string, label: string, original?: string }[]) {
  const result: Connection[] = []
  const add = (label: string, href: string | undefined, change: Connection['change'], remove?: () => void) => {
    if (href) result.push({ label: label || href, href, change, remove })
  }
  const { header } = e.site.studio
  const page = e.page
  const block = e.graph.nodes.get(id)?.block
  const fields = page.fields
  function field(label: string, key: string, fallback?: string) {
    add(label, fields[key] || fallback, to => { fields[key] = to })
  }
  if (id === 'header' || id === 'footer') {
    const links = id === 'header' ? header.nav : e.site.footer.quickLinks
    if (!siteFocus.enabled) for (const item of links) add(item.label, item.to, to => { item.to = to }, () => links.splice(links.indexOf(item), 1))
    if (id === 'header' && !siteFocus.enabled) add(header.ctaLabel, header.ctaTo, to => { header.ctaTo = to })
    if (id === 'footer') for (const social of e.site.footer.socials) add(social.label, social.href, to => { social.href = to })
  }
  if (id === 'home-hero') for (const slide of e.site.slides) {
    add(slide.label, slide.to, to => { slide.to = to; slide.external = to.startsWith('https://') })
  }
  if (id === 'home-solutions' || id === 'home-tips') {
    const cards = id === 'home-solutions' ? e.site.cards.crops : e.site.cards.tips
    for (const card of cards) result.push({ label:card.homeTitle || card.title, href:card.homeTo || card.to,
      original:card.to, change:to => setHomeCardLink(card,to) })
  }
  if (id === 'home-seeds') field('Seed varieties', 'seedsCtaTo')
  if (id === 'home-digisaka') field('DigiSaka', 'digisakaTo', 'https://digisaka.app')
  if (id === 'home-farmers') {
    field('Farmer stories','farmersCtaUrl')
    for (const video of farmerVideos) field(video.title, video.imageKey + 'Url', video.href)
  }
  if (id === 'home-dealer') {
    field('Find a dealer','dealerCtaTo')
    field('Choose location','dealerChooseTo')
  }
  if (id === 'home-news') field('All news','viewAllNewsTo')
  if (block?.type === 'newsDetail') field('Back to news','backTo','/news')
  if (block?.type === 'productDetail' || block?.type === 'hybridDetail') field('Where to buy','buyTo','/where-to-buy')
  if (block?.type === 'careersContent' || block?.type === 'bossPage') add(page.ctaLabel, page.ctaTo, to => { page.ctaTo = to })
  if (block && !block.sourceId) {
    const props = block.props
    for (const [key, name] of [['ctaTo','ctaLabel'],['textLinkTo','textLinkLabel'],['linkTo','alt']] as const) {
      if (typeof props[key] !== 'string') continue
      add(String(props[name] || 'Image'), props[key], to => { props[key] = to })
    }
    for (const slide of carouselSlides(props.slides)) {
      if (slide.ctaLabel) add(slide.title || slide.ctaLabel, slide.ctaTo, to => { slide.ctaTo = to })
    }
  }
  for (const shape of page.shapes.filter(s => s.blockId === id)) {
    add(shape.linkLabel || shape.text || 'Shape', shape.linkTo, to => { shape.linkTo = to }, () => { delete shape.linkTo })
  }
  const seen = new Set<string>()
  for (const { original, href, label } of records) {
    if (!original || seen.has(original)) continue
    seen.add(original)
    result.push({ original, href, label, change(to) {
      const overrides = page.linkOverrides ||= {}
      const section = overrides[id] ||= {}
      if (to !== original) section[original] = to
      else delete section[original]
      if (!Object.keys(section).length) delete overrides[id]
      if (!Object.keys(overrides).length) delete page.linkOverrides
    } })
  }
  return result
}

export function addConnection(e: Editor, id: string, label: string, to: string) {
  if (id === 'header' || id === 'footer') {
    const links = id === 'header' ? e.site.studio.header.nav : e.site.footer.quickLinks
    links.push({ label, to })
    e.select(id)
    return
  }
  const shape = e.shapes.selected
  if (shape?.blockId === id && !shape.linkTo) {
    e.shapes.change({ linkTo: to, linkLabel: label })
    return
  }
  e.shapes.add('rounded', id, { label, to })
}
