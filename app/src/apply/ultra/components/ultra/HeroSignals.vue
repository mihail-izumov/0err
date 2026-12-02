<!-- ⚠ КОПИЯ из gderost (`app/src/components/ultra/HeroSignals.vue`) от 25.09.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03). -->
<script setup>
// @ts-nocheck
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { tight } from '../../i18n/typography.js'

// Сигналы владельцу на первом экране «Ультры» — картинка героя (U-21…U-28).
//
// Слово Михаила: вариант А «при условии, что там и правда мобильные сигналы
// и сразу понятно, что такое сигнал — точно и вовремя. Если такого
// не будет, то всему конец». Три пакета правок по скриншотам —
// `tasks/GR-35-ультра-раздел/ПРАВКИ-Михаила-06.09-ночь.md`.
//
// ОДНО ПОЛЕ, СТОПКА, БЕЗ КОНЦА. Верхнее уведомление читается целиком,
// из-под него выглядывают края двух следующих — как стопка на экране
// блокировки. Раз в несколько секунд сверху приходит новое, прежнее
// уходит под него, самое старое гаснет; когда уведомления кончаются,
// круг начинается заново — «пусть не кончаются» (третий пакет).
// Ритм медленный нарочно: первая сборка раскрывала карточки друг под
// другом сразу, и это «выглядело как спам».
//
// УСТРОЙСТВО — ПОЛОЖЕНИЯ, А НЕ КАДРЫ. Уведомлений теперь шесть, и их число
// правится вместе с текстами, поэтому цикл ведёт скрипт, а не кадры CSS:
// кадры пришлось бы переписывать под каждое число. Скрипт держит номер
// верхней карточки `head` и раз в `STEP` мс сдвигает его; положение каждой
// карточки — расстояние от `head` назад по кругу: 0 — верх, 1 — второе,
// 2 — третье, дальше — спрятана. Переходы между положениями рисует CSS.
//
// ⚠ Приход сверху. Спрятанная карточка обязана ЖДАТЬ НАД стопкой, иначе
// она въезжала бы снизу, из третьего положения. Поэтому у спрятанной
// прозрачность гаснет сразу, а сдвиг вверх происходит с задержкой, когда
// её уже не видно (`transition: opacity .4s, transform 0s .4s`).
//
// ⚠ Высоту полю даёт невидимый двойник самого длинного текста
// (`.hs-sizer`): карточки лежат абсолютно, высоту «auto» так не получить,
// а гадать числом нельзя — тексты правятся. Карточки прижаты к НИЗУ поля
// и уменьшаются от нижнего края: тексты разной длины, при выравнивании
// по верху короткая под длинной пряталась бы целиком.
//
// Движение только через CSS-переходы; при `prefers-reduced-motion`
// цикл не запускается и стопка стоит: первое наверху, два края под ним.
//
// ⛔ Числа выдуманы и проверены на несовпадение с живыми сводками (U-28):
// сеть вымышленная — Парк 1, Парк 2, Новый парк. Знака марки в уведомлении
// нет (D-207): отправителя называет слово. Объём — `.gr-solid` и `.gr-rim`
// (DESIGN-STANDARD §11а).

const props = defineProps({
  signals: { type: Object, required: true },
  // Сколько верхнее уведомление живёт наверху, мс. По умолчанию — такт
  // раздела «Ультра»; карусель ultra.runscale.ru, где сигнал читают
  // с нуля, задаёт свой, медленнее (U-115).
  step: { type: Number, default: 6000 },
})

const STEP = props.step

const items = computed(() => props.signals.items)
const longest = computed(() => items.value.reduce((a, b) => (b.body.length > a.body.length ? b : a)))

// Начало — третья карточка наверху, две первые под ней: стопка с первого
// кадра читается по датам, старое внизу, новое сверху.
const head = ref(Math.min(2, props.signals.items.length - 1))
let timer = null

function place(i) {
  const n = items.value.length
  const back = (head.value - i + n) % n
  if (back === 0) return 'hs-card--top'
  if (back === 1) return 'hs-card--second'
  if (back === 2) return 'hs-card--third'
  return 'hs-card--hidden'
}

