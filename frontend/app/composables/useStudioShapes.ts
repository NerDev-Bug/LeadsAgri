import type { StudioPage, StudioTheme } from '~/data/content'
import { arrowDirection, canvasScale } from '~/utils/studioPointer'
import { fitShape, shapeColor, transformShape, type ShapeBox, type ShapeKind, type StudioShape } from '~/utils/studioShapes'

export function useStudioShapes(
  page: Ref<StudioPage | null>, frame: Ref<HTMLIFrameElement | null>, theme: () => StudioTheme,
  onSelect: () => void,
) {
  const selectedId = ref('')
  const selected = computed(() => page.value?.shapes.find(shape => shape.id === selectedId.value))
  const sectionId = ref('')
  const dragging = ref<ShapeKind>()
  const highlight = ref<{ left: number, top: number, width: number, height: number }>()
  const bar = ref<HTMLElement>()
  let reveal = false

  const sections = () => Array.from(frame.value?.contentDocument?.querySelectorAll<HTMLElement>('[data-studio-block]') || [])
    .filter(el => el.offsetWidth && el.offsetHeight)
  function section(id: string) {
    return sections().find(el => el.dataset.studioBlock === id)
  }
  function chooseSection(preferred?: string) {
    const height = frame.value?.clientHeight || 0
    let best = 0
    sectionId.value = ''
    for (const element of sections()) {
      const id = element.dataset.studioBlock!
      const rect = element.getBoundingClientRect()
      const visible = Math.min(height, rect.bottom) - Math.max(0, rect.top)
      if (id === preferred) {
        sectionId.value = id
        return
      }
      if (visible > best) {
        sectionId.value = id
        best = visible
      }
    }
    if (!sectionId.value) sectionId.value = sections()[0]?.dataset.studioBlock || ''
  }
  function revealShape(force = false) {
    if (!(force || reveal) || !selectedId.value) return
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
    nextTick(() => {
      bar.value?.focus({ preventScroll: true })
      if (scroll) requestAnimationFrame(() => revealShape())
    })
  }
  function clear() {
    selectedId.value = ''
    reveal = false
    endDrag()
  }
  function add(kind: ShapeKind, blockId = sectionId.value, x = .5, y = .5, scroll = true) {
    const host = section(blockId)
    if (!host || !page.value) return
    const size = Math.min(156, host.clientWidth * .46, host.clientHeight * .65)
    const wide = kind === 'arrow' || kind === 'ribbon' || kind === 'rounded'
    const id = crypto.randomUUID()
    const box = fitShape({ x, y, width: size * (wide ? 1.6 : 1), height: size, angle: 0 }, host.getBoundingClientRect())
    page.value.shapes.push({ id, blockId, kind, color: shapeColor(kind, theme()), opacity: 100, ...box })
    select(id, scroll)
  }
  function endDrag() {
    dragging.value = undefined
    highlight.value = undefined
  }
  function track(event: DragEvent, drop = false) {
    const iframe = frame.value
    if (!iframe || !dragging.value) return
    const rect = iframe.getBoundingClientRect()
    const scale = canvasScale(iframe)
    const x = (event.clientX - rect.left) / scale, y = (event.clientY - rect.top) / scale
    const host = iframe.contentDocument?.elementFromPoint(x, y)?.closest<HTMLElement>('[data-studio-block]')
    const area = host?.getBoundingClientRect()
    highlight.value = area && { left: area.left, top: area.top, width: area.width, height: area.height }
    if (!drop) return
    if (area && host) add(dragging.value, host.dataset.studioBlock, (x - area.left) / area.width, (y - area.top) / area.height, false)
    endDrag()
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
    selected, sectionId, dragging, highlight, bar, chooseSection, revealShape, select,
    clear, add, endDrag, track, change, duplicate, remove, order, keydown,
  }
}
