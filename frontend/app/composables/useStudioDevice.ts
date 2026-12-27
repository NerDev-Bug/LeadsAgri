import { studioDevices, type StudioDevice } from '~/utils/studioDevices'

// The live iframe and visitor page each track their own viewport.
export function useStudioDevice() {
  const device = ref<StudioDevice>('desktop')
  onMounted(() => {
    const queries = studioDevices.map(frame => window.matchMedia(frame.query))
    const update = () => {
      device.value = studioDevices[queries.findIndex(query => query.matches)]?.key ?? 'desktop'
    }
    update()
    for (const query of queries) query.addEventListener('change', update)
    onBeforeUnmount(() => {
      for (const query of queries) query.removeEventListener('change', update)
    })
  })
  return device
}
