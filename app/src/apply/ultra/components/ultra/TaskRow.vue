<!-- ⚠ КОПИЯ из gderost (`app/src/components/ultra/TaskRow.vue`) от 25.09.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03). -->
<script setup>
// @ts-nocheck
import { computed } from 'vue'
import { useStack } from '../../composables/useStack.js'
import { tight } from '../../i18n/typography.js'

// Показ блока «Ничего не теряется.» — поток задач системы (U-66, U-77).
//
// ⚠ ФОРМА ИСПРАВЛЕНА 09.09 (его правка): «в блоке все и сразу там неправильно
// прежний чат выполнил задание, и карточки должны накладывать друг на друга
// или один в один, как это работает в сигналах, а там 3 подряд идут».
// Задание 08.09 звучало «сделать так же, как сейчас в ротаторе сигналов»,
// и слова про ротатор означали УСТРОЙСТВО показа; собран же был ряд из трёх
// равных строк, где менялась одна. Ошибка чата, а не смена решения.
//
// УСТРОЙСТВО ПЕРЕНЕСЕНО ИЗ `HeroSignals.vue` — стопка с наложением: верхняя
// задача читается целиком, из-под неё выглядывают края двух следующих,
// раз в `STEP` мс сверху приходит новая, прежняя уходит под неё, самая
// старая гаснет. Очередь замкнута, задачи не кончаются.
//
// Почему стопка, а не список: блок стоит в теме «Все и сразу» и говорит,
// что задач много и они идут сами. Ряд из трёх равных строк утверждает
// обратное — что их ровно три.
//
// ⚠ Высоту полю даёт невидимый двойник самой длинной задачи (`.gr-stack-sizer`):
// карточки лежат абсолютно, высоту «auto» так не получить, а числом гадать
// нельзя — тексты правятся.
//
// ⚠ Спрятанная карточка ЖДЁТ НАД стопкой: прозрачность гаснет сразу, сдвиг
// вверх идёт с задержкой, когда её уже не видно. Иначе новая задача въезжала
// бы снизу, из третьего положения.
//
// При `prefers-reduced-motion` поток не запускается: стопка стоит.
//
// ⛔ ЧИСЕЛ В КАРТОЧКАХ НЕТ НАМЕРЕННО. Узнавание даёт операция, а не сумма:
// «вторая касса в выходные» узнаётся владельцем кофейни и владельцем парка
// одинаково. Вымышленная сумма потребовала бы статуса числа (D-08), а метку
// «пример» Михаил снял (U-52) — поэтому дешевле обойтись без сумм вовсе.
// Имена и места вымышленные по правилу U-28.
//
// Форма строки не менялась: предмет на поверхности карточки, объём
// `.gr-solid` и кант `.gr-rim`; мета тремя разными формами, чтобы не
// читаться списком, — имя обычным текстом, срок моноширинными цифрами,
// драйвер чипом с обводкой. Метка переезда красится `--warning`: жёлтый
// на витрине означает долг (§12 стандарта).

// ⚠ Поверхность строки зависит от холста блока (U-45): на поднятом слое
// строка идёт на `--surface-2` — светлота ВВЕРХ (стандарт §8).
const props = defineProps({
  tasks: { type: Array, required: true },
  onRaised: { type: Boolean, default: false },
  // Такт стопки, мс. По умолчанию — такт раздела «Ультра»; карусель
  // ultra.runscale.ru задаёт свой, медленнее (U-115).
  step: { type: Number, default: 3200 },
})
const base = computed(() => (props.onRaised ? 'var(--surface-2)' : 'var(--surface)'))

// Сколько верхняя задача живёт наверху. Медленнее сигналов быть не должно:
// задача читается одной строкой, сигнал — тремя.
// Механика стопки общая — `useStack` (U-102): та же у ленты багфикса.
const items = computed(() => props.tasks)
const longest = computed(() => items.value.reduce((a, b) => (b.title.length > a.title.length ? b : a)))
const { place, isTop } = useStack(items, { step: props.step })
</script>

<template>
  <div class="tr mt-6" data-anchor="ultra-task-rows">
    <div class="gr-stack-field">
      <!-- Двойник самой длинной задачи задаёт высоту поля. -->
      <div class="gr-stack-sizer" aria-hidden="true">
        <div class="px-4 py-3.5">
          <p class="text-[0.9375rem] font-bold leading-snug">{{ tight(longest.title) }}</p>
          <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span class="text-[0.8125rem]">{{ longest.who }}</span>
            <span class="text-[0.8125rem]">{{ longest.due }}</span>
            <span class="rounded-full border px-2 py-0.5 text-[0.75rem] leading-tight">{{ longest.driver }}</span>
          </div>
        </div>
      </div>

      <article
        v-for="(t, i) in items"
        :key="t.title + t.who"
        class="gr-stack-card gr-solid gr-rim rounded-[20px] px-4 py-3.5"
        :class="place(i)"
        :style="{ background: base }"
        :aria-hidden="!isTop(i)"
      >
        <p class="text-[0.9375rem] font-bold leading-snug text-[var(--text)]">
          {{ tight(t.title) }}
        </p>
        <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span class="text-[0.8125rem] text-[var(--text-secondary)]">{{ t.who }}</span>
          <span class="gr-digit text-[0.8125rem] text-[var(--text-secondary)]">{{ t.due }}</span>
          <span
            class="rounded-full border px-2 py-0.5 text-[0.75rem] leading-tight"
            :style="{ borderColor: 'var(--line)', color: 'var(--text-muted)' }"
          >{{ t.driver }}</span>
          <span
            v-if="t.moved"
            class="rounded-full px-2 py-0.5 text-[0.75rem] font-semibold leading-tight"
            :style="{ background: 'var(--warning)', color: 'var(--accent-ink)' }"
          >{{ t.moved }}</span>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
/* Положения и переходы стопки — `.gr-stack-*` в `main.css` (U-102). */
</style>
