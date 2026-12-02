<!-- ⚠ КОПИЯ из gderost (`app/src/components/ultra/RiskDash.vue`) от 29.09.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03). -->
<script setup>
// @ts-nocheck
// Два прибора блока «Контроль рисков» под одним переключателем (U-101,
// его правка 09.09: «в контроле рисков аж 2 дашборда, предлагаю сделать
// переключатель сверху над ними и автоматически переключать, главный
// дашборд — пульс прогнозов»).
//
// Довод: два прибора одного роста в одной шторке спорят за внимание.
// Главный — пульс: он отвечает на заголовок блока «Месяц не кончается
// сюрпризом» напрямую. Точность ±5 % по неделям — вторая вкладка, вместе
// с крупным числом, которое стояло над схемой отдельно.
//
// Вкладки — плашки-статусы, как на приборе первого экрана. Перелистывание
// само, пока человек не тронул переключатель: тот же приём, что у формы
// недели (`UltraFigure`, режим «руками / по цифрам»).
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { tight } from '../../i18n/typography.js'
import PulseStrip from './PulseStrip.vue'
import UltraFigure from './UltraFigure.vue'

const props = defineProps({
  pulse: { type: Object, required: true },
  number: { type: Object, default: null },
  figure: { type: String, default: 'accuracy' },
  figureCaption: { type: String, default: '' },
  onRaised: { type: Boolean, default: false },
  // Сколько стоит вкладка, пока не переключится сама, мс. По умолчанию — как
  // было в Треке; карусель ultra.runscale.ru задаёт своё, медленнее (U-116).
  step: { type: Number, default: 6000 },
})

const TABS = [
  { id: 'pulse', name: 'Пульс прогнозов' },
  { id: 'accuracy', name: 'Точность ±5 %' },
]
const tab = ref('pulse')
const touched = ref(false)
let timer = null
const HOLD = props.step

function pick(id) {
  tab.value = id
  touched.value = true
  if (timer) { clearInterval(timer); timer = null }
}
onMounted(() => {
  const reduce = typeof window !== 'undefined'
    && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) return
  timer = setInterval(() => {
    if (touched.value) return
    tab.value = tab.value === 'pulse' ? 'accuracy' : 'pulse'
  }, HOLD)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <div class="mt-6" data-anchor="ultra-risk-dash">
    <div class="flex gap-2" role="tablist">
      <button
        v-for="t in TABS"
        :key="t.id"
        type="button"
        role="tab"
        class="rd-tab rounded-[7px] px-3 py-2 text-[0.6875rem] leading-none transition-colors duration-300"
        :style="tab === t.id
          ? { color: 'var(--action-text)', background: 'color-mix(in srgb, var(--action-text) 12%, transparent)', boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--action-text) 50%, transparent)' }
          : { color: 'var(--text-muted)', background: 'transparent', boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--text-muted) 35%, transparent)' }"
        :aria-selected="tab === t.id ? 'true' : 'false'"
        @click="pick(t.id)"
      >{{ t.name }}</button>
    </div>

    <Transition name="rd-swap" mode="out-in">
      <div v-if="tab === 'pulse'" key="pulse" class="mt-3">
        <PulseStrip :pulse="pulse" />
      </div>
      <div v-else key="accuracy" class="mt-3">
        <div v-if="number" class="rounded-[22px] p-4" :style="{ background: 'var(--surface)' }">
          <p class="text-[2.25rem] font-bold leading-none tracking-tight" :style="{ color: 'var(--action-text)' }">
            {{ number.value }}
          </p>
          <p class="mt-1.5 text-[0.9375rem] leading-snug text-[var(--text-secondary)]">
            {{ tight(number.label) }}
          </p>
          <UltraFigure :kind="figure" :on-raised="true" class="!mt-4" />
          <p
            v-if="figureCaption"
            class="mt-2.5 text-[0.75rem] leading-snug text-[var(--text-muted)]"
          >{{ tight(figureCaption) }}</p>
        </div>
        <UltraFigure v-else :kind="figure" :on-raised="onRaised" />
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.rd-tab {
  font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace;
  text-transform: uppercase;
  font-weight: 600;
}
.rd-swap-enter-active, .rd-swap-leave-active { transition: opacity 220ms ease; }
.rd-swap-enter-from, .rd-swap-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .rd-swap-enter-active, .rd-swap-leave-active { transition: none; }
}
</style>
