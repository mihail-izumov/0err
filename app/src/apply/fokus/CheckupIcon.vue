<script setup lang="ts">
// @ts-nocheck
// CheckupIcon.vue — значок чекапа (UD-132, п. 4). Его слово 10.10, 15:14: «в модалке комплектация одна иконка у чекапа
// и прогноза разрыва — надо разные, но самое главное — надо новые сделать для обеих в стиле Ранскеил и того, что уже
// есть». Чекап — аналитик смотрит на цифры бизнеса и проверяет их: рамка видоискателя из четырёх углов и галочка внутри.
// Язык тот же, что у знаков рядом (`KitSign.vue`, значки lucide): линия, скруглённые концы, толщина и цвет снаружи —
// `size`, `stroke-width`, `currentColor`, поэтому значок встаёт в `KIT_ICON` на место lucide без правок разметки.
withDefaults(defineProps<{ size?: number; strokeWidth?: number }>(), { size: 24, strokeWidth: 2 })
</script>

<template>
  <svg class="ci" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3 8V6a3 3 0 0 1 3-3h2M16 3h2a3 3 0 0 1 3 3v2M21 16v2a3 3 0 0 1-3 3h-2M8 21H6a3 3 0 0 1-3-3v-2" />
    <path d="M7.8 12.4l2.8 2.8 5.6-6" />
  </svg>
</template>

<style scoped>
.ci { flex: none; display: block; }
</style>
