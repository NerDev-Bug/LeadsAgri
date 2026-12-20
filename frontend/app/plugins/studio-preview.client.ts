import { applyContentOverrides } from '~/data/content'
import { useStudioPreview } from '~/utils/previewQuery'
import { studioElementPath, studioSelector } from '~/utils/studioStyles'
import { useShapeSelection } from '~/utils/studioShapes'

/**
 * When the public site is embedded by Site Studio, accept the unsaved draft,
 * render the real frontend, and report clicked sections back to the editor.
 */
export default defineNuxtPlugin(() => {
  const preview = useStudioPreview()
  if (!preview || window.parent === window) return
  const previewNonce = preview.nonce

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

      window.addEventListener('message', (event) => {
        if (event.origin !== window.location.origin || event.source !== window.parent) return
        const data = event.data as { type?: string, payload?: Record<string, unknown>, enabled?: boolean, shapeId?: string, blockId?: string, index?: number, key?: string } | null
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
        if (data.type === 'leads:focus-element' && inspectMode && data.key) {
          const selector = studioSelector(data.key)
          const target = selector && document.querySelector(selector)
          if (target) {
            target.scrollIntoView({ block: 'center', behavior: 'instant' })
            inspectElement(target, true)
          }
        }
        if (data.type === 'leads:focus-block' && inspectMode && data.blockId) {
          clearActive()
          const id = CSS.escape(data.blockId)
          const block = document.querySelector(`[data-studio-block="${id}"],[data-studio-global="${id}"]`)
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

        if (!rawTarget.closest('[data-studio-block], [data-studio-global]')) {
          window.parent.postMessage({ type: 'leads:inspect-background', nonce: previewNonce }, window.location.origin)
          return
        }
        event.preventDefault()
        event.stopImmediatePropagation()
        inspectElement(rawTarget, event.detail === 2)
      }, true)

      function inspectElement(rawTarget: Element, edit: boolean) {
        const blockElement = rawTarget.closest('[data-studio-block]')
        const globalElement = rawTarget.closest('[data-studio-global]')
        const selectedElement = blockElement || globalElement
        if (!selectedElement) return
        clearActive()
        selectedElement.classList.add('studio-edit-active')

        const semanticTarget = rawTarget.closest('h1, h2, h3, h4, h5, h6, p, a, button, li, img, picture, figure, label, blockquote, input, textarea, select')
        // The transparent hit area on a slide covers the whole banner.
        const clickTarget = rawTarget.closest('.bannerhit') ? selectedElement
          : semanticTarget && selectedElement.contains(semanticTarget) ? semanticTarget : rawTarget
        clickTarget.classList.add('studio-click-target')
        const pageElement = rawTarget.closest('[data-studio-page]')
        const isImage = clickTarget instanceof HTMLImageElement
        const cardSelector = '.card, [data-studio-item]'
        const card = clickTarget.closest(cardSelector)
        const cardIndex = card ? Array.from(selectedElement.querySelectorAll(cardSelector)).indexOf(card) : -1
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
          ? `${scopeType}::${scopeName}::${clickTarget !== selectedElement ? studioElementPath(selectedElement, clickTarget) : ''}`
          : ''

        window.parent.postMessage({
          type: 'leads:inspect', edit,
          nonce: previewNonce,
          payload: {
            kind: blockElement ? 'block' : 'global',
            global: globalElement?.getAttribute('data-studio-global') || '',
            pageKey: blockElement?.getAttribute('data-studio-block-page')
              || pageElement?.getAttribute('data-studio-page')
              || '',
            blockId: blockElement?.getAttribute('data-studio-block') || '',
            blockType: blockElement?.getAttribute('data-studio-block-type') || '',
            href: rawTarget.closest('a[href]')?.getAttribute('href') || '',
            originalRoute: rawTarget.closest('a[href]')?.getAttribute('data-studio-route') || '',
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
      }

      document.addEventListener('keydown', (event) => {
        const key = event.key.toLowerCase()
        if (inspectMode && (event.ctrlKey || event.metaKey) && (key === 'z' || key === 'y')
          && !(event.target as Element)?.closest('input, textarea, select, [contenteditable]')) {
          event.preventDefault()
          const type = key === 'y' || event.shiftKey ? 'leads:redo' : 'leads:undo'
          window.parent.postMessage({ type, nonce: previewNonce }, window.location.origin)
        }
        if ((event.ctrlKey || event.metaKey) && key === 'k') {
          event.preventDefault()
          window.parent.postMessage({ type: 'leads:quick-find', nonce: previewNonce }, window.location.origin)
        }
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
          event.preventDefault()
          window.parent.postMessage({ type: 'leads:save-draft', nonce: previewNonce }, window.location.origin)
        }
        if (inspectMode && event.key === 'Escape') dismissSelection()
      })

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
