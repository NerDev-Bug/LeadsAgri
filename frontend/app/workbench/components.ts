import type { StudioSettings } from '~/data/content'

// Each instance carries the last resolved props, so SSR and restored archives
// can render it even when its main component is no longer available.
export function mainComponents(studio: StudioSettings) {
  return Object.entries(studio.pages).flatMap(([page, value]) => value.structure
    .filter(block => typeof block.componentName === 'string' && !block.sourceId).map(block => ({ page, block })))
}
export function resolveInstances(studio: StudioSettings) {
  const sources = new Map(mainComponents(studio).map(entry => [entry.block.id, entry.block]))
  for (const page of Object.values(studio.pages)) {
    for (const layer of page.structure) {
      if (!layer.sourceId) continue
      const source = sources.get(layer.sourceId)
      if (!source || source.type !== layer.type) {
        delete layer.sourceId
        continue
      }
      const data = JSON.stringify(source.props)
      if (data !== JSON.stringify(layer.props)) layer.props = JSON.parse(data)
    }
  }
}
