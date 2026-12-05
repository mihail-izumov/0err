<script setup lang="ts">
/** Аккордеон, Р-79. Шапка 16px, стрелка 18px, зазор 12px. Текст внутри на одной линии с заголовком. Между пунктами 8px. */
defineProps<{ title: string }>()
</script>

<template>
  <details class="acc">
    <summary>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
      <span>{{ title }}</span>
    </summary>
    <div class="acc-body">
      <slot />
    </div>
  </details>
</template>

<style scoped>
.acc {
  margin: 8px 0 0;
  background: var(--dark-card);
  border-radius: 16px;
  color: var(--dark-quiet);
}
.acc:first-child { margin-top: 0; }
.acc summary {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 52px;
  padding: 16px;
  list-style: none;
  cursor: pointer;
  font-size: 17px;
  font-weight: 500;
  line-height: 1.35;
}
.acc summary::-webkit-details-marker { display: none; }
.acc summary:focus { outline: none; }
.acc:has(summary:focus-visible) {
  outline: 2px solid var(--dark-ink);
  outline-offset: 3px;
}
.acc svg {
  width: 18px;
  height: 18px;
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 0.2s ease;
}
.acc[open] svg { transform: rotate(90deg); }
.acc-body {
  padding: 0 16px 16px calc(16px + 18px + 12px);
  font-size: 16px;
  line-height: 1.45;
}
</style>
