export function isAdminRoute(path: string) {
  return /^\/admin(?:\/|$)/.test(path)
}

// Only animate jumps within a module. Route changes restore their position immediately.
export function scrollToAdminSection(target: Element | null | undefined) {
  target?.scrollIntoView({
    block: 'start',
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}
