// Export the full rollback defaults even when the five-area build is active.
import focus from '../../site-focus.json' with { type: 'json' }
import source from '../app/data/site-content.json' with { type: 'json' }

focus.enabled = false
const site = await import('../app/data/content.ts')
const articles = site.newsCards.map(({ to }) => ({ to, ...site.newsArticle(to.split('/').pop()) }))
const stages = Object.fromEntries(Object.entries(source.crops).map(([crop, rows]) => [crop, rows.map(row => row.slice(0, 5))]))

process.stdout.write(JSON.stringify({
  builder: { layout: site.builderLayout },
  studio: site.studio,
  hero: { slides: site.slides },
  homepage: {
    solutions: site.solutions, seeds: site.seedsIntro, seedCards: site.seeds, tips: site.tipsIntro,
    farmers: site.farmers, dealer: site.dealerIntro, news: site.newsIntro,
    searchPlaceholder: site.searchPlaceholder.value,
  },
  crops: site.crops,
  tips: site.tips,
  news: { cards: site.newsCards, articles },
  products: source.products,
  dealers: site.dealerList,
  footer: site.footerContent,
  references: { stages, videos: site.farmerVideos, assets: site.imageLibrary },
}))
