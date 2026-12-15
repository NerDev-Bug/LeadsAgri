<script setup lang="ts">
const emit = defineEmits<{ close: [] }>()

const steps = [
  { target: '.studio-tour-route', icon: 'layout', title: 'Choose a page', text: 'Select a page from the list. The page opens in the editor.' },
  { target: '.studio-preview-device', icon: 'edit', title: 'Change a section', text: 'Select text or an image. Select Edit content to open the tools.' },
  { target: '.studio-preview-device', icon: 'adjust', title: 'Adjust the layout', text: 'Drag the green arrows to move an item. Drag an edge or a corner to change its size.' },
  { target: '.studio-preview-device', icon: 'margins', title: 'Change the margins', text: 'Select Margins. Drag an edge or a corner out for more space. Drag it in for less. Select Margins again to resize.' },
  { target: '.studio-preview-device', icon: 'sparkle', title: 'Add effects', text: 'Select an item. Select Adjust, then Advance options. Try a shape, change the opacity, or play an animation.' },
  { target: '.studio-tour-sections', icon: 'layers', title: 'Move a section', text: 'Select Section. Drag the green arrows to the new position. You can also change the order in Sections.' },
  { target: '.studio-tour-theme', icon: 'palette', title: 'Change the theme', text: 'Open Theme. Select colors and fonts for all pages.' },
  { target: '.studio-device-toggle', icon: 'mobile', title: 'Check the layout', text: 'Select a screen size. Check the text and images.' },
  { target: '.studio-inspect-toggle', icon: 'eye', title: 'Check the links', text: 'Select Preview. Test the links. Select Edit to make more changes.' },
  { target: '.studio-history-group', icon: 'undo', title: 'Correct a change', text: 'Select Undo to cancel the last change. Select Redo to apply it again.' },
  { target: '.studio-tour-publish', icon: 'upload', title: 'Publish the changes', text: 'Check the draft. Select Publish to show the changes on the website.' },
]
const step = ref(0)
const current = computed(() => steps[step.value]!)
const last = computed(() => step.value === steps.length - 1)

watchEffect((cleanup) => {
  if (!import.meta.client) return
  const target = document.querySelector(current.value.target)
  target?.classList.add('studio-guide-focus')
  cleanup(() => target?.classList.remove('studio-guide-focus'))
}, { flush: 'post' })

function next() {
  if (last.value) emit('close')
  else step.value++
}
</script>

<template>
  <aside
    class="studio-tour" aria-label="Site Studio guide"
    @keydown.left.prevent="step = Math.max(step - 1, 0)" @keydown.right.prevent="next"
  >
    <div class="guide-top">
      <AdminIcon :name="current.icon" :size="19" />
      <span>Step {{ step + 1 }} of {{ steps.length }}</span>
      <button type="button" @click="emit('close')">Skip guide</button>
    </div>
    <div aria-live="polite">
      <h2>{{ current.title }}</h2>
      <p>{{ current.text }}</p>
    </div>
    <div class="guide-actions">
      <span class="guide-steps" aria-hidden="true"><i v-for="(_, i) in steps" :key="i" :class="{ active: i <= step }" /></span>
      <button v-if="step" type="button" @click="step--">Back</button>
      <button type="button" class="guide-next" @click="next">{{ last ? 'Finish' : 'Next' }} <AdminIcon :name="last ? 'check' : 'chevronRight'" :size="14" /></button>
    </div>
  </aside>
</template>

<style scoped>
.studio-tour { position: fixed; z-index: 190; bottom: 28px; right: 28px; width: min(328px, calc(100% - 24px)); background: #fff; border-radius: 16px; border: 1px solid #bcd7c9; padding: 14px 18px 16px; box-shadow: 0 10px 50px #09281e38, 0 2px 8px #09281e14; }
.guide-top, .guide-actions { display: flex; gap: 8px; align-items: center; font-size: 12px; font-weight: 650; color: #146948; }
.guide-top span, .guide-steps { margin-right: auto; }
.studio-tour h2 { font-size: 18px; margin: 8px 0 4px; line-height: 1.35; font-weight: 700; color: #132c22; }
.studio-tour p { font-size: 13px; color: #41594e; line-height: 1.5; margin: 0 0 14px; }
.studio-tour button { font-size: 12px; font-weight: 600; padding: 6px; border-radius: 7px; color: #4b6156; }
.studio-tour button:hover { background: #eef6f1; }
.studio-tour .guide-next { background: #087347; color: white; display: flex; align-items: center; gap: 5px; padding: 9px 13px; }
.studio-tour .guide-next:hover { background: #075834; }
.guide-steps { display: flex; gap: 4px; }
.guide-steps i { width: 9px; height: 4px; border-radius: 4px; background: #dbe7df; }
.guide-steps i.active { background: #138252; }
@media(max-width: 800px) {
  .studio-tour { right: 12px; bottom: calc(74px + env(safe-area-inset-bottom)); max-height: calc(100dvh - 190px); overflow-y: auto; }
}
</style>
