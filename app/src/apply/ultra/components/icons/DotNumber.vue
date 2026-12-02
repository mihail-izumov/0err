<!-- ⚠ КОПИЯ из gderost (`app/src/components/icons/DotNumber.vue`) от 07.10.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-13). -->
<script setup>
// @ts-nocheck
import { computed } from 'vue'
import { DOT_R, numberShape } from '../../composables/dotGrid.js'

// Показание прибора цифрами той же сетки, что скобки вокруг него.
//
// Раньше число набиралось моноширинным шрифтом и стояло между точечными
// скобками чужим предметом: шрифтовая цифра рядом с точечной скобкой читается
// как надпись, вставленная в знак. Теперь показание и скобки — одна фигура.
//
// Набор полный от 0 до 9 и живёт в `dotGrid.js`: счётчик бизнесов растёт сам,
// и вторая цифра обязана приехать тем же начертанием, что первая. Именно
// поэтому цифра не рисуется под конкретное число.
//
// Озвучка идёт текстом в `aria-label`: читалка обязана произнести «четыре»,
// а не промолчать на картинке.

const props = defineProps({
  value: { type: [String, Number], required: true },
  label: { type: String, default: '' },
})

const mark = computed(() => numberShape(props.value))
</script>

<template>
  <svg
    :viewBox="`0 0 ${mark.w} ${mark.h}`"
    :width="mark.w"
    :height="mark.h"
    class="block shrink-0"
    fill="currentColor"
    role="img"
    :aria-label="label || String(value)"
  >
    <circle v-for="(d, i) in mark.dots" :key="i" :cx="d[0]" :cy="d[1]" :r="DOT_R" />
  </svg>
</template>
