import { catalogProducts, dealerList, newsCards, studio } from '~/data/content'
import type { AdminUser } from '~/types/admin'
import { siteFocus } from '~/utils/siteFocus'

interface AdminModuleDestination {
  title: string
  icon: string
  to: string
  description: string
  meta?: string
  count?: number
  page?: string
}

export function useAdminModules() {
  const { user } = useSanctumAuth<AdminUser>()
  const dashboard = { title: 'Dashboard', icon: 'grid', to: '/admin', description: 'View website content and management tools.' }
  const builder = { title: 'Site editor', icon: 'layout', to: '/admin/builder', description: 'Design pages, arrange blocks and preview changes.', meta: 'Visual editor' }
  const catalog = computed<AdminModuleDestination[]>(() => [
    { title: 'Products', icon: 'package', to: '/admin/products', page: 'products', description: 'Manage products, crop notes and labels.', count: catalogProducts.length },
    { title: 'News', icon: 'news', to: '/admin/news', page: 'news', description: 'Edit news cards, images and full articles.', count: newsCards.length },
    { title: siteFocus.enabled ? 'Dealers / Where to Buy' : 'Dealers', icon: 'pin', to: '/admin/dealers', page: 'whereToBuy', description: 'Keep the dealer directory up to date.', count: dealerList.length },
  ])
  const workspace = siteFocus.enabled ? [] : [
    { title: 'Page settings', icon: 'layers', to: '/admin/pages', description: 'Find pages, edit layouts and create new pages.', meta: Object.keys(studio.pages).length + ' pages' },
    { title: 'Media library', icon: 'image', to: '/admin/media', description: 'Upload images and reuse site photography.', meta: 'Images' },
  ]
  // Direct links to standalone forms still need a breadcrumb and layout target.
  const forms: Record<string, { title: string, page?: string }> = {
    '/admin/navigation': { title: 'Navigation' },
    '/admin/hero': { title: 'Banners', page: 'home' },
    '/admin/homepage': { title: 'Homepage sections', page: 'home' },
    '/admin/crops': { title: 'Crop solutions', page: 'home' },
    '/admin/tips': { title: 'Kaagapay Tips', page: 'home' },
    '/admin/footer': { title: 'Footer', page: 'home' },
  }
  const tools = computed<AdminModuleDestination[]>(() => [
    ...siteFocus.enabled ? [] : [{ title: 'Inbox', icon: 'mail', to: '/admin/inbox', description: 'Review inquiries and newsletter signups.', meta: 'Visitors' }],
    { title: 'Archive', icon: 'archive', to: '/admin/archive', description: 'Find and restore archived content.', meta: 'Recovery' },
    ...user.value?.is_superadmin ? [{ title: 'Backups', icon: 'database', to: '/admin/backups', description: 'Save an encrypted database copy.', meta: 'Superadmin' }] : [],
  ])
  const navigation = computed<{ title: string, items: AdminModuleDestination[] }[]>(() => [
    { title: 'Website', items: [dashboard, builder, ...workspace] },
    { title: 'Content', items: catalog.value },
    { title: 'Manage', items: tools.value },
  ])
  const route = useRoute()
  const destinations = computed(() => navigation.value.flatMap(group => group.items))
  const current = computed(() => {
    const path = route.path.replace(/\/$/, '')
    return destinations.value.find(item => item.to === path) || forms[path]
  })
  return { navigation, destinations, current, catalog, tools }
}
