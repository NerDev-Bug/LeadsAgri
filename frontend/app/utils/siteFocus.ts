import focus from '../../../site-focus.json' with { type: 'json' }

export const siteFocus = focus

export function visibleDestination(to: string) {
  return !focus.enabled || focus.menu.some(item => item.to === to)
    || /^\/(products|news)\/[\w-]+$/.test(to)
}

export function websiteDestination(to?: string) {
  if (!to || (visibleDestination(to) && /^\/(?![\/\\])/.test(to) && !/[\r\n\t]/.test(to))) return to
  try {
    const url = new URL(to)
    if (url.protocol === 'https:' && (!focus.enabled || !/(^|\.)digisaka\.app$/.test(url.hostname))) return url.href
  }
  catch { /* The link may be incomplete while typing. */ }
  return ''
}
