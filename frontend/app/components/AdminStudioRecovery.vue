<script setup lang="ts">
defineProps<{ savedAt: number, changed: boolean }>()
const emit = defineEmits<{ restore: [], discard: [] }>()
const dialog = useTemplateRef('dialog')
const confirming = ref(false)
onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog ref="dialog" class="studio-recovery" aria-labelledby="recovery-title" aria-describedby="recovery-description"
    @cancel.prevent="confirming = false">
    <div class="recovery-meta">
      <AdminIcon name="save" :size="17" /> Saved draft
      <time :datetime="new Date(savedAt).toISOString()">{{ new Date(savedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) }}</time>
    </div>
    <h2 id="recovery-title">{{ confirming ? 'Discard this draft?' : 'Restore unpublished changes?' }}</h2>
    <div id="recovery-description" aria-live="polite">
      <p v-if="confirming">This clears your saved draft from this tab and the database. The published site stays the same.</p>
      <template v-else>
        <p>Resume editing your draft or discard it to open the published site. Only Publish makes changes visible to visitors.</p>
        <p v-if="changed" class="recovery-warning">The published site has changed since this draft was saved. Publishing this draft could replace newer edits. Review it carefully.</p>
      </template>
    </div>
    <div class="recovery-actions">
      <button v-if="confirming" type="button" class="admin-btn admin-btn-ghost" @click="confirming = false">Cancel</button>
      <button type="button" class="admin-btn" :class="confirming ? 'admin-btn-danger' : 'admin-btn-ghost'"
        @click="confirming ? emit('discard') : confirming = true">{{ confirming ? 'Yes, discard' : 'Discard draft' }}</button>
      <button v-if="!confirming" type="button" class="admin-btn admin-btn-primary" autofocus @click="emit('restore')">
        Restore draft
      </button>
    </div>
  </dialog>
</template>

<style scoped>
.studio-recovery { margin: auto; width: min(450px, calc(100% - 28px)); padding: clamp(18px, 4vw, 26px); color: #152e24; background: white; border: 0; border-radius: 18px; box-shadow: 0 16px 56px #09281e38; }
.studio-recovery::backdrop { background: #08271a85; }
.recovery-meta, .recovery-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.recovery-meta { font-size: 12px; font-weight: 650; color: #086043; }
.recovery-meta time { margin-left: auto; font-weight: 500; color: #53695e; }
.studio-recovery h2 { font-size: 21px; font-weight: 700; line-height: 1.3; margin: 18px 0 8px; }
.studio-recovery p { font-size: 14px; line-height: 1.55; color: #42584e; margin: 0; }
.studio-recovery .recovery-warning { margin-top: 12px; padding: 12px; color: #784510; background: #fff6dc; border-radius: 9px; }
.recovery-actions { margin-top: 22px; justify-content: flex-end; }
.recovery-actions button { font-size: 13px; min-height: 40px; }
@media (max-width: 400px) {
  .recovery-actions { flex-direction: column-reverse; align-items: stretch; }
}
</style>
