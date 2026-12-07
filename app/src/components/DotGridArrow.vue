<script setup lang="ts">
// @ts-nocheck
import { computed } from 'vue'
import { DOT_R, extent, place } from '../apply/ultra/composables/dotGrid.js'

const props = defineProps<{
  dir: 'right' | 'down'
}>()

function shape(cells: [number, number][], cols: number, rows: number) {
  return { ...extent(cols, rows), dots: place(cells) }
}

// Те же пять точек, что `arrow-down` в gderost `DotMark.vue`; вправо — поворот сетки.
const SHAPES = {
  down: shape(
    [
      [0, 0],
      [4, 0],
      [1, 1],
      [3, 1],
      [2, 2],
    ],
    5,
    3,
  ),
  right: shape(
    [
      [0, 0],
      [0, 4],
      [1, 1],
      [1, 3],
      [2, 2],
    ],
    3,
    5,
  ),
}

const mark = computed(() => SHAPES[props.dir])
</script>

<template>
  <svg
    :viewBox="`0 0 ${mark.w} ${mark.h}`"
    :width="mark.w"
    :height="mark.h"
    class="dot-arrow"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
  >
    <circle v-for="(d, i) in mark.dots" :key="i" :cx="d[0]" :cy="d[1]" :r="DOT_R" />
  </svg>
</template>

<style scoped>
.dot-arrow {
  display: block;
  flex: none;
}
</style>