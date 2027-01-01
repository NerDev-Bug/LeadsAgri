import type { StudioElementStyle, StudioAdvanced } from '~/data/content'
import { mainComponents } from './components'
import { siteFocus } from '~/utils/siteFocus'
import { applyBlockCopy, captureBlock, removeBlockStyles, type BlockCopy } from '~/utils/studioBlockCopy'
import { deviceStyle, updateDeviceStyle, type StudioDevice } from '~/utils/studioDevices'
import { studioLayouts } from '~/utils/studioLayouts'
import { moveItem } from '~/utils/adminList'
import { clone } from '~/utils/clone'
import { genericBlocks, functionalBlocks, defaultBlockProps } from './catalog'
import { project, createBlock, documentPages, type Hit } from './document'
import { useRenderedSections } from './rendered'
import { publicAddress, routeIndex } from './preview'
import { useSession } from './session'

export const insertTools = [
  { type: '', icon: 'plus', label: 'Insert layers', key: 'F' },
  { type: 'richText', icon: 'text', label: 'Add text', key: 'T' },
  { type: 'imageBanner', icon: 'image', label: 'Add image', key: 'I' },
  { type: 'button', icon: 'link', label: 'Add button', key: 'B' },
] as const

export function createEditor() {
  const activity = useAdminActivity()
  const session = useSession()
  const { site, pageId, command } = session
  const route = useRoute()
  const pages = computed(() => documentPages(site.value.studio))
  const graph = computed(() => project(site.value, pageId.value, pages.value))
  const routes = computed(() => routeIndex(pages.value, site.value.cards))
  const linkedRoute = ref<{ page: string, route: string }>()
  const address = computed(() => linkedRoute.value?.page === pageId.value ? linkedRoute.value.route : graph.value.current.route)
  const page = computed(() => graph.value.page)
  const devices = ref<StudioDevice>('desktop')
  // Screen sizes are local canvas preferences. Only the page, layer and
  // explicit links are part of the publishable document.
  const insertDevice = ref<StudioDevice | ''>('')
  const screenSizes = reactive(new Map<string, StudioDevice>())
  const screens = reactive(new Map<string, { key: string, block?: string }>())
  function addScreen(key: string, route: string, device: StudioDevice, block?: string) {
    screens.delete(route)
    screens.set(route, { key, block })
    screenSizes.set(route, device)
  }
  const compare = ref(false)
  const preview = ref(false)
  const tool = ref<'select' | 'hand'>('select')
  const mask = ref<StudioAdvanced['shape']>()
  const frame = shallowRef<HTMLIFrameElement | null>(null)
  const ready = ref(false)
  const rendered = useRenderedSections(frame, ready, preview)
  const tab = ref<'Design' | 'Content' | 'Theme'>('Design')
  const pane = ref<'Layers' | 'Assets' | 'History'>('Layers')
  const drawer = ref<'left' | 'right' | null>(null)
  const creating = ref(false)
  const hit = ref<Hit>()
  const selected = ref('')
  const layer = computed(() => graph.value.nodes.get(selected.value))
  const shapes = useStudioShapes(page, frame, () => site.value.studio.theme, () => {
    selected.value = ''
    hit.value = undefined
    tab.value = 'Design'
    drawer.value = 'right'
  })
  const destinations = useAdminDestinations(undefined, () => site.value.studio.pages)
  const palette = computed(() => [...genericBlocks.filter(b => pageId.value !== 'home' || b.type !== 'pageHeading'),
    ...(functionalBlocks[pageId.value] || []).filter(def => !page.value.structure.some(b => b.type === def.type))])
  const key = computed(() => {
    const item = layer.value
    if (!item) return ''
    return hit.value?.textKey || (item.type === 'global' ? 'global' : 'block') + '::' + item.id + '::'
  })
  const part = computed(() => !!key.value.split('::')[2])
  const saved = computed(() => site.value.studio.textStyles[key.value] || {})
  const style = computed(() => deviceStyle(saved.value, devices.value))
  function change(patch?: StudioElementStyle) {
    if (!key.value) return
    const next = updateDeviceStyle(saved.value, devices.value, patch ? { ...style.value, ...patch } : undefined)
    if (Object.keys(next).length) site.value.studio.textStyles[key.value] = next
    else delete site.value.studio.textStyles[key.value]
  }
  const clipboard = shallowRef<BlockCopy>()
  const brush = shallowRef<StudioElementStyle>()
  const kind = computed(() => !part.value ? 'block' : hit.value?.isImage ? 'image' : 'text')
  const brushKind = ref('')
  function copyStyle() {
    const { width, height, margins, offset, ...appearance } = clone(style.value)
    brush.value = appearance
    brushKind.value = kind.value
  }
  function post(type: string, data = {}) {
    frame.value?.contentWindow?.postMessage({ type: 'leads:' + type, ...data }, location.origin)
  }
  function clear() {
    selected.value = ''
    hit.value = undefined
    shapes.clear()
    if (import.meta.client) post('clear-active')
  }
  function select(id: string, target?: Hit, edit = false) {
    const item = graph.value.nodes.get(id)
    if (!item) return
    if (!target) clear()
    else shapes.clear()
    selected.value = id
    hit.value = target
    tab.value = edit ? 'Content' : 'Design'
    if (edit || !target) drawer.value = 'right'
    if (!target && ready.value) {
      post('focus-block', { blockId: id })
    }
  }
  const focusAfterRender = ref('')
  function setPage(id: string, routeOverride?: string) {
    pageId.value = id
    linkedRoute.value = routeOverride && routeOverride !== graph.value.current.route
      ? { page: id, route: routeOverride } : undefined
  }
  function openPage(id: string, content = false, routeOverride?: string) {
    if (!Object.hasOwn(site.value.studio.pages, id)) return
    clear()
    tool.value = 'select'
    focusAfterRender.value = ''
    setPage(id, routeOverride)
    tab.value = content ? 'Content' : 'Design'
    preview.value = false
    drawer.value = content ? 'right' : null
  }
  function navigate(query: typeof route.query) {
    const requested = String(query.view || query.page || 'home')
    openPage(Object.hasOwn(site.value.studio.pages, requested) ? requested : 'home', !!query.view)
    if (query.view === 'theme') tab.value = 'Theme'
    if (query.section === 'farmers') select('home-farmers', undefined, true)
    if (typeof query.layer === 'string' && graph.value.nodes.get(query.layer)?.block) select(query.layer, undefined, true)
    creating.value = query.new === '1' && !siteFocus.enabled
  }
  function restore() {
    session.restore()
    const query = route.query
    if (query.page || query.view) navigate(query)
    else openPage(pageId.value)
  }
  navigate(route.query)
  onBeforeRouteUpdate(to => {
    if (session.recovery.value) return false
    navigate(to.query)
  })
  function focusNew(id: string) {
    tool.value = 'select'
    pane.value = 'Layers'
    select(id, undefined, true)
    focusAfterRender.value = id
  }
  function createPage(title: string, slug: string, type: string, link: boolean, device: StudioDevice, connect?: (path: string) => void) {
    if (siteFocus.enabled || !title.trim() || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return 'Enter a title and a valid address.'
    const path = '/' + slug
    if (['admin','admin-builder','api','products','news','kaagapay-tips','hybrid-rice-seeds','solutions-by-crop','leads'].includes(slug)
      || graph.value.pages.some(p => p.route.split('?')[0] === path)) return 'This address is already in use.'
    const id = 'custom-' + slug
    const section = createBlock(type, defaultBlockProps[type])
    command('Create ' + title, () => {
      site.value.studio.pages[id] = { title: title.trim(), custom: true, summary: '', image: '', backgroundImage: '',
        ctaLabel: '', ctaTo: '', body: '', fields: {}, blocks: [], shapes: [], route: path,
        structure: [createBlock('pageHeading'), section] }
      if (link) site.value.studio.header.nav.push({ label: title.trim(), to: path })
      connect?.(path)
      addScreen(pageId.value, address.value, devices.value)
      addScreen(id, path, device)
      openPage(id)
      chooseDevice(device)
    })
    creating.value = false
    focusNew(section.id)
  }
  function unlink(path: string, entirePage = false) {
    const keep = (item: { to: string }) => (entirePage ? item.to.split('#')[0] : item.to) !== path
    const header = site.value.studio.header
    header.nav = header.nav.filter(keep)
    site.value.footer.quickLinks = site.value.footer.quickLinks.filter(keep)
  }
  function archivePage() {
    if (!page.value.custom || !confirm('Archive this page and remove its menu and footer links on publish?')) return
    command('Archive page', () => {
      unlink(page.value.route, true)
      for (const b of page.value.structure) removeBlockStyles(site.value.studio.textStyles, b.id)
      delete site.value.studio.pages[pageId.value]
      openPage('home')
    })
  }
  const drag = ref<{ type: string, from?: number }>()
  const length = computed(() => graph.value.layers.length - 2)
  const slot = computed(() => layer.value && layer.value.index >= 0 ? layer.value.index + 1 : length.value)
  const insertion = ref<{ type: string, at: number }>()
  function requestInsert(type = '', at = slot.value) {
    if (insertion.value || preview.value || session.recovery.value) return
    insertion.value = { type, at }
  }
  function insert(type: string, at = slot.value, options: {
    source?: BlockCopy
    props?: Record<string, string>
    size?: StudioElementStyle
    device?: StudioDevice
  } = {}) {
    const { source, props, size, device } = options
    const bundle = studioLayouts.find(item => 'layout-' + item.id === type)
    if (!source && !bundle && !palette.value.some(item => item.type === type)) return
    command('Insert ' + (bundle?.title || type), () => {
      const items = bundle?.blocks || [{ type, props: {} }]
      const blocks = items.map(item => {
        const b = createBlock(item.type, { ...defaultBlockProps[item.type], ...item.props, ...props })
        if (size) site.value.studio.textStyles['block::' + b.id + '::'] = size
        return source ? applyBlockCopy(source, b.id, page.value, site.value.studio.textStyles) : b
      })
      if (pageId.value === 'home') {
        site.value.layout.splice(at, 0, ...blocks.map(b => b.id))
        page.value.structure.push(...blocks)
        page.value.structure.sort((a,b) => site.value.layout.indexOf(a.id) - site.value.layout.indexOf(b.id))
      } else page.value.structure.splice(at, 0, ...blocks)
      compare.value = false
      if (!siteFocus.enabled) {
        for (const block of [...blocks].reverse()) {
          const path = address.value.split('#')[0] + '#section-' + block.id
          addScreen(pageId.value, path, device || insertDevice.value || devices.value, block.id)
        }
      }
      focusNew(blocks[0]!.id)
    })
  }
  function move(from: number, to: number) {
    if (from < 0 || to < 0 || to >= length.value || from === to) return
    command('Reorder layers', () => {
      if (pageId.value === 'home') moveItem(site.value.layout, from, to)
      else moveItem(page.value.structure, from, to)
    })
    focusAfterRender.value = selected.value
  }
  function drop(at: number) {
    const item = drag.value
    drag.value = undefined
    if (!item) return
    if (item.from == null) requestInsert(item.type, at)
    else move(item.from, at > item.from ? at - 1 : at)
  }
  const canCopy = computed(() => genericBlocks.some(item => item.type === layer.value?.block?.type && item.type !== 'pageHeading'))
  const components = computed(() => mainComponents(site.value.studio))
  const main = computed(() => components.value.find(item => item.block.id === layer.value?.block?.sourceId))
  function makeComponent() {
    const block = layer.value?.block
    if (!block || block.sourceId || !canCopy.value) return
    command('Create component', () => {
      const name = String(block.props.title || block.props.ctaLabel || layer.value!.name)
      block.componentName = name.slice(0, 64) || 'Component'
    })
    pane.value = 'Assets'
  }
  function instantiate(id: string) {
    const item = components.value.find(entry => entry.block.id === id)
    if (!item) return
    const data = captureBlock(item.block, site.value.studio.pages[item.page]!, site.value.studio.textStyles)
    delete data.block.componentName
    data.block.sourceId = id
    insert(data.block.type, slot.value, { source: data })
  }
  function openSource() {
    const target = main.value
    if (!target) return
    openPage(target.page)
    focusNew(target.block.id)
  }
  function capture() {
    if (!canCopy.value || !layer.value?.block) return
    const data = captureBlock(layer.value.block, page.value, site.value.studio.textStyles)
    delete data.block.componentName
    delete data.block.sourceId
    clipboard.value = data
  }
  function paste() {
    if (clipboard.value) insert(clipboard.value.block.type, slot.value, { source: clipboard.value })
  }
  function remove() {
    const block = layer.value?.block
    if (!block || !confirm('Remove this layer and its shapes? You can undo this change.')) return
    command('Remove layer', () => {
      page.value.structure = page.value.structure.filter(b => b.id !== block.id)
      page.value.shapes = page.value.shapes.filter(s => s.blockId !== block.id)
      removeBlockStyles(site.value.studio.textStyles, block.id)
      if (pageId.value === 'home') site.value.layout = site.value.layout.filter(id => id !== block.id)
      unlink(page.value.route.split('?')[0] + '#section-' + block.id)
      clear()
    })
  }
  function undo(step: -1 | 1) {
    session.travel(step)
    if (!layer.value && !shapes.selected.value) clear()
  }
  function rememberPreview() {
    // A search, hash or record change might reuse the same page component.
    const doc = frame.value?.contentDocument
    const next = doc && publicAddress(doc.URL, address.value)
    const target = next && routes.value.get(next.path)
    if (next && target) setPage(target.key, next.route)
  }
  function chooseDevice(device: StudioDevice) {
    if (preview.value && device !== devices.value) rememberPreview()
    devices.value = device
    if (screens.has(address.value)) screenSizes.set(address.value, device)
    compare.value = false
  }
  function present() {
    if (!preview.value) activity.record('preview')
    if (preview.value) rememberPreview()
    preview.value = !preview.value
    compare.value = false
    focusAfterRender.value = ''
    tab.value = 'Design'
    tool.value = 'select'
    drawer.value = null
    clear()
  }
  const find = ref<() => void>()
  return reactive({ ...session, restore, graph, routes, rendered, address, page, layer, frame, ready, devices, tool, compare, preview, tab, pane, drawer, creating,
    mask, screens, screenSizes, insertDevice, components, main, makeComponent, instantiate, openSource,
    selected, shapes, destinations, hit, palette, key, part, style, change, saved, brush, brushKind, kind, copyStyle, post, select,
    clear, openPage, createPage, archivePage, focusAfterRender, insertion, requestInsert, insert, drag, drop, length, move, canCopy, capture,
    clipboard, paste, remove, undo, present, chooseDevice, find })
}
export type Editor = ReturnType<typeof createEditor>
export const editorKey: InjectionKey<Editor> = Symbol('workbench')
export function useEditor() { return inject(editorKey)! }
