<script setup lang="ts">
const emit = defineEmits<{
  close: []
}>()

interface TourStep {
  target: string
  title: string
  text: string
}

const steps: TourStep[] = [
  {
    target: '.studio-tour-route',
    title: 'Pick the page to change',
    text: 'Choose a page here. The real page opens in the frame below, and every change appears at once.',
  },
  {
    target: '.studio-preview-stage',
    title: 'Click what you want to change',
    text: 'Click a title, a word, a link, or a picture. A green ring shows your pick. The edit tools then show its words, text style, and image. They change only that part.',
  },
  {
    target: '.studio-inspect-toggle',
    title: 'Select opens the edit tools',
    text: 'When Select is on, each click opens the tools for that text or image. Turn it off when you only want to look around.',
  },
  {
    target: '.studio-tour-sections',
    title: 'See every part of the page',
    text: 'Page sections lists all parts. Use it to add, move, hide, copy, or remove a part of the page.',
  },
  {
    target: '.studio-device-toggle',
    title: 'Check every screen size',
    text: 'Switch between desktop, tablet, and phone to see how the page looks on each screen.',
  },
  {
    target: '.studio-history-group',
    title: 'Undo a change',
    text: 'Undo steps back. Redo steps forward again. Nothing goes live until you publish.',
  },
  {
    target: '.studio-tour-publish',
    title: 'Publish the page',
    text: 'Publish sends your changes to the live website. Check the page first, then click Publish.',
  },
  {
    target: '.studio-tour-modules',
    title: 'Go back to all modules',
    text: 'All modules takes you back to the full list. Open Colors and text there for site-wide colors and fonts. Published changes stay. Click Guide to see this tour again.',
  },
]

const step = ref(0)
const cardRef = ref<HTMLElement | null>(null)
const nextButton = ref<HTMLElement | null>(null)
const spotlight = ref<{ left: number, top: number, width: number, height: number } | null>(null)
const cardPosition = ref({ left: 16, top: 16 })
const arrowX = ref(0)
const placement = ref<'above' | 'below' | 'corner'>('below')

const current = computed(() => steps[step.value] || steps[0]!)
const isLast = computed(() => step.value === steps.length - 1)
const showArrow = computed(() => placement.value !== 'corner' && Boolean(spotlight.value))

const spotlightStyle = computed(() => {
  if (!spotlight.value) return {}
  return {
    left: `${spotlight.value.left}px`,
    top: `${spotlight.value.top}px`,
    width: `${spotlight.value.width}px`,
    height: `${spotlight.value.height}px`,
  }
})

const cardStyle = computed(() => ({
  left: `${cardPosition.value.left}px`,
  top: `${cardPosition.value.top}px`,
}))

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function placeCardAtCorner() {
  const height = cardRef.value?.offsetHeight || 190
  const margin = 18
  placement.value = 'corner'
  cardPosition.value = {
    left: margin,
    top: Math.max(margin, window.innerHeight - height - margin),
  }
  arrowX.value = 0
}

function measure() {
  if (!import.meta.client) return

  const target = document.querySelector(current.value.target) as HTMLElement | null
  if (!target) {
    spotlight.value = null
    placeCardAtCorner()
    return
  }

  const rect = target.getBoundingClientRect()
  const pad = 7
  const spot = {
    left: Math.max(4, rect.left - pad),
    top: Math.max(4, rect.top - pad),
    width: Math.min(window.innerWidth - 8, rect.width + pad * 2),
    height: Math.min(window.innerHeight - 8, rect.height + pad * 2),
  }
  spotlight.value = spot

  nextTick(() => {
    const cardWidth = cardRef.value?.offsetWidth || 330
    const cardHeight = cardRef.value?.offsetHeight || 190
    const margin = 18
    const gap = 16
    const centerX = rect.left + rect.width / 2

    if (rect.height > window.innerHeight * 0.52 || rect.width > window.innerWidth * 0.8) {
      placement.value = 'corner'
      cardPosition.value = {
        left: margin,
        top: Math.max(margin, window.innerHeight - cardHeight - margin),
      }
      arrowX.value = 0
      return
    }

    const spaceBelow = window.innerHeight - (rect.bottom + pad) - margin
    const spaceAbove = rect.top - pad - margin
    let top = 0

    if (spaceBelow >= cardHeight + gap) {
      placement.value = 'below'
      top = rect.bottom + pad + gap
    }
    else if (spaceAbove >= cardHeight + gap) {
      placement.value = 'above'
      top = rect.top - pad - gap - cardHeight
    }
    else {
      placement.value = 'corner'
      cardPosition.value = {
        left: margin,
        top: Math.max(margin, window.innerHeight - cardHeight - margin),
      }
      arrowX.value = 0
      return
    }

    const left = clamp(centerX - cardWidth / 2, margin, window.innerWidth - cardWidth - margin)
    cardPosition.value = { left, top }
    arrowX.value = clamp(centerX - left, 26, cardWidth - 26)
  })
}

