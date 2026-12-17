import focus from '../../../site-focus.json'

export const siteFocus = focus

export function visibleDestination(to: string) {
  return !focus.enabled || focus.menu.some(item => item.to === to)
    || /^\/(products|news)\/[\w-]+$/.test(to)
}

export function farmerDestination(to?: string) {
  if (!focus.enabled || !to || (visibleDestination(to) && to.startsWith('/'))) return to
  try {
    const url = new URL(to)
    if (url.protocol === 'https:' && !/(^|\.)digisaka\.app$/.test(url.hostname)) return url.href
  }
  catch { /* The link may be incomplete while typing. */ }
  return ''
}