onMounted(() => {
  const still = typeof window !== 'undefined'
    && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (still || items.value.length < 2) return
  timer = window.setInterval(() => {
    head.value = (head.value + 1) % items.value.length
  }, STEP)
})
onBeforeUnmount(() => { if (timer) window.clearInterval(timer) })
</script>

<template>
  <div class="hs mx-auto mt-8 max-w-[22rem]" data-anchor="ultra-hero-signals">
    <div class="hs-field">
      <!-- Двойник самого длинного уведомления задаёт высоту поля. -->
      <div class="hs-sizer" aria-hidden="true">
        <article class="px-4 pb-4 pt-3.5">
          <div class="flex items-baseline justify-between gap-3">
            <span class="font-label text-[0.6875rem] uppercase">{{ longest.sender }}</span>
            <span class="text-[0.75rem]">{{ longest.when }}</span>
          </div>
          <p class="mt-1.5 text-[0.9375rem] font-bold leading-snug">{{ tight(longest.title) }}</p>
          <p class="mt-1 text-[0.875rem] leading-snug">{{ tight(longest.body) }}</p>
        </article>
      </div>

      <article
        v-for="(s, i) in items"
        :key="s.when + s.title"
        class="hs-card gr-solid gr-rim rounded-[22px] px-4 pb-4 pt-3.5"
        :class="place(i)"
        :style="{ background: 'var(--surface)' }"
        :aria-hidden="place(i) !== 'hs-card--top'"
      >
        <div class="flex items-baseline justify-between gap-3">
          <span
            class="font-label whitespace-nowrap text-[0.6875rem] uppercase"
            :style="{ color: 'var(--text-muted)', '--caps-track': '0.12em' }"
          ><span class="gr-caps">{{ s.sender }}</span></span>
          <span class="gr-digit whitespace-nowrap text-[0.75rem] text-[var(--text-muted)]">{{ s.when }}</span>
        </div>
        <p class="mt-1.5 text-[0.9375rem] font-bold leading-snug text-[var(--text)]">
          {{ tight(s.title) }}
        </p>
        <p class="mt-1 text-[0.875rem] leading-snug text-[var(--text-secondary)]">
          {{ tight(s.body) }}
        </p>
      </article>
    </div>

    <!-- Вывод под стопкой — «Мы сигналим. Вы действуете.» (U-27, U-29):
         сперва показ, потом вывод из него. Синим — цвет подписи под
         стопкой стоит словом Михаила (U-25). -->
    <p
      v-if="signals.caption"
      class="gr-balance mt-6 text-center text-[1.0625rem] font-semibold leading-snug"
      :style="{ color: 'var(--action-text)' }"
    >{{ tight(signals.caption) }}</p>
  </div>
</template>

<style scoped>
/* Поле стопки: высоту держит двойник, снизу запас под края двух карточек. */
.hs-field {
  position: relative;
  padding-bottom: 24px;
}
.hs-sizer {
  visibility: hidden;
  pointer-events: none;
}

.hs-card {
  position: absolute;
  inset: auto 0 24px 0;
  transform-origin: center bottom;
  will-change: transform, opacity;
  transition:
    transform 0.6s cubic-bezier(0.32, 0.72, 0, 1),
    opacity 0.5s ease;
}

/* Положения: верх · второе · третье. Второе и третье отступают вниз
   и сужаются — видно, что под верхней есть ещё, и что это стопка. */
.hs-card--top    { opacity: 1;    transform: translateY(0) scale(1);       z-index: 3; }
.hs-card--second { opacity: 0.85; transform: translateY(12px) scale(0.95); z-index: 2; }
.hs-card--third  { opacity: 0.55; transform: translateY(24px) scale(0.9);  z-index: 1; }

/* Спрятанная ждёт НАД стопкой: гаснет на месте, сдвигается вверх уже
   невидимой — чтобы следующий приход был сверху, а не снизу. */
.hs-card--hidden {
  opacity: 0;
  transform: translateY(-18px) scale(1);
  z-index: 0;
  transition:
    opacity 0.4s ease,
    transform 0s linear 0.4s;
}

@media (prefers-reduced-motion: reduce) {
  .hs-card { transition: none; }
}
</style>
