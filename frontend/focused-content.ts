import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import type { Plugin } from 'vite'

// Omit dormant data from both client and server bundles. The source spreadsheets
// use fixed row numbers, so retain empty positions in the homepage table.
export function focusedContent(enabled: boolean): Plugin {
  return {
    name: 'leads-focused-content',
    enforce: 'pre',
    load(id) {
      if (!id.endsWith('/app/data/site-content.json') && !id.endsWith('/app/data/asset-map.json')) return
      if (!enabled && basename(id) === 'asset-map.json') return
      const data = JSON.parse(readFileSync(id, 'utf8'))
      if (basename(id) === 'site-content.json') {
        // Only the news lookup uses the supplementary workbook tabs at runtime.
        data.pages = { 'Latest News': data.pages['Latest News'] }
        if (!enabled) return JSON.stringify(data)
        type Row = (string | null)[]
        data.products = data.products.filter((row: Row) => row[16]?.startsWith('/products/'))
        // The catalog needs only stage and product names from the crop journeys.
        for (const crop of Object.keys(data.crops)) {
          data.crops[crop] = data.crops[crop].map((row: Row) => [row[0], null, row[2]])
        }
        data.home = data.home.map((row: Row, i: number) => [33, 43, 46, 47, 48, 49].includes(i) ? row : [])
        data.header = data.header.filter((row: Row) =>
          /^Banner [12] —/.test(row[1] || '') || /about leads|30 years/i.test([row[1], row[3], row[8]].join(' ')))
      }
      else {
        data.assets = Object.fromEntries(Object.entries(data.assets).filter(([, path]) => visibleAsset(String(path))))
        data.banners = data.banners.slice(0, 2)
        data.homeImages = []
        delete data.boss
        delete data.footer
        delete data.keys
      }
      return JSON.stringify(data)
    },
  }
}

export function visibleAsset(path: string) {
  if (/^(?:farmer-reel-[1-5]\.jpg|story-rice-field\.webp)$/.test(basename(path))) return true
  return /^(?:banner-[12]|news[123]|rice|corn|logo|footer-logo|map|landscape_transparent|Layered Green Wave Banner|PH Map - Where to Buy|Screenshot .+)\.(?:webp|png)$/i.test(basename(decodeURIComponent(path)))
}
