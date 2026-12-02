<!-- Показ слайда «Мой рынок уже внутри.» (до 07.10 — «Ваш рынок…») — рынки Трека и три драйвера каждого (UL-12, UD-51;
     с 07.10 — UL-13, UD-59). Данные настоящие: снимок `trackData.ts` из gderost (44 рынка,
     1307 драйверов, статус «посчитано» по снимку 06.10). Рынки идут по кругу раз в `step` мс.

     ⚠ 07.10 (его слово 09:26): «в слайдерах "рынки" и "драйверы" у тебя одинаковые рынки
     и драйверы — объедини всё и оставь только на слайде "рынки"… на слайде рынки дублируется
     "44 рынка, 1307 драйверов" — оставь в заголовке, убери над карточками». Поэтому:
       · у каждого из трёх драйверов в карточке — что считать, рычаг и сила сигнала: всё,
         что прежде раскрывал слайд «Метрика, сигнал, рычаг.» (снят), стоит здесь;
       · строки «44 рынка · 1307 драйверов» над карточкой нет — числа в шапке слайда.
     Подсказка «как выглядит» прежнего слайда сюда не легла: на телефоне карточка с ней
     переросла бы высоту слайда, а в Треке она стоит у самого драйвера.
     Слова рычагов — слова Трека (`i18n/onboarding.js` gderost). -->
<script setup lang="ts">
// @ts-nocheck
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { TRACK_GROUPS, TRACK_MARKETS } from '../trackData'

const props = defineProps<{ step: number }>()

const LEVER = { people: 'Сколько людей приходит', check: 'Сколько оставляет каждый', repeat: 'Как часто возвращаются' } as const

const i = ref(0)
const market = computed(() => TRACK_MARKETS[i.value % TRACK_MARKETS.length])
const group = computed(() => TRACK_GROUPS.find((g) => g.id === market.value.group)?.name ?? '')
const dots = [1, 2, 3, 4, 5]

let timer: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(() => { i.value = (i.value + 1) % TRACK_MARKETS.length }, props.step)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <div class="mt" data-anchor="track-markets">
    <Transition name="mt-swap" mode="out-in">
      <article :key="market.id" class="mt-card gr-solid gr-rim">
        <p class="mt-group font-label uppercase"><span class="gr-caps">{{ group }}</span></p>
        <h4 class="mt-name">{{ market.name }}</h4>
        <ol class="mt-top">
          <li v-for="d in market.top" :key="d.title" class="mt-drv">
            <span class="mt-drv__title">{{ d.title }}</span>
            <span class="mt-drv__metric">{{ d.metric }}</span>
            <span class="mt-drv__foot">
              <span class="mt-chip">{{ LEVER[d.lever] }}</span>
              <span class="mt-drv__sig" :aria-label="`Сигнал ${d.signal} из 5`">
                <i v-for="n in dots" :key="n" :class="{ 'is-on': n <= d.signal }" />
              </span>
            </span>
          </li>
        </ol>
      </article>
    </Transition>
  </div>
</template>

<style scoped>
.mt { margin-top: 24px; }
.mt-card { border-radius: 20px; padding: 14px 16px 6px; background: var(--surface); }
.mt-group { margin: 0; font-size: 0.625rem; color: var(--action-text); }
.mt-name { margin: 6px 0 0; font-size: 1.125rem; font-weight: 700; line-height: 1.2; letter-spacing: -0.01em; color: var(--text); }
.mt-top { list-style: none; margin: 12px 0 0; padding: 0; display: flex; flex-direction: column; }
.mt-drv {
  display: flex; flex-direction: column; gap: 4px;
  padding: 10px 0; border-top: 1px solid var(--line);
}
.mt-drv__title { font-size: 0.875rem; font-weight: 600; line-height: 1.3; color: var(--text); }
.mt-drv__metric { font-size: 0.8125rem; line-height: 1.3; color: var(--text-secondary); }
.mt-drv__foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 2px; }
.mt-chip {
  display: inline-block; border: 1px solid var(--line); border-radius: 999px; padding: 2px 9px;
  font-size: 0.6875rem; line-height: 1.3; color: var(--text-secondary);
}
.mt-drv__sig { flex: none; display: inline-flex; gap: 3px; }
.mt-drv__sig i { width: 6px; height: 6px; border-radius: 50%; background: var(--line); }
.mt-drv__sig i.is-on { background: var(--action-text); }
.mt-swap-enter-active, .mt-swap-leave-active { transition: opacity 0.5s ease, transform 0.5s ease; }
.mt-swap-enter-from { opacity: 0; transform: translateY(6px); }
.mt-swap-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
