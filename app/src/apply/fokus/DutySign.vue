<script setup lang="ts">
// @ts-nocheck
// DutySign.vue — знак «Доводим до результата» (UD-127, gderost D-1280). Его слово 10.10, 11:02, п. 12: «иконки „доводим до
// результата“ замени — там шаблонный щит, который есть у всех консалтеров и Гребенюка, у нас таких быть не может, мы
// технологическая компания». Щит (`ShieldCheck`) снят. Знак — прицел приборной панели с галочкой в центре: цель взята.
// Он из того же ряда, что «Инструменты роста» (приборы пилота) и разбор полётов, и рисуется линией, как значки lucide
// рядом с ним, поэтому принимает те же `size` и `stroke-width` и встаёт на место значка без правки разметки вокруг.
withDefaults(defineProps<{ size?: number | string; strokeWidth?: number | string }>(), { size: 24, strokeWidth: 1.75 })
</script>

<template>
  <svg
    class="duty-sign"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <!-- Кольцо прицела и четыре риски снаружи, как у прицела на стекле кабины. -->
    <circle cx="12" cy="12" r="7.25" />
    <path d="M12 1.75v3M12 19.25v3M1.75 12h3M19.25 12h3" />
    <!-- Галочка в центре: цель взята. -->
    <path d="M8.9 12.15l2.15 2.15 4.1-4.45" />
  </svg>
</template>
