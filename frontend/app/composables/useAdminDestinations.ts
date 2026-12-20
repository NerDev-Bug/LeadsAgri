import { searchIndex, studio, type StudioPage } from '~/data/content'
import { siteFocus, visibleDestination } from '~/utils/siteFocus'

export interface AdminDestination {
  label: string
  to: string
  custom?: boolean
  group?: string
}

const siteDestinations: AdminDestination[] = [
  { label: 'Home', to: '/' },
  { label: 'Solutions by Crop', to: '/#solutions-by-crop' },
  { label: 'Kaagapay Tips', to: '/#kaagapay-tips' },
  { label: 'All Products', to: '/products' },
  { label: 'Real Farmers', to: '/#real-farmers' },
  { label: 'Homepage · Hybrid Rice Seeds', to: '/#hybrid-rice-seeds' },
  { label: 'Homepage · DigiSaka', to: '/#digisaka' },
  { label: 'Homepage · Where to Buy', to: '/#find-a-dealer' },
  { label: 'Homepage · Latest news', to: '/#news' },
  { label: 'Hybrid Rice Seeds', to: '/hybrid-rice-seeds' },
  { label: 'Boss ng Bukid', to: '/boss-ng-bukid' },
  { label: 'Kaagapay Tips page', to: '/kaagapay-tips' },
  { label: 'News', to: '/news' },
  { label: 'About LEADS', to: '/about-us' },
  { label: 'Contact Us', to: '/contact-us' },
  { label: 'Where to Buy', to: '/where-to-buy' },
  { label: 'Search', to: '/search' },
  { label: 'Careers', to: '/careers' },
]

export function useAdminDestinations(extra?: () => AdminDestination[], pages: () => Record<string, StudioPage> = () => studio.pages) {
  return computed<AdminDestination[]>(() => {
    const customPages = Object.values(pages())
      .filter(page => page.custom)
      .map(page => ({ label: page.title || 'Untitled page', to: page.route, custom: true }))
      .reverse()

    const destinations = [
      ...customPages,
      ...searchIndex()
        .filter(item => item.name && /^\/(?!\/)/.test(item.to))
        .map(item => ({ label: item.name, to: item.to, group: item.type })),
      ...(siteFocus.enabled ? siteFocus.menu : siteDestinations),
      ...siteFocus.enabled ? [] : Object.entries(pages()).flatMap(([key, page]) => {
        // Detail templates serve many URLs. Only standalone pages have a
        // single unambiguous URL for their sections.
        if (isDetailPage(key) || !page.route) return []
        const name = key === 'home' ? 'Home' : page.title || page.route
        return page.structure.filter(block => !block.hidden).map((block, index) => ({
          group: 'Page sections',
          label: name + ' · ' + (index + 1) + '. ' + String(block.props.title || block.props.ctaLabel || block.props.alt || block.type),
          to: page.route.split('?')[0] + '#section-' + block.id,
        }))
      }),
      ...(extra ? extra() : []),
    ]

    return [...new Map(destinations.filter(option => visibleDestination(option.to)).map(option => [option.to, option])).values()]
  })
}

export function isDetailPage(key: string) {
  return ['productDetail', 'hybridDetail', 'tipDetail', 'newsDetail', 'cropJourney'].includes(key)
}
