<!-- ⚠ КОПИЯ из gderost (`app/src/components/ultra/PulseStrip.vue`) от 24.09.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03). -->
<script setup>
// @ts-nocheck
// Полоса дней «пульс прогнозов» (U-72, переехала U-75, пересобрана U-101).
//
// Форма с дашборда «Контроль рисков», та же, что на страницах статуса Claude
// и GitHub: его слово 08.09 — «это стандартная страница статуса у клода
// и прочих ит компаний, уже стало стандартом рынка, многие это узнают как
// родное».
//
// ⚠ ПЕРЕЕХАЛА ИЗ ПОКАЗА КОНТУРОВ В БЛОК «КОНТРОЛЬ РИСКОВ» (U-75, его правка
// 09.09: «дашборд Система работает штатно вообще не понятно к чему привязан;
// он такой крутой а теряется»). В блоке рисков она отвечает ровно
// на его вопрос — риск копится днями, а срывается однажды.
//
// ⚠ ЧИСЛА ВЫМЫШЛЕННЫЕ — его слово: «пульс прогнозов делай вымышленный, но
// идея крутая — положи в бэклог про наши данные». Настоящие числа — U-67.
//
// ⚠ РЯД ДНЕЙ ЖИВЁТ В ДАННЫХ, ЧИСЛА СЧИТАЮТСЯ ИЗ НЕГО (U-101). Прежде ряд стоял
// здесь списком, а «88» и «44,4 %» — руками в данных, и полоса с зелёным
// на четыре пятых говорила «44 % без красного». Счёт — `pulseMath.js`,
// он же под тестом. Полоса при показе набирается слева направо, день за днём,
// как заливка сегмента на приборе: движение говорит «это ряд по дням»
// раньше подписи.
import { computed } from 'vue'
import { pulseDays, pulseStats, GREEN, AMBER } from '../../composables/pulseMath.js'

const props = defineProps({
  pulse: { type: Object, required: true },
})

const days = computed(() => pulseDays(props.pulse.days || {}))
const stats = computed(() => pulseStats(days.value))
const COLOR = { [GREEN]: 'var(--positive)', [AMBER]: 'var(--warning)' }
const cells = computed(() => days.value.map((d, n) => ({
  n,
  c: COLOR[d] || 'var(--negative)',
  o: d === GREEN ? 0.75 : 1,
})))
</script>

<template>
  <section
    class="rounded-[22px] p-4"
    :style="{ background: 'var(--surface)' }"
    data-anchor="ultra-pulse"
  >
    <div class="flex items-start justify-between gap-3">
      <div>
        <p class="text-[0.9375rem] font-bold leading-tight" :style="{ color: 'var(--positive)' }">
          {{ pulse.verdict }}
        </p>
        <p class="mt-0.5 text-[0.75rem] text-[var(--text-muted)]">{{ pulse.sub }}</p>
      </div>
      <div class="shrink-0 text-right">
        <p class="text-[2rem] font-extrabold leading-none" :style="{ color: 'var(--positive)' }">
          {{ stats.value }}
        </p>
        <p
          class="font-label mt-0.5 whitespace-nowrap text-[0.625rem] uppercase text-[var(--text-muted)]"
          :style="{ '--caps-track': '0.08em' }"
        ><span class="gr-caps">{{ pulse.label }}</span></p>
      </div>
    </div>
    <div class="ps-bar mt-3.5">
      <i
        v-for="d in cells"
        :key="`d-${d.n}`"
        class="ps-day"
        :style="{ background: d.c, opacity: d.o, '--i': d.n }"
      />
    </div>
    <p class="mt-2 text-center text-[0.75rem] text-[var(--text-muted)]">
      <b class="font-semibold text-[var(--text)]">{{ stats.share }}</b> {{ pulse.shareNote }}
    </p>
    <div class="mt-1 flex justify-between text-[0.625rem] text-[var(--text-muted)]">
      <span>{{ pulse.from }}</span><span>{{ pulse.to }}</span>
    </div>
  </section>
</template>

<style scoped>
.ps-bar { display: flex; gap: 1px; height: 32px; }
.ps-bar i { flex: 1; min-width: 0; border-radius: 1px; display: block; }
/* День появляется в свой черёд: девяносто дней за 1,3 с, слева направо. */
.ps-day { transform-origin: center bottom; animation: ps-in 0.28s ease-out both; animation-delay: calc(var(--i, 0) * 14ms); }
@keyframes ps-in { from { transform: scaleY(0); } to { transform: scaleY(1); } }
@media (prefers-reduced-motion: reduce) { .ps-day { animation: none; } }
</style>
