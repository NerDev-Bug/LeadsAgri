import { applyContentOverrides } from '~/data/content'

const STORAGE_KEY = 'leads:studio-preview'

function elementPath(scope: Element, target: Element) {
  const parts: string[] = []
  let node: Element | null = target

  while (node && node !== scope && parts.length < 14) {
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
    html.studio-inspect-on .studio-click-target {
      outline: 3px solid #79a52e !important;
      outline-offset: 4px !important;
      border-radius: 4px;
      box-shadow:
        0 0 0 7px rgba(121, 165, 46, 0.14),
        0 0 28px rgba(121, 165, 46, 0.32);
      animation: studio-target-glow 0.45s ease both;
    }
    @keyframes studio-target-glow {
      0% {
        outline-offset: 10px;
        box-shadow: 0 0 0 14px rgba(121, 165, 46, 0.04), 0 0 20px rgba(121, 165, 46, 0.18);
      }
      100% {
        outline-offset: 4px;
        box-shadow: 0 0 0 7px rgba(121, 165, 46, 0.14), 0 0 28px rgba(121, 165, 46, 0.32);
      }
    }
    @keyframes studio-click-ripple {
      0% { transform: translate(-50%, -50%) scale(0.35); opacity: 1; }
      100% { transform: translate(-50%, -50%) scale(2.6); opacity: 0; }
    }
    .studio-click-ripple {
      position: fixed;
      z-index: 2147483647;
      width: 54px;
      height: 54px;
      border: 3px solid #79a52e;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(121, 165, 46, 0.3), transparent 70%);
      pointer-events: none;
      animation: studio-click-ripple 0.9s ease-out both;
    }
  `
  document.head.appendChild(style)

  nuxtApp.hook('app:mounted', () => {
    const startPreview = () => {
      let inspectMode = true
      document.documentElement.classList.toggle('studio-inspect-on', inspectMode)

      const clearActive = () => {
        document.querySelectorAll('.studio-edit-active, .studio-click-target').forEach((element) => {
          element.classList.remove('studio-edit-active', 'studio-click-target')
        })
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
        if (event.origin !== window.location.origin) return
        const data = event.data as { type?: string, payload?: Record<string, unknown>, enabled?: boolean } | null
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
      })

      document.addEventListener('click', (event) => {
        if (!inspectMode) return

        const rawTarget = event.target
        if (!(rawTarget instanceof Element)) return

        const blockElement = rawTarget.closest('[data-studio-block]')
        const globalElement = rawTarget.closest('[data-studio-global]')
        const selectedElement = blockElement || globalElement

        if (!selectedElement) {
          clearActive()
          window.parent.postMessage({ type: 'leads:inspect-cleared', nonce: previewNonce }, window.location.origin)
          return
        }

        event.preventDefault()
        event.stopPropagation()
        event.stopImmediatePropagation()

        clearActive()
        selectedElement.classList.add('studio-edit-active')

        const semanticTarget = rawTarget.closest('h1, h2, h3, h4, h5, h6, p, a, button, li, img, picture, figure, label, blockquote')
        const clickTarget = semanticTarget && selectedElement.contains(semanticTarget) ? semanticTarget : rawTarget
        clickTarget.classList.add('studio-click-target')

        const rect = selectedElement.getBoundingClientRect()
        const pageElement = rawTarget.closest('[data-studio-page]')
        const clickX = event.clientX || rect.left + rect.width / 2
        const clickY = event.clientY || rect.top + rect.height / 2
        const ripple = document.createElement('span')
        ripple.className = 'studio-click-ripple'
        ripple.style.left = `${clickX}px`
        ripple.style.top = `${clickY}px`
        document.body.appendChild(ripple)
        setTimeout(() => ripple.remove(), 950)
        const isImage = rawTarget instanceof HTMLImageElement
        const text = isImage ? '' : rawTarget.textContent?.trim().slice(0, 140) || ''
        const computedStyle = getComputedStyle(rawTarget)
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
          ? `${scopeType}::${scopeName}::${selectedElement && rawTarget !== selectedElement ? elementPath(selectedElement, rawTarget) : ''}`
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
            hasText: Boolean(text),
            isImage,
            tag: rawTarget.tagName.toLowerCase(),
            textKey,
            textStyle,
            rect: {
              x: rect.left,
              y: rect.top,
              width: rect.width,
              height: rect.height,
            },
          },
        }, window.location.origin)
      }, true)

      window.addEventListener('scroll', () => {
        if (inspectMode) {
          window.parent.postMessage({ type: 'leads:inspect-scroll', nonce: previewNonce }, window.location.origin)
        }
      }, { passive: true })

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
