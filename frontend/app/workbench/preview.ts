import { catalogProducts, newsCards, productVariants } from '~/data/content'
import { clearPreviewQuery } from '~/utils/previewQuery'
import type { project, Site } from './document'

export interface Screen {
  key: string
  name: string
  route: string
  custom?: boolean
  template: boolean
}

// Use the same URL rules for canvas frames, links and leaving live preview.
// Only relative links inside an existing document may omit the leading slash.
export function publicAddress(value: string, current?: string) {
  if ((!current && !value.startsWith('/')) || /^\/\/|[\\\x00-\x1f]/.test(value)) return
  try {
    const origin = import.meta.client ? location.origin : 'https://site.invalid'
    const url = new URL(value, origin + (current || '/'))
    const decoded = decodeURIComponent(url.pathname)
    if (url.origin !== origin || /^\/(?:admin|api)(?:\/|$)/i.test(decoded) || decoded.startsWith('//')) return
    const query = clearPreviewQuery(url).searchParams
    const path = url.pathname.replace(/\/$/, '') || '/'
    return { path, query, route:path + url.search + url.hash, hash:decodeURIComponent(url.hash.slice(1)) }
  } catch { return }
}

export function previewAddress(route: string, nonce: string, customPage?: string) {
  const address = publicAddress(route)
  if (!address) return
  const {path, query, hash} = address
  query.set('studioPreview', '1')
  query.set('studioNonce', nonce)
  if (customPage) query.set('previewPage', customPage)
  return path + '?' + query + (hash ? '#' + encodeURIComponent(hash) : '')
}

// Index complete URLs, including individual records that use the same template.
// Resolve only pages actually available in the current site mode.
export function routeIndex(files: ReturnType<typeof project>['pages'], cards: Site['cards']) {
  const pages = new Map(files.map(p => [p.key, p]))
  const routes = new Map<string, Screen>()
  function add(key: string, route: string, label?: string) {
    const page = pages.get(key)
    const path = publicAddress(route)?.path
    if (!page || !path) return
    routes.set(path, { key, route, name: label || page.name, template: page.template, custom: page.custom })
  }
  for (const page of pages.values()) if (!page.template) add(page.key, page.route)
  for (const item of cards.crops) if (item.to?.startsWith('/solutions-by-crop/')) add('cropJourney',item.to,item.title)
  for (const item of cards.tips) if (item.to?.startsWith('/kaagapay-tips/')) add('tipDetail',item.to,item.title)
  for (const item of newsCards) if (item.to?.startsWith('/news/')) add('newsDetail',item.to,item.title)
  for (const row of catalogProducts.flatMap(productVariants)) {
    const path = row[16]
    if (path?.startsWith('/products/')) add('productDetail',path,row[1] || undefined)
    if (path?.startsWith('/hybrid-rice-seeds/')) add('hybridDetail',path,row[1] || undefined)
  }
  return routes
}
