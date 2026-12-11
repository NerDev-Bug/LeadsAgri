import { studio } from '~/data/content'

export interface AdminDestination {
  label: string
  to: string
}

const siteDestinations: AdminDestination[] = [
  { label: 'Home', to: '/' },
  { label: 'Solutions by Crop', to: '/#solutions-by-crop' },
  { label: 'Kaagapay Tips', to: '/#kaagapay-tips' },
  { label: 'All Products', to: '/products' },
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

export function useAdminDestinations(extra?: () => AdminDestination[]) {
  return computed<AdminDestination[]>(() => {
    const customPages = Object.values(studio.pages)
      .filter(page => page.custom)
      .map(page => ({ label: page.title || 'Untitled page', to: page.route }))

    const destinations = [
      ...siteDestinations,
      ...(extra ? extra() : []),
      ...customPages,
    ]

    return [...new Map(destinations.map(option => [option.to, option])).values()]
  })
}
