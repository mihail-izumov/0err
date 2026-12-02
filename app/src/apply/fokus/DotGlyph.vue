<script setup lang="ts">
// @ts-nocheck
// DotGlyph.vue — число или класс точками для приборов `/join` (UD-119, gderost D-1272). Его слово 09.10, 18:05, п. 37:
// «везде замени x текстовый на большой X и цифра — внутри бейджа (меняет цвет в зависимости от ситуации и всё в стиле
// точек, как мы пишем [1][2][3] на главной gderost и проч. — есть отдельный стандарт или даже генератор для таких точек,
// используй его)». Цифры рисует генератор стандарта `numberShape` (`ultra/composables/dotGrid.js`, копия gderost), шаг
// и радиус точки — его же `DOT_STEP` и `DOT_R`. Латинских букв в стандарте нет: X, S, M, L и тире нарисованы здесь той же сеткой
// высотой в пять рядов, чтобы «×1» и «XL» стояли одним почерком с цифрой. Знак «×» читается как X.
// ⚠ Расхождение с образцом, названо вслух: генератор gderost знает цифры и с 16.10 кириллицу подписи показания (`LETTERS`, gderost D-1400), латиницы в нём нет; эти буквы — местная таблица, а не правка
// копии `dotGrid.js` (копия заменяется целиком из gderost, правка в ней пропала бы).
import { computed } from 'vue'
import { DOT_R, DOT_STEP, extent, numberShape, place } from '../ultra/composables/dotGrid.js'

// Буквы шире цифры там, где в три колонки они не читаются: S в три колонки совпадает с пятёркой, X и M теряют форму.
const LETTERS: Record<string, string[]> = {
  X: ['10001', '01010', '00100', '01010', '10001'],
  S: ['0111', '1000', '0110', '0001', '1110'],
  L: ['100', '100', '100', '100', '111'],
  M: ['10001', '11011', '10101', '10001', '10001'],
  '–': ['000', '000', '111', '000', '000'],
}
const ROWS = 5

const props = defineProps<{ value: string }>()

type Shape = { w: number; h: number; dots: [number, number][] }
function letterShape(ch: string): Shape | null {
  const rows = LETTERS[ch]
  if (!rows) return null
  const cells: [number, number][] = []
  rows.forEach((row, r) => row.split('').forEach((v, c) => { if (v === '1') cells.push([c, r]) }))
  const { w, h } = extent(rows[0].length, ROWS)
  return { w, h, dots: place(cells) as [number, number][] }
}

const shape = computed(() => {
  const text = props.value.replace(/×/g, 'X').replace(/[⁠\s]/g, '').toUpperCase()
  const runs = text.match(/\d+|\D/g) ?? []
  const dots: [number, number][] = []
  let x = 0
  let h = extent(1, ROWS).h
  runs.forEach((run, i) => {
    const s: Shape | null = /\d/.test(run) ? (numberShape(run) as Shape) : letterShape(run)
    if (!s) return
    s.dots.forEach(([dx, dy]) => dots.push([dx + x, dy]))
    h = Math.max(h, s.h)
    // Между знаками — одна пустая колонка сетки, как между цифрами в генераторе.
    x += s.w - 2 * DOT_R + (i < runs.length - 1 ? 2 * DOT_STEP : 2 * DOT_R)
  })
  return { w: Math.max(x, 1), h, dots }
})
</script>

<template>
  <svg class="dg" :viewBox="`0 0 ${shape.w} ${shape.h}`" :style="{ width: shape.w / shape.h + 'em' }" aria-hidden="true" focusable="false">
    <circle v-for="(d, i) in shape.dots" :key="i" :cx="d[0]" :cy="d[1]" :r="DOT_R" />
  </svg>
</template>

<style scoped>
.dg { display: block; height: 1em; fill: currentColor; flex: none; }
</style>
