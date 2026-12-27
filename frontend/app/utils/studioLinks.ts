import { studio } from '~/data/content'
import { websiteDestination } from './siteFocus'

// Keep the record's canonical address intact. A card in a particular section
// can lead somewhere else without changing the record or other lists.
export function studioRecordLink(pageKey: string, blockId: string, route: string) {
  const override = studio.pages[pageKey]?.linkOverrides?.[blockId]?.[route]
  return { 'data-studio-route': route, to: websiteDestination(override) || route }
}
