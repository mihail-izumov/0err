<script setup lang="ts">
// Круг из полос знака. Высота полосы 4, как у печати в поле 96 на 48px.
// Четырнадцать рядов, как на образце. Шаг 7,5 вместо 8: иначе верх и низ
// вылезают из круга. По центру щель в одну полосу. Углы скруглены наполовину высоты.

const H = 4
const N = 14
const STEP = 7.5
const SLIT = 4
const SIZE = 112
const CX = SIZE / 2
const CY = SIZE / 2
const R = 54
const span = (N - 1) * STEP + H
const y0 = (SIZE - span) / 2

const bars = Array.from({ length: N }, (_, index) => {
  const y = y0 + index * STEP
  const dy = Math.max(Math.abs(y - CY), Math.abs(y + H - CY))
  const half = Math.sqrt(R * R - dy * dy) - 0.4
  const side = half - SLIT / 2
  return {
    y,
    left: CX - half,
    right: CX + SLIT / 2,
    w: side,
  }
}).filter((bar) => bar.w > H)
</script>

<template>
  <svg viewBox="0 0 112 112" aria-hidden="true">
    <g fill="currentColor">
      <template v-for="bar in bars" :key="bar.y">
        <rect :x="bar.left" :y="bar.y" :width="bar.w" :height="H" :rx="H / 2" />
        <rect :x="bar.right" :y="bar.y" :width="bar.w" :height="H" :rx="H / 2" />
      </template>
    </g>
  </svg>
</template>
