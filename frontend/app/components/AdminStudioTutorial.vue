<script setup lang="ts">
const emit = defineEmits<{
  close: []
}>()

const step = ref(0)

const steps = [
  {
    title: 'Change the page while you see it',
    text: 'This is the real website. Each change shows here at once. You do not need a separate preview.',
    visual: 'welcome',
  },
  {
    title: 'Select text or an image',
    text: 'Click a title, a link, a text, or an image. A green box shows your selection. The edit tools open near it.',
    visual: 'select',
  },
  {
    title: 'Change the text',
    text: 'Use the edit tools to change the font, size, thickness, line spacing, or words. The change applies to the selected text only.',
    visual: 'text',
  },
  {
    title: 'Drop in a new image',
    text: 'Drag an image onto the image box. You can also upload an image or pick one from the image list.',
    visual: 'image',
  },
  {
    title: 'Move or hide a section',
    text: 'Click Page sections to move, hide, copy, or remove a section. Click a section on the page to change its text or image.',
    visual: 'sections',
  },
  {
    title: 'Publish the page',
    text: 'Click Publish to show the changes on the website. Click the grid button to return to all modules.',
    visual: 'publish',
  },
]

const current = computed(() => steps[step.value] || steps[0]!)
const isLast = computed(() => step.value === steps.length - 1)

function next() {
  if (isLast.value) {
    emit('close')
    return
  }
  step.value += 1
}

function back() {
  step.value = Math.max(0, step.value - 1)
}
</script>

<template>
  <div class="studio-tutorial" role="dialog" aria-modal="true" aria-labelledby="studio-tutorial-title">
    <div class="studio-tutorial-card">
      <div class="studio-tutorial-visual" :class="`is-${current.visual}`">
        <div class="tutorial-browser">
          <div class="tutorial-bar">
            <span class="tutorial-dots"><i /><i /><i /></span>
            <span class="tutorial-chip tutorial-chip-sections">
              <AdminIcon name="layers" :size="11" />
              Page sections
            </span>
            <span class="tutorial-chip tutorial-chip-select">
              <AdminIcon name="eye" :size="11" />
              Select on
            </span>
            <span class="tutorial-chip tutorial-chip-publish">Publish</span>
          </div>

          <div class="tutorial-page">
            <div class="tutorial-hero">
              <span class="tutorial-kicker-line" />
              <span class="tutorial-title-line" />
              <span class="tutorial-title-line short" />
              <span class="tutorial-text-line" />
              <span class="tutorial-text-line short" />
              <span class="tutorial-button" />
            </div>

            <div class="tutorial-cards">
              <span /><span /><span />
            </div>

            <span class="tutorial-selection" />

            <span class="tutorial-cursor">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 3l14 8-6 1.5L10 19 5 3z" fill="currentColor" stroke="#fff" stroke-width="1.4" />
              </svg>
            </span>
            <span class="tutorial-ripple" />

            <div class="tutorial-tools-card">
              <strong>Edit tools</strong>
              <span class="tutorial-tool-line" />
              <span class="tutorial-tool-line short" />
              <span class="tutorial-tool-drop">Drop image here</span>
            </div>

            <div class="tutorial-sections-card">
              <strong>Page sections</strong>
              <span class="tutorial-section-row" />
              <span class="tutorial-section-row" />
              <span class="tutorial-section-row short" />
            </div>
          </div>
        </div>
      </div>

      <div class="studio-tutorial-copy">
        <span class="studio-tutorial-step-count">Step {{ step + 1 }} of {{ steps.length }}</span>

        <Transition name="tutorial-copy" mode="out-in">
          <div :key="step" class="studio-tutorial-text">
            <h2 id="studio-tutorial-title">{{ current.title }}</h2>
            <p>{{ current.text }}</p>
          </div>
        </Transition>

        <div class="studio-tutorial-dots" aria-hidden="true">
          <span
            v-for="(item, index) in steps"
            :key="item.title"
            :class="{ 'is-active': index === step, 'is-done': index < step }"
          />
        </div>

        <div class="studio-tutorial-actions">
          <button v-if="step > 0" class="admin-btn admin-btn-ghost" type="button" @click="back">
            <AdminIcon name="chevronLeft" :size="14" />
            Back
          </button>
          <button class="admin-btn admin-btn-primary" type="button" @click="next">
            {{ isLast ? 'Start editing' : 'Next' }}
            <AdminIcon :name="isLast ? 'check' : 'chevronRight'" :size="14" />
          </button>
        </div>

        <p class="studio-tutorial-note">This guide opens each time you start the editor.</p>
      </div>
    </div>
  </div>
</template>
