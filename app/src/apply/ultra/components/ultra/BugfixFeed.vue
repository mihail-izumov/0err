<!-- ⚠ КОПИЯ из gderost (`app/src/components/ultra/BugfixFeed.vue`) от 25.09.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03). -->
<script setup>
// @ts-nocheck
import { computed } from 'vue'
import { tight } from '../../i18n/typography.js'
import { useStack } from '../../composables/useStack.js'
import StatusPill from './StatusPill.vue'

// Показ манифеста — лента найденных багфиксов (U-37).
//
// Слово Михаила: прежний лид «такая же, как финансы, продажи и операции»
// — «банальщина, это то что мы хотели бы как было, нет в этом силы,
// нужно буквально показать как ранскеил пронизывает бизнес и ищет что
// мешает расти». И отдельно: «не совсем очевидно что ранскеил покрывает
// ростом не только продажи, это и производство, логистика, и сервис
// и все процессы… гребенюк=продажи и многие думают что рост это только
// продажи, но это не так. нужно показать и при этом меньше говорить».
//
// Форма — строка на место бизнеса: место · что мешало · что сделали ·
// что изменилось. Шесть мест подряд говорят «везде» без единого слова
// о широте; выигрыш справа синим `--action-text` — это результат работы,
// и он же единственное цветное пятно строки.
//
// Стрелка между «мешало» и «сделали» ставится символом, а не картинкой:
// строк шесть, и шесть иконок дали бы ряд, спорящий с числами.
//
// ⛔ Числа выдуманы (U-28): сеть вымышленная, ни одно не взято из контура.

const props = defineProps({
  items: { type: Array, required: true },
  onRaised: { type: Boolean, default: false },
  // Такт стопки, мс. По умолчанию — такт раздела «Ультра»; карусель
  // ultra.runscale.ru задаёт свой, медленнее (U-115).
  step: { type: Number, default: 3200 },
})
const base = computed(() => (props.onRaised ? 'var(--surface-2)' : 'var(--surface)'))
// ⚠ ЛЕНТА СТАЛА СТОПКОЙ (U-102, его правка 09.09: «карточки в модалке
// багфикс объединить и анимировать как сейчас в авто-задачи»). Шесть строк
// в один столбик читались таблицей; теперь одно поле, видны три, новая
// приходит сверху раз в 3,2 с — механика та же, что у потока задач
// (`useStack`), и такт тот же. Двойник самой длинной пары «мешало → сделали»
// держит высоту поля.
const items = computed(() => props.items)
const longest = computed(() => items.value.reduce((a, b) => ((b.found.length + b.fixed.length) > (a.found.length + a.fixed.length) ? b : a)))
const { place, isTop } = useStack(items, { step: props.step })
</script>

<template>
  <!-- Стопка багфиксов (U-102): выигрыш — плашка-статус моно, стрелка между
       «мешало» и «сделали» — геометрией. Через призму прибора: одна карточка
       в фокусе, следующая уже видна краем — как стопка сигналов на первом
       экране, которую он принял. -->
  <div class="mt-7" data-anchor="ultra-bugfixes">
    <div class="gr-stack-field">
      <div class="gr-stack-sizer" aria-hidden="true">
        <div class="px-4 py-3.5">
          <div class="flex items-center justify-between gap-3">
            <span class="text-[0.6875rem]">{{ longest.where }}</span>
            <span class="text-[0.6875rem]">{{ longest.gain }}</span>
          </div>
          <p class="mt-1.5 text-[0.9375rem] leading-snug">{{ tight(longest.found) }}</p>
          <p class="mt-1 text-[0.9375rem] font-semibold leading-snug">{{ tight(longest.fixed) }}</p>
        </div>
      </div>

      <article
        v-for="(b, i) in items"
        :key="b.where"
        class="gr-stack-card gr-solid gr-rim rounded-[20px] px-4 py-3.5"
        :class="place(i)"
        :style="{ background: base }"
        :aria-hidden="!isTop(i)"
      >
        <div class="flex items-center justify-between gap-3">
          <span
            class="font-label whitespace-nowrap text-[0.6875rem] uppercase"
            :style="{ color: 'var(--text-muted)', '--caps-track': '0.12em' }"
          ><span class="gr-caps">{{ b.where }}</span></span>
          <StatusPill :text="b.gain" tone="var(--action-text)" :size="0.6875" />
        </div>
        <p class="mt-1.5 text-[0.9375rem] leading-snug text-[var(--text-secondary)]">
          {{ tight(b.found) }}
        </p>
        <p class="mt-1 flex items-start gap-2 text-[0.9375rem] font-semibold leading-snug text-[var(--text)]">
          <svg class="mt-[0.3em] h-[0.72em] w-[1.1em] shrink-0" viewBox="0 0 11.5 10" aria-hidden="true">
            <path d="M 0 5 H 11.5 M 7.3 1.2 L 11.5 5 L 7.3 8.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>{{ tight(b.fixed) }}</span>
        </p>
      </article>
    </div>
  </div>
</template>

<style scoped>
/* Положения и переходы стопки — `.gr-stack-*` в `main.css` (U-102). */
</style>
