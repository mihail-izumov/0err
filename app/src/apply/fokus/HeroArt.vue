<script setup lang="ts">
// @ts-nocheck
// HeroArt.vue — рисунки трёх строк первого экрана `/join` (UD-128, gderost D-1281). Его слово 10.10, 12:29, п. 16: «поправь
// 3 иконки на первом экране шага 1 — они должны быть не просто иконки, как ниже, но и не точками, как свойства планов
// и прочее, что-то своё третье, в стиле трёх самолётов и прочего, со своим ДНК Ранскеил».
//
// Третий язык рядом с линейными значками (части комплектации) и плашками точками (свойства моделей): маленькая сцена
// полёта тем же почерком, что фигуры петель (`LoopFigure.vue`) и строй самолётов (`PlansFormation.vue`) — след
// градиентом от прозрачного к цвету действия, дымка шире следа, силуэт истребителя Фокуса (`radar/planes.ts`, одна форма
// на все места). Сцены: «Петля роста на моём бизнесе» — вираж и выход вверх; «Всё в Ранскеил Треке» — экран телефона
// с пунктирной траекторией Трека и стрелкой; «Лёгкий старт» — полоса и взлёт. Цвета — только токены.
import { computed, useId } from 'vue'
import { PLANE, PLANE_ICON_BOX } from '../radar/planes'

const props = defineProps<{ kind: 'loop' | 'app' | 'start' }>()
const gid = 'ha' + useId().replace(/[^a-zA-Z0-9_-]/g, '')

type Scene = { trail: string; from: [number, number]; to: [number, number]; plane?: { x: number; y: number; r: number; s: number }; dashed?: boolean }
const SCENE: Record<'loop' | 'app' | 'start', Scene> = {
  loop: {
    trail: 'M3 46 C13 46 20 43 24 36 C28 28 27 15 19 15 C11 15 12 30 23 35 C32 39 41 36 46 31',
    from: [3, 46], to: [46, 31],
    plane: { x: 49.5, y: 27.5, r: 45, s: 0.19 },
  },
  app: {
    trail: 'M20.5 45 C25 45 26.5 39 27.5 33 C28.8 26 32 21.5 36 19.5',
    from: [20.5, 45], to: [36, 19.5], dashed: true,
  },
  start: {
    trail: 'M5 46 C18 45.5 29 39.5 39.5 25',
    from: [5, 46], to: [39.5, 25],
    plane: { x: 42.5, y: 20.5, r: 35, s: 0.2 },
  },
}
const sc = computed(() => SCENE[props.kind])
const planeT = computed(() => {
  const p = sc.value.plane
  return p ? `translate(${p.x} ${p.y}) rotate(${p.r}) scale(${p.s})` : ''
})
</script>

<template>
  <svg class="ha" viewBox="0 0 56 56" aria-hidden="true">
    <defs>
      <linearGradient :id="gid" gradientUnits="userSpaceOnUse" :x1="sc.from[0]" :y1="sc.from[1]" :x2="sc.to[0]" :y2="sc.to[1]">
        <stop offset="0" class="ha-s0" />
        <stop offset="0.45" class="ha-s1" />
        <stop offset="1" class="ha-s2" />
      </linearGradient>
    </defs>
    <!-- Экран телефона — у Трека. -->
    <template v-if="kind === 'app'">
      <rect class="ha-frame" x="14" y="4" width="28" height="48" rx="7" />
      <path class="ha-frame" d="M24.5 9h7" />
    </template>
    <!-- Полоса — у старта. -->
    <path v-if="kind === 'start'" class="ha-strip" d="M4 51h30" />
    <path v-if="!sc.dashed" class="ha-haze" :d="sc.trail" :stroke="`url(#${gid})`" />
    <path class="ha-core" :class="{ dashed: sc.dashed }" :d="sc.trail" :stroke="`url(#${gid})`" />
    <!-- Стрелка Трека — как у фигуры Трека на карточке. -->
    <path v-if="kind === 'app'" class="ha-arrow" d="M33.3 16.9l6.4-0.9-2.6 5.9z" />
    <g v-if="sc.plane" class="ha-plane" :transform="planeT">
      <svg :viewBox="PLANE_ICON_BOX.m" x="-50" y="-50" width="100" height="100" overflow="visible">
        <path :d="PLANE.m" />
      </svg>
    </g>
  </svg>
</template>

<style scoped>
.ha { display: block; width: 100%; height: 100%; overflow: visible; }
.ha-s0 { stop-color: var(--action); stop-opacity: 0; }
.ha-s1 { stop-color: var(--action); stop-opacity: 0.55; }
.ha-s2 { stop-color: var(--action); stop-opacity: 1; }
.ha-haze { fill: none; stroke-width: 6; stroke-opacity: 0.16; stroke-linecap: round; stroke-linejoin: round; }
.ha-core { fill: none; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.ha-core.dashed { stroke-dasharray: 3 3; }
.ha-frame { fill: none; stroke: var(--text); stroke-width: 1.75; stroke-linecap: round; }
.ha-strip { fill: none; stroke: var(--text-muted); stroke-width: 1.75; stroke-linecap: round; stroke-dasharray: 5 4; }
.ha-arrow, .ha-plane path { fill: var(--action); }
</style>
