<script setup lang="ts">
defineProps<{ label: string, active?: number }>()
const emit = defineEmits<{ select: [index: number] }>()
const positions = ['Top left', 'Top', 'Top right', 'Left', 'Center', 'Right', 'Bottom left', 'Bottom', 'Bottom right']
</script>

<template>
  <div class="points" role="group" :aria-label="label">
    <button v-for="(name, index) in positions" :key="name" :aria-label="name" :title="name"
      :aria-pressed="active === index" type="button" @click="emit('select', index)"><i /></button>
  </div>
</template>

<style scoped>
.points { display: grid; flex: none; grid-template-columns: repeat(3,32px); gap: 2px; }
.points button { display: grid; place-items: center; height: 32px; border: 1px solid var(--ag-line); border-radius: 7px; }
.points i { width: 6px; height: 6px; border-radius: 50%; background: var(--ag-green); }
.points button[aria-pressed=true], .points button:hover { background: var(--ag-soft); border-color: var(--ag-green); }
.points button[aria-pressed=true] i { width: 12px; height: 12px; }
</style>
