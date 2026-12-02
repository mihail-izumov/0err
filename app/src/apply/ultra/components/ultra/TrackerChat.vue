<!-- ⚠ КОПИЯ из gderost (`app/src/components/ultra/TrackerChat.vue`) от 24.09.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03). -->
<script setup>
// @ts-nocheck
import { tight } from '../../i18n/typography.js'

// Показ блока «Рядом работает человек» — две реплики (U-32).
//
// Правило пакета П-3: показ вместо рассказа. Прежде блок описывал четыре
// сценария словами — «вопрос в любой день», «разбор вне очереди», «слово
// сказано — дальше он». Переписка делает то же за три строки и без
// подписи: видно, что человек ответил в тот же вечер, на цифрах своего
// бизнеса, и сам назначил, что будет завтра.
//
// Форма. Реплика владельца прижата вправо и залита синим `--action`
// с белыми чернилами `--action-ink` — так говорит правило §9 стандарта
// про синюю заливку. Ответ трекера — влево, на поверхности карточки
// с объёмом `.gr-solid` и кантом `.gr-rim`, как остальные предметы
// страницы. Имя и время стоят над репликой, мелким приглушённым.
//
// ⚠ Знака марки в переписке нет (D-207). Числа вымышленные по правилу
// U-28: ни одно не взято из контура.

defineProps({
  chat: { type: Array, required: true },
})
</script>

<template>
  <div class="mt-6 flex flex-col gap-3" data-anchor="ultra-tracker-chat">
    <div
      v-for="(m, i) in chat"
      :key="m.when + m.from"
      class="flex flex-col"
      :class="i === 0 ? 'items-end' : 'items-start'"
    >
      <p
        class="mb-1.5 flex items-baseline gap-2 px-1 text-[0.6875rem] uppercase"
        :style="{ color: 'var(--text-muted)', '--caps-track': '0.12em' }"
      >
        <span class="font-label gr-caps">{{ m.from }}</span>
        <span class="gr-digit">{{ m.when }}</span>
      </p>
      <p
        class="max-w-[92%] rounded-[20px] px-4 py-3 text-[0.9375rem] leading-snug"
        :class="i === 0 ? '' : 'gr-solid gr-rim'"
        :style="i === 0
          ? { background: 'var(--action)', color: 'var(--action-ink)' }
          : { background: 'var(--surface)', color: 'var(--text)' }"
      >{{ tight(m.text) }}</p>
    </div>
  </div>
</template>
