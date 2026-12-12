<script setup lang="ts">
import { systemProducts } from '../content/system'
import SystemFigure from './SystemFigure.vue'

defineProps<{ line?: boolean }>()
const emit = defineEmits<{ pick: [] }>()

function label(title: string) {
  return `Открыть сайт «${title}» в новом окне`
}
</script>

<template>
  <div class="sys" :class="{ line }">
    <a
      v-for="product in systemProducts"
      :key="product.id"
      class="card"
      :class="{ invert: product.invert }"
      :href="product.href"
      target="_blank"
      rel="noopener noreferrer"
      :aria-label="label(product.title)"
      @click="emit('pick')"
    >
        <span class="art">
          <SystemFigure v-if="product.art" :kind="product.art" />
        </span>
        <span class="name">{{ product.title }}</span>
        <span class="lead">{{ product.lead }}</span>
        <span v-if="product.note" class="note">{{ product.note }}</span>
        <span class="tags">
          <span v-for="tag in product.tags" :key="tag" class="tag">{{ tag }}</span>
        </span>
        <span class="go" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
    </a>
  </div>
</template>

<style scoped>
.sys {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  box-sizing: border-box;
  width: 100%;
  padding: 20px 40px 36px;
}
.sys.line {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 12px;
  overflow: visible;
  padding: 8px 16px 32px;
}
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  min-height: 100%;
  padding: 16px 16px 18px;
  border-radius: 16px;
  background: var(--light-field);
  color: var(--light-ink);
  text-decoration: none;
}
.sys.line .card {
  flex: none;
  width: 100%;
}
.card:hover,
.card:focus-visible {
  background: var(--light-plate);
}
.card:focus-visible {
  outline: 2px solid var(--light-ink);
  outline-offset: 2px;
}
.card.invert {
  background: var(--light-ink);
  color: var(--light-on-ink);
}
.card.invert:hover,
.card.invert:focus-visible {
  background: var(--light-ink-hover);
}
.card.invert:focus-visible {
  outline-color: var(--light-on-ink);
}
.card.invert .tag,
.card.invert .go {
  background: var(--light-on-ink);
  color: var(--light-ink);
}
.art {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 96px;
  margin-bottom: 12px;
  color: inherit;
}
.name {
  padding-right: 36px;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.15;
}
.lead {
  margin-top: 6px;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.3;
}
.note {
  margin-top: 6px;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
  white-space: pre-line;
  color: var(--light-muted);
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  width: 100%;
  margin-top: auto;
  padding-top: 16px;
}
.tag {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 0 10px;
  border: 0;
  border-radius: 999px;
  background: var(--light-ink);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  color: var(--light-on-ink);
}
.go {
  position: absolute;
  top: 12px;
  right: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 999px;
  background: var(--light-ink);
  color: var(--light-on-ink);
}
.go svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
