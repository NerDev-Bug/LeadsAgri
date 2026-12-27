import { studioElementPath } from '~/utils/studioStyles'
import { siteFocus } from '~/utils/siteFocus'

interface Leaf { key: string, name: string, icon: string }
interface Link { href: string, label: string, original?: string, element?: Element | null }
interface Section { host: HTMLElement, anchor: string, links: Link[], children: Leaf[] }

function elementsIn(scope: HTMLElement, id: string) {
  const children: Leaf[] = []
  for (const el of scope.querySelectorAll('h1,h2,h3,h4,h5,h6,p,img,button,a,label,small,input,textarea,select')) {
    if (!el.getClientRects().length || el.closest('[hidden],[aria-hidden=true],[data-studio-shape],.bannerhit')) continue
    const name = el.getAttribute('alt') || el.getAttribute('placeholder') || el.textContent?.trim() || el.getAttribute('aria-label')
    if (!name || (el.matches('a') && el.querySelector('h2,h3,h4,p'))) continue
    const key = (scope.dataset.studioBlock ? 'block' : 'global') + '::' + id + '::' + studioElementPath(scope, el)
    children.push({ key, name: name.slice(0,120), icon: el.matches('img') ? 'image' : el.matches('a,button') ? 'link' : 'text' })
  }
  return children
}

function linksIn(el: HTMLElement) {
  const links: Link[] = []
  for (const a of el.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    const href = a.getAttribute('href')?.trim()
    if (!href || href === '#') continue
    const label = a.getAttribute('aria-label') || a.querySelector('h2,h3,h4')?.textContent ||
      a.textContent || a.querySelector('img')?.alt || href
    links.push({ href, element:a, original:a.dataset.studioRoute, label: label.trim().replace(/\s+/g, ' ').slice(0,100) })
  }
  // The search form and suggestion buttons navigate programmatically.
  if (el.dataset.studioBlock === 'home-search') {
    const path = siteFocus.enabled ? '/products' : '/search'
    links.push({ href: path, label: 'Search', element: el.querySelector('form') })
    for (const button of el.querySelectorAll('.popular button')) {
      const label = button.textContent?.trim()
      if (label) links.push({ href: path + '?q=' + encodeURIComponent(label), label, element:button })
    }
  }
  return links
}

// Layers and Page flow need the same rendered sections. Batch DOM changes
// from one frame into a single update and release the old document on switch.
export function useRenderedSections(frame: Ref<HTMLIFrameElement | null>, ready: Ref<boolean>, preview: Ref<boolean>) {
  const rendered = shallowRef(new Map<string, Section>())
  watch([frame, ready, preview], ([active, synced, presenting], _, cleanup) => {
    const doc = active?.contentDocument
    if (!doc?.body || !synced || presenting) {
      rendered.value = new Map()
      return
    }
    let ticket = 0
    const read = () => {
      ticket = 0
      const next = new Map<string, Section>()
      for (const el of doc.querySelectorAll<HTMLElement>('[data-studio-block],[data-studio-global]')) {
        const id = el.dataset.studioBlock || el.dataset.studioGlobal
        if (id) next.set(id, { host:el, anchor:el.id, links:linksIn(el), children:elementsIn(el,id) })
      }
      rendered.value = next
    }
    const observer = new MutationObserver(() => { if (!ticket) ticket = requestAnimationFrame(read) })
    observer.observe(doc.body, {
      childList:true, subtree:true, characterData:true, attributes:true,
      attributeFilter:['href','id','aria-label','aria-hidden','alt','hidden','placeholder','data-studio-route'],
    })
    read()
    cleanup(() => { observer.disconnect(); cancelAnimationFrame(ticket) })
  }, { flush:'post' })
  return rendered
}
