import { catalogProducts, dealerList, newsCards } from '~/data/content'
import { siteFocus } from '~/utils/siteFocus'

interface AdminModuleDestination {
  title: string
  icon: string
  to: string
  description?: string
  count?: number
  page?: string
}

function createAdminModules() {
  const route = useRoute()
  const inBuilder = computed(() => route.path.startsWith('/admin-builder'))
  const catalog = computed<AdminModuleDestination[]>(() => [
    { title: 'Products', icon: 'package', to: '/admin/products', count: catalogProducts.length, description: 'Product details and crop recommendations' },
    { title: 'News', icon: 'news', to: '/admin/news', count: newsCards.length, description: 'Articles and Real Farmers reels' },
    { title: 'Dealers', icon: 'pin', to: '/admin/dealers', count: dealerList.length, description: 'Locations and contact details' },
  ])
  const tools: AdminModuleDestination[] = [
    { title: 'Inbox', icon: 'mail', to: '/admin/inbox', description: 'Review inquiries and newsletter signups.' },
    { title: 'Archive', icon: 'archive', to: '/admin/archive', description: 'Restore products, news articles and dealers.' },
  ]
  const builder = [
    { title: 'Site editor', icon: 'layout', to: '/admin-builder' },
    ...siteFocus.enabled ? [] : [
      { title: 'Page settings', icon: 'layers', to: '/admin-builder/pages' },
      { title: 'Media library', icon: 'image', to: '/admin-builder/media' },
    ],
    { title: 'Site archive', icon: 'archive', to: '/admin-builder/archive' },
  ]
  const forms: Record<string, { title: string, page?: string }> = {
    '/admin/backups': { title: 'Backups' },
    '/admin/news/reels': { title: 'Real Farmers reels' },
    '/admin-builder/navigation': { title: 'Navigation' },
    '/admin-builder/hero': { title: 'Banners', page: 'home' },
    '/admin-builder/homepage': { title: 'Homepage sections', page: 'home' },
    '/admin-builder/crops': { title: 'Crop solutions', page: 'home' },
    '/admin-builder/tips': { title: 'Kaagapay Tips', page: 'home' },
    '/admin-builder/footer': { title: 'Footer', page: 'home' },
  }
  const navigation = computed<{ title: string, items: AdminModuleDestination[] }[]>(() => [
    ...inBuilder.value ? [{ title: 'Website', items: builder }] : [],
    { title: 'Content', items: catalog.value },
    ...inBuilder.value ? [] : [{ title: 'Manage', items: tools }],
  ])
  const destinations = computed(() => navigation.value.flatMap(group => group.items))
  const current = computed(() => {
    const path = route.path.replace(/\/$/, '')
    return destinations.value.find(item => item.to === path) || forms[path]
  })
  return { navigation, destinations, current, catalog, tools, inBuilder }
}

// Share one navigation model within this admin layout only.
const modulesKey: InjectionKey<ReturnType<typeof createAdminModules>> = Symbol('admin modules')

export function provideAdminModules() {
  provide(modulesKey, createAdminModules())
}

export function useAdminModules() {
  return inject(modulesKey)!
}
