import { siteFocus, websiteDestination, visibleDestination } from '~/utils/siteFocus'
import { carouselSlides } from '~/utils/studioCarousel'
import { deviceFrame, type StudioDevice } from '~/utils/studioDevices'
import { blockDefinitions } from './catalog'
import type { Editor } from './editor'
import { connections, addConnection, type Connection } from './connections'
import type { AdminDestination } from '~/composables/useAdminDestinations'
import { publicAddress, type Screen } from './preview'

interface Visit { key: string, route: string, section: string, destination: string, device: StudioDevice }
export const lineColors = ['#087949', '#8051af', '#b76818']

export function createPageFlow(e: Editor) {
  const showing = computed(() => !e.preview && !e.compare)
  const sectionId = computed(() => e.layer?.id || e.shapes.selected?.blockId || '')
  const index = ref(0)
  const perView = ref(3)
  const trail = ref<Visit[]>([])
  const destinations = computed(() => {
    const known = new Map<string,AdminDestination>(e.destinations.map(d => [d.to,d]))
    for (const p of e.routes.values()) {
      if (!known.has(p.route) && visibleDestination(p.route)) known.set(p.route, {to:p.route,label:p.name,group:p.template ? 'Records' : 'Site pages'})
      if (siteFocus.enabled || !p.template) continue
      for (const block of e.site.studio.pages[p.key]!.structure) {
        if (block.hidden) continue
        const to = p.route + '#section-' + block.id
        known.set(to, {to, label:p.name + ' · ' + String(block.props.title || block.type), group:'Record sections'})
      }
    }
    if (!siteFocus.enabled) {
      known.set('/#hero', { to:'/#hero', label:'Homepage · Main banner', group:'Page sections' })
      known.set('/#search', { to:'/#search', label:'Homepage · Search', group:'Page sections' })
    }
    return [...known.values()]
  })
  const source = computed(() => e.routes.get(e.address.split(/[?#]/)[0]!)?.name || e.graph.current.name)

  const labels = computed(() => new Map(destinations.value.map(d => [d.to,d.label])))
  const sections = computed(() => e.graph.layers.filter(item => !item.block?.hidden).map(item => {
    const data = e.rendered.get(item.id)
    const links = data?.links.slice() || []
    // A custom carousel renders only its active slide.
    if (item.block?.type === 'carousel') {
      for (const slide of carouselSlides(item.block.props.slides)) {
        if (slide.ctaLabel && slide.ctaTo) links.push({href:slide.ctaTo,label:slide.ctaLabel})
      }
    }
    const targets = new Map<string, Screen>()
    const origins = new Map<string, Element[]>()
    const others = new Map<string, { href: string, label: string, kind: string }>()
    for (const link of links) {
      const dest = publicAddress(link.href,e.address)
      const page = dest && e.routes.get(dest.path)
      if (!page || !dest) {
        const kind = /^(https?:|mailto:|tel:|\/\/)/i.test(link.href) ? 'External' : 'Unavailable'
        others.set(link.href,{...link,kind})
        continue
      }
      if (dest.route === e.address && !dest.hash) {
        others.set(dest.route, { ...link, kind:'This page' })
        continue
      }
      const term = dest.query.get('q')
      const name = dest.hash ? labels.value.get(dest.route) || page.name + ' · ' + dest.hash :
        term ? page.name + ' · ' + term : page.name
      targets.set(dest.route, { ...page, route: dest.route, name })
      if (link.element) origins.set(dest.route, [...origins.get(dest.route) || [], link.element])
    }
    return { id:item.id, name:item.block?.componentName || item.name, icon:item.icon,
      origins, targets:[...targets.values()], others:[...others.values()] }
  }))
  const current = computed(() => {
    const items = sections.value
    const anchor = publicAddress(e.address)?.hash
    const selected = items.find(s => s.id === sectionId.value) ||
      (anchor && items.find(s => e.rendered.get(s.id)?.anchor === anchor))
    if (selected) return selected
    // Prefer the main collection over a breadcrumb or global navigation.
    const main = items.filter(s => s.id !== 'header' && s.id !== 'footer' && s.targets.length)
    return main.sort((a,b) => b.targets.length - a.targets.length)[0] ||
      items.find(s => s.targets.length) || items[0]!
  })
  const total = computed(() => current.value.targets.length)
  // A screen can be on the canvas before there is a published link to it.
  // Hide stale entries after delete/undo and restore them if the edit is redone.
  const available = computed(() => {
    const known = new Set([e.address, ...current.value.targets.map(item => item.route)])
    const result: Screen[] = []
    for (const [route, { key, block }] of e.screens) {
      if (known.has(route)) continue
      const page = e.routes.get(publicAddress(route)?.path || '')
      if (page?.key !== key) continue
      const item = block && e.site.studio.pages[key]?.structure.find(b => b.id === block)
      if (block && (!item || item.hidden)) continue
      const name = item ? String(item.componentName || item.props.title || item.props.ctaLabel || blockDefinitions[item.type]?.label || item.type) : page.name
      result.push({ ...page, route, name })
    }
    return result.reverse()
  })
  const count = computed(() => total.value + available.value.length)
  const first = computed(() => Math.floor(index.value / perView.value) * perView.value)
  const visible = computed(() => [...current.value.targets, ...available.value]
    .slice(first.value,first.value + perView.value)
    .map((screen, i) => ({
      ...screen, linked: first.value + i < total.value,
      device: deviceFrame(e.screenSizes.get(screen.route) || e.devices),
    })))
  const target = computed(() => current.value.targets[index.value])
  const frames = shallowReactive(new Map<string, HTMLIFrameElement>())
  watch(count, n => { if (n && index.value >= n) index.value = 0 })
  const edits = computed(() => connections(e, current.value.id, e.rendered.get(current.value.id)?.links || []))
  const byDestination = computed(() => {
    const map = new Map<string,Connection[]>()
    for (const item of edits.value) {
      const href = publicAddress(item.href,e.address)?.route || item.href
      map.set(href,[...map.get(href) || [],item])
    }
    return map
  })
  function bindings(href: string) { return byDestination.value.get(href) || [] }
  function connector(href: string) {
    const items = bindings(href)
    if (items.length === 1) return items[0]
    if (e.hit?.originalRoute) return items.find(item => item.original === e.hit?.originalRoute)
    return items.find(item => item.href === e.shapes.selected?.linkTo && item.label === e.shapes.selected?.linkLabel)
  }
  function highlight(href?: string) {
    const route = href && publicAddress(href, e.address)?.route
    index.value = route ? Math.max(0, current.value.targets.findIndex(item => item.route === route)) : 0
  }
  watch([sectionId, () => e.hit, () => e.shapes.selected?.id], ([id, hit]) => {
    // Undo can deselect the link while its screen stays on the canvas.
    if (id) highlight(hit?.href || e.shapes.selected?.linkTo)
  }, { flush:'sync' })
  function pick(id: string) {
    e.select(id)
    e.drawer = null
  }
  const follow = ref('')
  function remember(destination: string) {
    trail.value.push({ key:e.pageId, route:e.address, section:current.value.id, destination, device:e.devices })
  }
  function linkPage(route: string, label: string) {
    remember(route)
    addConnection(e, current.value.id, label, route)
  }
  function open(screen: Screen) {
    remember(screen.route)
    e.openPage(screen.key, false, screen.route)
    e.chooseDevice(e.screenSizes.get(screen.route) || e.devices)
    index.value = 0
  }
  function back() {
    let visit = trail.value.pop()
    while (visit && !Object.hasOwn(e.site.studio.pages, visit.key)) visit = trail.value.pop()
    if (!visit) return
    e.openPage(visit.key, false, visit.route)
    e.chooseDevice(visit.device)
    pick(visit.section)
    // Restore by public URL after the source frame has rendered its links.
    // The destination may have moved in the list while editing.
    follow.value = visit.destination
  }
  function startPage(key: string) {
    trail.value = []
    e.openPage(key)
    e.chooseDevice(e.screenSizes.get(e.address) || e.devices)
    index.value = 0
  }
  const pending = shallowRef<{ id: string, edit?: Connection, screen?: Screen }>()
  const drag = shallowRef<{ id: string, edit?: Connection, x:number, y:number }>()
  const canAdd = computed(() => e.ready && (['header','footer'].includes(current.value.id)
    ? !siteFocus.enabled : e.rendered.has(current.value.id)))
  function connect(edit?: Connection) {
    if (!edit && !canAdd.value) return
    pending.value = { id:current.value.id, edit }
  }
  const options = computed(() => {
    const screen = pending.value?.screen
    if (!screen) return destinations.value
    return sections.value.flatMap((section, i) => {
      const { id, targets } = section
      if (!e.rendered.has(id) || anchor(id) === screen.route || targets.some(t => t.route === screen.route)) return []
      const label = String(e.graph.nodes.get(id)?.block?.props.title || section.name)
      const group = ['header','footer'].includes(id) ? 'Shared navigation' : source.value + ' · Layer ' + i
      return [{ label, to:id, group }]
    })
  })
  function choose(value: string, label?: string) {
    const screen = pending.value?.screen
    if (!screen) return apply(value, label)
    if (!options.value.some(option => option.to === value)) return
    if (current.value.id !== value) pick(value)
    pending.value = { id:value }
    apply(screen.route, label || screen.name)
  }
  watch([current, follow, () => e.ready], ([section, route, ready]) => {
    if (!route || !ready || !e.rendered.has(section.id)) return
    const at = section.targets.findIndex(screen => screen.route === route)
    if (at >= 0) {
      index.value = at
      follow.value = ''
    }
  }, { flush:'post' })
  function apply(to: string, label?: string) {
    const action = pending.value || drag.value
    if (!action || !websiteDestination(to) || !e.graph.layers.some(l => l.id === action.id)) return
    const text = label?.trim() || labels.value.get(to) || to
    e.command(action.edit ? 'Change link' : 'Link ' + text, () => {
      if (action.edit) action.edit.change(to)
      else addConnection(e, action.id, text, to)
    })
    follow.value = publicAddress(to,e.address)?.route || ''
    pending.value = drag.value = undefined
    e.drawer = null
  }
  function beginDrag(event: DragEvent, edit?: Connection) {
    if (!event.dataTransfer) return
    event.dataTransfer.setData('text/plain', edit?.label || current.value.name)
    event.dataTransfer.effectAllowed = 'link'
    drag.value = { id:current.value.id, edit, x:event.clientX, y:event.clientY }
  }
  function anchor(id: string) {
    const hash = e.rendered.get(id)?.anchor
    const route = hash && e.address.split('#')[0] + '#' + hash
    return route && visibleDestination(route) ? route : undefined
  }
  watch(() => e.address, () => { follow.value = ''; pending.value = drag.value = undefined }, { flush:'sync' })
  return reactive({ showing, sections, current, target, total, count, visible, frames, linkPage, first, index, perView, options, choose,
    source, trail, pick, startPage, open, back, canAdd, bindings, connector, connect, pending, apply, drag, beginDrag, anchor })
}
export const flowKey: InjectionKey<ReturnType<typeof createPageFlow>> = Symbol('page flow')
export function usePageFlow() { return inject(flowKey)! }
