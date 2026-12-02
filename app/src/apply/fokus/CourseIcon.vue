<script setup lang="ts">
// @ts-nocheck
// CourseIcon.vue — знак курса: самолёт продукта в круге, по бокам два сегмента у концов крыльев (UD-132, п. 4 и п. 5).
//
// Его слово 10.10, 15:14, п. 5: «на одном видео нашёл иконку, где вокруг самолёта круг и сбоку сегменты, при повороте
// самолёта по боковым сегментам классно ориентироваться, куда летит самолёт сейчас — хочу где-то применить, чтобы это
// стало фирменной иконкой, используя все наши три самолёта — придумай, где лучше, чтобы усилить то, к чему эта иконка
// относится, и, может, даже добавить анимацию, если надо». Образец — кадр видео,
// `materials/образцы-join-15-14-2026-10-10/5-видео-самолёт-в-круге.png`.
//
// Где стоит: у прогноза месяца — «куда летит месяц». Прогноз и есть курс: куда придёт месяц при нынешнем темпе и сколько
// не хватает до плана. Поэтому знак заменил спидометр у карточек «Прогноз и разрыв» и «Где мы по плану» (п. 4: у чекапа
// и прогноза был один значок) и у прогноза в Треке. Самолёт — продукта, в котором человек смотрит прогноз: дрон у Трека,
// истребитель у Фокуса, пассажирский у Ультры (`radar/planes.ts`, одна форма на все места).
//
// Как устроен: тихий круг; самолёт и два сегмента на концах крыльев поворачиваются вместе — по сегментам видно курс,
// как на образце. Курс по умолчанию 45° — вправо-вверх, как строй «Трёх планов» и петли (`LoopPlanes.vue`).
// `animate` — самолёт плавно меняет курс в пределах ±25°, сегменты идут за ним; при «уменьшить движение» стоит.
// Толщина и цвет приходят снаружи, как у значков lucide (`size`, `stroke-width`, `currentColor`).
import { computed } from 'vue'
import { PLANE, PLANE_ICON_BOX, PRODUCT_PLANE, type ProductKey } from '../radar/planes'

const props = withDefaults(defineProps<{ size?: number; strokeWidth?: number; plane?: ProductKey; heading?: number; animate?: boolean }>(), {
  size: 24, strokeWidth: 2, plane: 'focus', heading: 45, animate: false,
})

const R = 9.6
// Дуга круга от a1 до a2 градусов (0° — вверх, по часовой).
const arc = (a1: number, a2: number) => {
  const p = (a: number) => {
    const r = (a * Math.PI) / 180
    return `${(12 + R * Math.sin(r)).toFixed(2)} ${(12 - R * Math.cos(r)).toFixed(2)}`
  }
  return `M${p(a1)}A${R} ${R} 0 0 1 ${p(a2)}`
}
// Сегменты — у концов крыльев: слева и справа от носа, по 44°.
const SEGS = [arc(68, 112), arc(248, 292)]
const key = computed(() => PRODUCT_PLANE[props.plane])
// Силуэт вписан в круг: рамка значка самолёта (`PLANE_ICON_BOX`) ужимается до 13 единиц и встаёт в центр.
const planeT = computed(() => {
  const [x, y, w, h] = PLANE_ICON_BOX[key.value].split(' ').map(Number)
  const s = 13 / Math.max(w, h)
  return `translate(12 12) scale(${s.toFixed(4)}) translate(${-(x + w / 2)} ${-(y + h / 2)})`
})
</script>

<template>
  <svg class="co" :class="{ anim: animate }" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" :stroke-width="strokeWidth" stroke-linecap="round" aria-hidden="true">
    <circle cx="12" cy="12" :r="R" stroke-opacity="0.35" />
    <g class="co-turn" :style="{ '--h': heading + 'deg' }">
      <path v-for="(d, i) in SEGS" :key="i" :d="d" :stroke-width="strokeWidth * 1.7" />
      <path :d="PLANE[key]" :transform="planeT" fill="currentColor" stroke="none" />
    </g>
  </svg>
</template>

<style scoped>
.co { flex: none; display: block; }
.co-turn { transform-box: view-box; transform-origin: 12px 12px; transform: rotate(var(--h)); }
.co.anim .co-turn { animation: co-course 9s ease-in-out infinite; }
/* Самолёт меняет курс: влево, вправо, обратно — сегменты у концов крыльев показывают, куда он сейчас летит. */
@keyframes co-course {
  0%, 100% { transform: rotate(var(--h)); }
  30% { transform: rotate(calc(var(--h) - 25deg)); }
  65% { transform: rotate(calc(var(--h) + 20deg)); }
}
@media (prefers-reduced-motion: reduce) {
  .co.anim .co-turn { animation: none; }
}
</style>
