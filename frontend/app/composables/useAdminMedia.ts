import { banners, homeBands, imageLibrary, logo } from '~/data/content'
import { siteFocus } from '~/utils/siteFocus'

interface MediaItem {
  name: string
  url: string
  uploaded: boolean
  mime?: string
}

export function useAdminMedia() {
  const client = useSanctumClient()
  const records = useState<MediaItem[]>('admin-media', () => [])
  const loading = useState('admin-media-loading', () => false)
  const loadError = useState('admin-media-error', () => false)
  const query = ref('')
  const filter = ref('All images')
  const imagesBySource = computed(() => {
    const images = new Map<string, MediaItem>()
    function add(url: string, name: string) {
      if (url && !images.has(url)) images.set(url, { url, name, uploaded: false })
    }
    for (const item of records.value) if (item.uploaded) images.set(item.url, item)
    for (const [name, url] of Object.entries(imageLibrary)) add(url, name)
    banners.forEach((url, i) => add(url, 'Banner ' + (i + 1)))
    homeBands.forEach((url, i) => add(url, 'Homepage image ' + (i + 1)))
    add(logo, 'LEADS logo')
    for (const item of records.value) if (!images.has(item.url)) images.set(item.url, item)
    return [...images.values()]
  })
  const library = computed(() => {
    const term = query.value.trim().toLowerCase()
    const source = filter.value
    if (!term && source === 'All images') return imagesBySource.value
    return imagesBySource.value.filter(item =>
      (source === 'All images' || item.uploaded === (source === 'Uploads'))
      && (!term || (item.name + ' ' + item.url).toLowerCase().includes(term)))
  })
  async function load(background = false) {
    if (siteFocus.enabled || loading.value) return false
    loading.value = true
    loadError.value = false
    try {
      const images = await client<MediaItem[]>('/api/admin/media', { query: { sync: background ? 1 : undefined }, timeout: 15000 })
      if (!Array.isArray(images)) throw new Error('Invalid media listing')
      records.value = images
      return true
    }
    catch {
      if (!background) loadError.value = true
      return false
    }
    finally { loading.value = false }
  }
  async function uploadImage(file: File) {
    const body = new FormData()
    body.append('file', file)
    const { url } = await client<{ url: string }>('/api/admin/media', { method: 'POST', body })
    if (!url || typeof url !== 'string') throw new Error('Missing uploaded image address')
    if (!siteFocus.enabled && !records.value.some(item => item.url === url)) {
      records.value.unshift({ name: file.name, url, uploaded: true, mime: file.type })
    }
    return url
  }
  return { library, loading, loadError, query, filter, refresh: () => load(), syncMedia: () => load(true), uploadImage }
}
