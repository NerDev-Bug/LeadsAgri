import type { StudioPage, StudioPageBlock, StudioSettings } from '~/data/content'
import { clone } from '~/utils/clone'

type Styles = StudioSettings['textStyles']

function styleKeys(styles: Styles, blockId: string) {
  return Object.keys(styles).filter(key => key.startsWith(`block::${blockId}::`))
}

export function removeBlockStyles(styles: Styles, blockId: string) {
  for (const key of styleKeys(styles, blockId)) delete styles[key]
}

export function captureBlock(block: StudioPageBlock, page: StudioPage, styles: Styles) {
  // Keep only the path within this block. The empty path styles the whole block.
  const prefix = `block::${block.id}::`
  const copy = {
    block,
    shapes: page.shapes.filter(shape => shape.blockId === block.id),
    styles: styleKeys(styles, block.id).map(key => [key.slice(prefix.length), styles[key]!] as const),
  }
  return clone(copy) as typeof copy
}

export type BlockCopy = ReturnType<typeof captureBlock>

export function applyBlockCopy(copy: BlockCopy, id: string, page: StudioPage, styles: Styles) {
  // Each paste is independent, including nested carousel slides and effect settings.
  const data = clone(copy)
  for (const shape of data.shapes) page.shapes.push({ ...shape, id: crypto.randomUUID(), blockId: id })
  for (const [path, style] of data.styles) styles[`block::${id}::${path}`] = style
  return { ...data.block, id }
}
