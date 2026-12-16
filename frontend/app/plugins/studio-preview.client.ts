import { applyContentOverrides } from '~/data/content'
import { useShapeSelection } from '~/utils/studioShapes'

const STORAGE_KEY = 'leads:studio-preview'

function elementPath(scope: Element, target: Element) {
  const parts: string[] = []
  let node: Element | null = target

  while (node && node !== scope) {
    const tag = node.tagName.toLowerCase()
    let index = 1
    let sibling = node.previousElementSibling
    while (sibling) {
      if (sibling.tagName === node.tagName) index += 1
      sibling = sibling.previousElementSibling
    }
    parts.unshift(`${tag}:nth-of-type(${index})`)
    node = node.parentElement
  }

  return parts.join(' > ')
}

/**
 * When the public site is embedded by Site Studio, accept the unsaved draft,
 * render the real frontend, and report clicked sections back to the editor.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const params = new URLSearchParams(window.location.search)
  if (params.get('studioPreview') !== '1') return
  const previewNonce = params.get('studioNonce') || ''

  const embedded = window.parent !== window
  if (!embedded) return

  const shapeSelection = useShapeSelection()
  const carousel = useState<{ blockId: string, index: number } | null>('studio:carousel', () => null)
  const slide = useState<number | null>('studio:slide', () => null)
  const style = document.createElement('style')
  style.textContent = `
    html.studio-inspect-on [data-studio-block],
    html.studio-inspect-on [data-studio-global] {
      cursor: pointer !important;
    }
    html.studio-inspect-on [data-studio-block]:hover,
    html.studio-inspect-on [data-studio-global]:hover {
      outline: 2px dashed rgba(121, 165, 46, 0.85) !important;
      outline-offset: -2px !important;
    }
    html.studio-inspect-on .studio-edit-active {
      outline: 2px dashed rgba(121, 165, 46, 0.55) !important;
      outline-offset: -2px !important;
    }
    html.studio-inspect-on .hero-slide[aria-hidden="false"] .copy :is(h1, p) {
      pointer-events: auto;
    }
    /* Keep shapes selectable above block artwork and below the sticky header. */
    html.studio-inspect-on .studio-shape-layer {
      z-index: 30;
    }
    /* Hover animations alter the box while the pointer crosses a grip. */
    html.studio-inspect-on .card:not([data-studio-placed]) {
      translate: none !important;
      transform: none !important;
    }
    html.studio-inspect-on .card img {
      scale: none !important;
      transition: none !important;
    }
    html.studio-inspect-on .studio-click-target:focus-visible {
      outline: 2px solid #087348;
    }
  `
  document.head.appendChild(style)

  // The draft may contain sections the server has never rendered. Wait for
  // the page to finish hydrating before applying them to the preview.
  onNuxtReady(() => {
    const startPreview = () => {
      let inspectMode = true
      document.documentElement.classList.toggle('studio-inspect-on', inspectMode)

      const clearActive = () => {
        shapeSelection.value = ''
        slide.value = null
        document.querySelectorAll('.studio-edit-active, .studio-click-target').forEach((element) => {
          element.classList.remove('studio-edit-active', 'studio-click-target')
        })
      }

      const dismissSelection = () => {
        clearActive()
        window.parent.postMessage({ type: 'leads:inspect-cleared', nonce: previewNonce }, window.location.origin)
      }

      const apply = (payload: Record<string, unknown>) => {
        try {
          applyContentOverrides(payload)
          window.parent.postMessage({ type: 'leads:preview-applied', nonce: previewNonce }, window.location.origin)
        }
        catch (error) {
          console.error('[studio-preview] Unable to apply draft', error)
        }
      }

      const stored = sessionStorage.getItem(STORAGE_KEY)
      if (stored) {
        try {
          apply(JSON.parse(stored))
        }
        catch {
          // The parent will send a fresh draft after the ready handshake.
        }
      }

      window.addEventListener('message', (event) => {
        if (event.origin !== window.location.origin || event.source !== window.parent) return
        const data = event.data as { type?: string, payload?: Record<string, unknown>, enabled?: boolean, shapeId?: string, blockId?: string, index?: number } | null
        if (!data) return

        if (data.type === 'leads:preview' && data.payload) {
          apply(data.payload)
        }

        if (data.type === 'leads:inspect-mode') {
          inspectMode = Boolean(data.enabled)
          document.documentElement.classList.toggle('studio-inspect-on', inspectMode)
          if (!inspectMode) clearActive()
        }

        if (data.type === 'leads:clear-active') {
          clearActive()
        }

        if (data.type === 'leads:shape-active' && inspectMode) {
          clearActive()
          shapeSelection.value = data.shapeId || ''
        }

        if (data.type === 'leads:carousel-slide' && data.blockId && typeof data.index === 'number') {
          carousel.value = { blockId: data.blockId, index: data.index }
        }
        if (data.type === 'leads:slide' && typeof data.index === 'number') {
          slide.value = data.index
        }
        if (data.type === 'leads:focus-block' && inspectMode && data.blockId) {
          clearActive()
          const block = document.querySelector(`[data-studio-block="${CSS.escape(data.blockId)}"]`)
          if (data.blockId === 'home-hero') slide.value = 0
          if (block?.getAttribute('data-studio-block-type') === 'carousel') {
            carousel.value = { blockId: data.blockId, index: 0 }
          }
          block?.classList.add('studio-edit-active', 'studio-click-target')
          block?.scrollIntoView({ block: 'center', behavior: 'instant' })
        }
      })

      document.addEventListener('click', (event) => {
        if (!inspectMode) return

        const rawTarget = event.target
        if (!(rawTarget instanceof Element)) return

        if (rawTarget.closest('[data-studio-shape]')) {
          event.preventDefault()
          event.stopImmediatePropagation()
          return
        }

        const blockElement = rawTarget.closest('[data-studio-block]')
        const globalElement = rawTarget.closest('[data-studio-global]')
        const selectedElement = blockElement || globalElement

        if (!selectedElement) {
          // Only the parent knows whether a toolkit is holding the selection.
          window.parent.postMessage({ type: 'leads:inspect-background', nonce: previewNonce }, window.location.origin)
          return
        }

        event.preventDefault()
        event.stopPropagation()
        event.stopImmediatePropagation()

        clearActive()
        selectedElement.classList.add('studio-edit-active')

        const semanticTarget = rawTarget.closest('h1, h2, h3, h4, h5, h6, p, a, button, li, img, picture, figure, label, blockquote, input, textarea, select')
        // The transparent hit area on a slide covers the whole banner.
        const clickTarget = rawTarget.closest('.bannerhit') ? selectedElement
          : semanticTarget && selectedElement.contains(semanticTarget) ? semanticTarget : rawTarget
        clickTarget.classList.add('studio-click-target')
        const pageElement = rawTarget.closest('[data-studio-page]')
        const isImage = clickTarget instanceof HTMLImageElement
        const card = clickTarget.closest('.card')
        const cardIndex = card ? Array.from(selectedElement.querySelectorAll('.card')).indexOf(card) : -1
        const text = isImage ? '' : clickTarget.textContent?.trim().slice(0, 140) || ''
        const computedStyle = getComputedStyle(clickTarget)
        const fontSize = Number.parseFloat(computedStyle.fontSize) || 16
        const lineHeight = Number.parseFloat(computedStyle.lineHeight)
        const textStyle = isImage
          ? undefined
          : {
              fontFamily: computedStyle.fontFamily,
              fontSize: Math.round(fontSize * 10) / 10,
              fontWeight: Number.parseInt(computedStyle.fontWeight, 10) || 400,
              lineHeight: Number.isFinite(lineHeight) ? Math.round((lineHeight / fontSize) * 100) / 100 : 1.5,
            }
        const scopeType = blockElement ? 'block' : 'global'
        const scopeName = blockElement?.getAttribute('data-studio-block')
          || globalElement?.getAttribute('data-studio-global')
          || ''
        const textKey = scopeName
          ? `${scopeType}::${scopeName}::${clickTarget !== selectedElement ? elementPath(selectedElement, clickTarget) : ''}`
          : ''

        window.parent.postMessage({
          type: 'leads:inspect',
          nonce: previewNonce,
          payload: {
            kind: blockElement ? 'block' : 'global',
            global: globalElement?.getAttribute('data-studio-global') || '',
            pageKey: blockElement?.getAttribute('data-studio-block-page')
              || pageElement?.getAttribute('data-studio-page')
              || '',
            blockId: blockElement?.getAttribute('data-studio-block') || '',
            blockType: blockElement?.getAttribute('data-studio-block-type') || '',
            text,
            isImage,
            cardIndex,
            isButton: clickTarget.matches('.btn, .header-cta'),
            field: clickTarget.getAttribute('data-studio-field') || '',
            canFrameText: !!text && clickTarget.matches('h1,h2,h3,h4,h5,h6,p,a,button,label,strong,b,small,span,blockquote')
              && !clickTarget.querySelector('img,video,picture,input,select,textarea'),
            tag: clickTarget.tagName.toLowerCase(),
            textKey,
            textStyle,
            slide: Number(selectedElement.querySelector('[data-carousel-index]')?.getAttribute('data-carousel-index')
              || selectedElement.querySelector('.hero-slide[aria-hidden="false"]')?.getAttribute('data-slide') || 0),
          },
        }, window.location.origin)
      }, true)

      document.addEventListener('keydown', (event) => {
        if (inspectMode && event.key === 'Escape') dismissSelection()
      })

      const reportPage = () => {
        const pageKey = document.querySelector<HTMLElement>('[data-studio-page]')?.dataset.studioPage
          || document.querySelector<HTMLElement>('[data-studio-block-page]')?.dataset.studioBlockPage
        if (pageKey) {
          window.parent.postMessage({ type: 'leads:preview-page', nonce: previewNonce, pageKey }, window.location.origin)
        }
      }
      // The out-in transition keeps the previous page in the DOM until it leaves.
      nuxtApp.hook('page:transition:finish', () => nextTick(reportPage))
      reportPage()
      window.parent.postMessage({ type: 'leads:preview-ready', nonce: previewNonce }, window.location.origin)
    }

    const previewWindow = window as Window & { __LEADS_CONTENT_READY__?: boolean }
    if (previewWindow.__LEADS_CONTENT_READY__) {
      startPreview()
    }
    else {
      window.addEventListener('leads:content-ready', startPreview, { once: true })
    }
  })
})
