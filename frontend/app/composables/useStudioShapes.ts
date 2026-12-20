import type { StudioPage, StudioTheme } from '~/data/content'
import { arrowDirection } from '~/utils/studioPointer'
import { fitShape, shapeColor, transformShape, type ShapeBox, type ShapeKind, type StudioShape } from '~/utils/studioShapes'

export function useStudioShapes(
  page: Ref<StudioPage | null>, frame: Ref<HTMLIFrameElement | null>, theme: () => StudioTheme,
  onSelect: () => void,
) {
  const selectedId = ref('')
  const selected = computed(() => page.value?.shapes.find(shape => shape.id === selectedId.value))
  let reveal = false

  const sections = () => Array.from(frame.value?.contentDocument?.querySelectorAll<HTMLElement>('[data-studio-block]') || [])
    .filter(el => el.offsetWidth && el.offsetHeight)
  function section(id: string) {
    return sections().find(el => el.dataset.studioBlock === id)
  }
  function chooseSection(preferred?: string) {
    const blocks = sections()
    const chosen = blocks.find(el => el.dataset.studioBlock === preferred)
    if (chosen) return chosen
    const height = frame.value?.clientHeight || 0
    let best = 0
    let host = blocks[0]
    for (const el of blocks) {
      const rect = el.getBoundingClientRect()
      const visible = Math.min(height, rect.bottom) - Math.max(0, rect.top)
      if (visible > best) {
        best = visible
        host = el
      }
    }
    return host
  }
  function revealShape() {
    if (!reveal || !selectedId.value) return
    const el = frame.value?.contentDocument?.querySelector<HTMLElement>('[data-studio-shape="' + CSS.escape(selectedId.value) + '"]')
    if (el) {
      reveal = false
      const doc = el.ownerDocument
      const rect = el.getBoundingClientRect()
      const top = doc.querySelector('header')?.getBoundingClientRect().bottom || 0
      const bottom = doc.documentElement.clientHeight
      const turn = el.querySelector('[data-grip="rotate"]')?.getBoundingClientRect()
      const upper = Math.min(rect.top - 12, turn?.top ?? rect.top)
      const lower = Math.max(rect.bottom + 12, turn?.bottom ?? rect.bottom)
      if (upper >= top && lower <= bottom) return
      // Center the handles with the shape when they fit in the preview.
      const center = lower - upper <= bottom - top ? (upper + lower) / 2 : (rect.top + rect.bottom) / 2
      doc.defaultView?.scrollBy({ top: center - (top + bottom) / 2, behavior: 'instant' })
    }
  }
  function select(id: string, scroll = true, box?: ShapeBox) {
    const shape = page.value?.shapes.find(item => item.id === id)
    if (!shape) return
    if (box) {
      const { x, y, width, height, angle } = box
      if (![x, y, width, height, angle].every(Number.isFinite) || width <= 0 || height <= 0) return
      Object.assign(shape, { x, y, width, height, angle })
    }
    if (id !== selectedId.value || scroll) onSelect()
    selectedId.value = id
    reveal = scroll
    frame.value?.contentWindow?.postMessage({ type: 'leads:shape-active', shapeId: id }, location.origin)
    if (scroll) requestAnimationFrame(revealShape)
  }
  function clear() {
    selectedId.value = ''
    reveal = false
  }
  function add(kind: ShapeKind, preferred?: string, link?: { label: string, to: string }) {
    const host = link && preferred ? section(preferred) : chooseSection(preferred)
    if (!host || !page.value) return
    const blockId = host.dataset.studioBlock!
    const size = Math.min(156, host.clientWidth * .46, host.clientHeight * .65)
    const wide = kind === 'arrow' || kind === 'ribbon' || kind === 'rounded'
    const id = crypto.randomUUID()
    const geometry = link
      ? { x:.72, y:.8, width:Math.min(300, Math.max(160, link.label.length * 13)), height:64 }
      : { x:.5, y:.5, width:size * (wide ? 1.6 : 1), height:size }
    const area = host.getBoundingClientRect()
    let box = fitShape({ ...geometry, angle:0 }, area)
    if (link) {
      // Keep each new link clickable when several are added to one section.
      const existing = page.value.shapes.filter(s => s.blockId === blockId && s.linkTo).map(s => fitShape(s, area))
      const slots = [.8, .55, .3, .1].flatMap(y => [.72, .28].map(x => fitShape({ ...box, x, y }, area)))
      box = slots.find(slot => existing.every(other =>
        Math.abs(other.x - slot.x) * area.width >= (other.width + slot.width) / 2 + 6 ||
        Math.abs(other.y - slot.y) * area.height >= (other.height + slot.height) / 2 + 6)) || box
    }
    const style = link
      ? { color:theme().primary, text:link.label, linkLabel:link.label, linkTo:link.to }
      : { color:shapeColor(kind, theme()) }
    page.value.shapes.push({ id, blockId, kind, opacity:100, ...style, ...box })
    select(id)
  }
  function change(patch: Partial<StudioShape>) {
    if (!selected.value) return
    Object.assign(selected.value, patch)
    if (patch.blockId) reveal = true
  }
  function duplicate() {
    const shape = selected.value
    if (!shape || !page.value) return
    const id = crypto.randomUUID()
    const offset = (value: number) => value + (value > .7 ? -.06 : .06)
    page.value.shapes.push({ ...shape, id, x: offset(shape.x), y: offset(shape.y) })
    select(id)
  }
  function remove() {
    if (!page.value) return
    page.value.shapes = page.value.shapes.filter(item => item.id !== selectedId.value)
    clear()
    onSelect()
  }
  function order(front: boolean) {
    const list = page.value?.shapes
    if (!list || !selected.value) return
    const [shape] = list.splice(list.indexOf(selected.value), 1)
    if (!shape) return
    if (front) list.push(shape)
    else list.unshift(shape)
  }
  function keydown(event: KeyboardEvent) {
    const shape = selected.value
    if (!shape) return
    const area = section(shape.blockId)?.getBoundingClientRect()
    const { x, y } = arrowDirection(event.key)
    if (event.key === 'Delete' || event.key === 'Backspace') remove()
    else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'd') duplicate()
    else if ((x || y) && area) {
      const step = event.shiftKey ? 10 : 1
      change(transformShape(fitShape(shape, area), area, 'move', x * step, y * step, false))
    }
    else return
    event.preventDefault()
  }
  return {
    selected, revealShape, select, clear, add, change, duplicate, remove, order, keydown,
  }
}
