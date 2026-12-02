<!-- ⚠ КОПИЯ из gderost (`app/src/components/ultra/StatusPill.vue`) от 24.09.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03). -->
<script setup>
// @ts-nocheck
// Плашка-статус в HTML (U-101) — та же, что в центре прибора на первом
// экране: моно, заглавные, тонкая обводка и слабая заливка тоном. Знаки
// → < × рисуются геометрией, а не шрифтом, — правило из U-100: у моно-шрифта
// свои метрики для стрелки и «меньше», и знак-текст три круга подряд
// уезжал с середины строки. Здесь знак — inline-SVG высотой в прописную.
//
// Образец — MODE: DRY на панели Ferrari Luce (`materials/ультра-приборка-2026-09-09/`).
import { computed } from 'vue'

const props = defineProps({
  text: { type: String, required: true },
  // Цвет тона: текст, обводка и заливка считаются от него.
  tone: { type: String, default: 'var(--text)' },
  // Кегль в rem.
  size: { type: Number, default: 0.6875 },
})

const SIGN = /([→<×])/
const parts = computed(() => props.text.split(SIGN).filter(Boolean).map((s) => ({
  s: SIGN.test(s) ? s : s.trim(),
  sign: SIGN.test(s),
})).filter((p) => p.s.length))

// Контур знака в квадрате 10×10 с центром (5, 5); ширина у знаков разная.
const SIGN_BOX = { '→': 11.5, '<': 7, '×': 8.5 }
function signPath(s) {
  const w = SIGN_BOX[s]
  const x0 = 0, x1 = w, cy = 5
  if (s === '→') return `M ${x0} ${cy} H ${x1} M ${x1 - 4.2} ${cy - 3.8} L ${x1} ${cy} L ${x1 - 4.2} ${cy + 3.8}`
  if (s === '<') return `M ${x1} ${cy - 4} L ${x0} ${cy} L ${x1} ${cy + 4}`
  return `M ${x0} 0 L ${x1} 10 M ${x1} 0 L ${x0} 10`
}
</script>

<template>
  <span
    class="sp inline-flex items-center rounded-[5px] px-2 py-[0.2em] leading-none"
    :style="{
      color: tone,
      fontSize: `${size}rem`,
      background: `color-mix(in srgb, ${tone} 10%, transparent)`,
      boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${tone} 45%, transparent)`,
    }"
  >
    <template v-for="(p, n) in parts" :key="n">
      <svg
        v-if="p.sign"
        class="sp-sign mx-[0.35em] shrink-0"
        :viewBox="`0 0 ${SIGN_BOX[p.s]} 10`"
        :style="{ width: `${SIGN_BOX[p.s] * 0.072}em`, height: '0.72em' }"
        aria-hidden="true"
      ><path :d="signPath(p.s)" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
      <span v-else>{{ p.s }}</span>
    </template>
  </span>
</template>

<style scoped>
.sp {
  font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace;
  text-transform: uppercase;
  font-weight: 600;
}
</style>