function goTo(index: number) {
  step.value = clamp(index, 0, steps.length - 1)
  nextTick(() => {
    measure()
    nextButton.value?.focus({ preventScroll: true })
  })
}

function next() {
  if (isLast.value) {
    emit('close')
    return
  }
  goTo(step.value + 1)
}

function back() {
  goTo(step.value - 1)
}

function close() {
  emit('close')
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    close()
    return
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    next()
    return
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    back()
    return
  }
  if (event.key !== 'Tab') return

  const focusables = [...(cardRef.value?.querySelectorAll<HTMLElement>('button:not(:disabled)') || [])]
  if (!focusables.length) return

  const first = focusables[0]!
  const last = focusables[focusables.length - 1]!
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  }
  else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

let measureTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  window.addEventListener('keydown', onKeydown, true)
  window.addEventListener('resize', measure)
  measureTimer = setInterval(measure, 400)
  nextTick(() => {
    measure()
    nextButton.value?.focus({ preventScroll: true })
  })
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown, true)
  window.removeEventListener('resize', measure)
  if (measureTimer) clearInterval(measureTimer)
})
</script>

<template>
  <div
    class="studio-tour"
    :class="{ 'has-target': spotlight }"
    role="dialog"
    aria-modal="true"
    aria-labelledby="studio-tour-title"
  >
    <div v-if="spotlight" class="studio-tour-spotlight" :style="spotlightStyle" aria-hidden="true">
      <span :key="step" class="studio-tour-ring" />
    </div>

    <div
      ref="cardRef"
      class="studio-tour-card"
      :class="[`is-${placement}`, { 'is-changing': !spotlight }]"
      :style="cardStyle"
    >
      <span v-if="showArrow" class="studio-tour-arrow" :style="{ left: `${arrowX}px` }" />

      <div class="studio-tour-head">
        <span class="studio-tour-step">Step {{ step + 1 }} of {{ steps.length }}</span>
        <button class="studio-tour-skip" type="button" @click="close">Skip guide</button>
      </div>

      <div :key="step" class="studio-tour-copy" aria-live="polite">
        <h2 id="studio-tour-title">{{ current.title }}</h2>
        <p>{{ current.text }}</p>
      </div>

      <div class="studio-tour-progress" aria-hidden="true">
        <span
          v-for="(item, index) in steps"
          :key="item.target"
          :class="{ 'is-active': index === step, 'is-done': index < step }"
        />
      </div>

      <div class="studio-tour-actions">
        <button v-if="step > 0" class="admin-btn admin-btn-ghost admin-btn-sm" type="button" @click="back">
          <AdminIcon name="chevronLeft" :size="13" />
          Back
        </button>
        <button ref="nextButton" class="admin-btn admin-btn-primary admin-btn-sm" type="button" @click="next">
          {{ isLast ? 'Start editing' : 'Next' }}
          <AdminIcon :name="isLast ? 'check' : 'chevronRight'" :size="13" />
        </button>
      </div>
    </div>
  </div>
</template>
