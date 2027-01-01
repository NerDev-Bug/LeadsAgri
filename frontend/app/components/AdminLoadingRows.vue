<template>
  <div class="loading-rows" aria-hidden="true">
    <div v-for="row in 3" :key="row" class="loading-row"><span /></div>
  </div>
</template>

<style scoped>
.loading-rows { padding-inline: var(--panel-pad, 0); }
.loading-row { display: grid; grid-template-columns: 36px 1fr; align-items: center; gap: 7px 14px; padding-block: 15px; }
.loading-row + .loading-row { border-top: 1px solid var(--ag-line-soft); }
.loading-row::before, .loading-row::after, .loading-row span { content: ""; background: #e8efeb; border-radius: 6px; height: 10px; }
.loading-row::before { grid-row: span 2; height: 36px; border-radius: 10px; }
.loading-row span { width: min(42%, 180px); background: #dce8e1; }
.loading-row::after { width: min(74%, 320px); }
.loading-row:nth-child(2)::after { width: min(58%, 250px); }
@media (prefers-reduced-motion: no-preference) {
  .loading-rows { animation: loading-pulse 850ms ease-in-out 200ms infinite alternate; }
  @keyframes loading-pulse { to { opacity: .5; } }
}
</style>
