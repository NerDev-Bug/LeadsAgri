import { farmerVideos, type FarmerReel } from '~/data/content'
import { errorMessage } from '~/utils/errors'

type Result = { url: string, width: number, height: number }
type Status = { loading?: boolean, error?: string, message?: string }
const coversKey: InjectionKey<ReturnType<typeof provideReelThumbnails>> = Symbol('reel covers')

// Keep lookups with the form so switching inspector panels cannot lose a result.
export function provideReelThumbnails(fields: () => Record<string, string>, videos: () => FarmerReel[] = () => farmerVideos) {
  const client = useSanctumClient()
  const status = reactive<Record<string, Status>>({})
  const refresh = reactive<Record<string, number>>({})
  const uploads = reactive(new Set<string>())
  function observe(video: FarmerReel) {
    const key = video.imageKey
    const link = () => fields()[key + 'Url']?.trim() || video.href
    const original = link()
    const originalCover = fields()[key]
    watch([link, () => refresh[key]], ([url, attempt], [, previous], onCleanup) => {
      delete status[key]
      if (attempt === previous && url === original) {
        if (originalCover === undefined) delete fields()[key]
        else fields()[key] = originalCover
        return
      }
      if (!url.startsWith('https://')) return
      const controller = new AbortController()
      const before = fields()[key]
      status[key] = { loading: true }
      const timer = setTimeout(async () => {
        const current = () => status[key]?.loading && !controller.signal.aborted && url === link() && fields()[key] === before
        if (!current()) return
        try {
          const result = await client<Result>('/api/admin/reel-thumbnail', {
            method: 'POST', body: { url }, signal: controller.signal, timeout: 28000,
          })
          if (!current()) return
          const { width, height } = result
          const hd = Math.min(width, height) >= 720 && Math.max(width, height) >= 1280
          status[key] = { message: (hd ? 'HD' : 'Best available') + ' · ' + width + ' × ' + height }
          fields()[key] = result.url
        }
        catch (error) {
          if (current()) status[key] = { error: errorMessage(error, 'Could not load the thumbnail. Retry or choose an image.') }
        }
      }, 450)
      onCleanup(() => {
        clearTimeout(timer)
        controller.abort()
      })
    })
    watch(() => fields()[key], () => {
      if (status[key]?.loading || status[key]?.error) delete status[key]
    })
  }

  // One scope per reel. Reordering preserves pending covers, removing cancels them.
  const observers = new Map<string, ReturnType<typeof effectScope>>()
  watch(videos, list => {
    const keys = new Set(list.map(video => video.imageKey))
    for (const [key, scope] of observers) {
      if (keys.has(key)) continue
      scope.stop()
      observers.delete(key)
      uploads.delete(key)
      delete status[key]
      delete refresh[key]
    }
    for (const video of list) {
      if (observers.has(video.imageKey)) continue
      const scope = effectScope(true)
      observers.set(video.imageKey, scope)
      scope.run(() => observe(video))
    }
  }, { immediate: true })
  onScopeDispose(() => observers.forEach(scope => scope.stop()))

  const covers = {
    status,
    resetObservers() {
      for (const [key, scope] of observers) {
        scope.stop()
        delete status[key]
        delete refresh[key]
      }
      observers.clear()
    },
    uploading: computed(() => uploads.size > 0),
    pending: computed(() => uploads.size > 0 || Object.values(status).some(item => item.loading)),
    failed: computed(() => videos().findIndex(video => status[video.imageKey]?.error)),
    uploadingImage(key: string, busy: boolean) {
      if (busy) uploads.add(key)
      else uploads.delete(key)
    },
    retry(key: string) { refresh[key] = (refresh[key] || 0) + 1 },
    keep(key: string) { delete status[key] },
  }
  provide(coversKey, covers)
  return covers
}

export function useReelThumbnails() {
  return inject(coversKey)!
}
