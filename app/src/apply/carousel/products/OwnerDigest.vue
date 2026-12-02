<!-- Показ слайда Ф3 «Контроль без стресса.» — недельная сводка владельцу (UL-12, UD-51).
     Его 10:54: «результат как в парках (b00m-cmd.ru): сводка раз в неделю со ссылкой,
     контроль без стресса». Сообщение приходит строка за строкой: драйвер и его ход
     за неделю словом, строка без данных так и подписана — «данных нет» (D-1208),
     внизу ссылка в Трек. Куда приходит сводка — мессенджер или почта — открытый
     вопрос Михаила, поэтому у сообщения нет логотипа канала.
     Чисел нет намеренно (D-08): ход драйвера — словом. Показ собран по обсуждению,
     стоит до его слова. -->
<script setup lang="ts">
// @ts-nocheck
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{
  // 'said' — цифры подрядчика со статусом «со слов» (показ на /join, совет /join Ж-122).
  rows: ReadonlyArray<{ title: string; move: 'up' | 'flat' | 'none' | 'said' | 'counted' }>
  step: number
}>()

const MOVE: Record<'up' | 'flat' | 'none' | 'said' | 'counted', string> = { up: 'растёт', flat: 'ровно', none: 'данных нет', said: 'со слов подрядчика', counted: 'посчитано' }
// Сколько строк уже видно: 0 — только шапка, rows.length + 1 — ещё и ссылка.
const shown = ref(0)
const LAST = () => props.rows.length + 1
const HOLD_FRAMES = 3

let timer: ReturnType<typeof setInterval> | null = null
let hold = 0
onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { shown.value = LAST(); return }
  timer = setInterval(() => {
    if (shown.value >= LAST()) {
      hold += 1
      if (hold > HOLD_FRAMES) { hold = 0; shown.value = 0 }
      return
    }
    shown.value += 1
  }, props.step)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <div class="od" data-anchor="focus-digest">
    <article class="od-msg gr-solid gr-rim">
      <header class="od-head">
        <span class="od-head__from">Ранскеил Фокус</span>
        <span class="od-head__when font-label uppercase"><span class="gr-caps">Сводка недели</span></span>
      </header>
      <ul class="od-rows">
        <li
          v-for="(r, i) in rows"
          :key="r.title"
          class="od-row"
          :class="{ 'is-on': shown > i }"
        >
          <span class="od-row__title">{{ r.title }}</span>
          <span class="od-row__move" :class="`od-row__move--${r.move}`">{{ MOVE[r.move] }}</span>
        </li>
      </ul>
      <p class="od-link" :class="{ 'is-on': shown > rows.length }">
        <span class="od-link__text">Открыть в Треке</span>
        <span class="od-link__arrow" aria-hidden="true">→</span>
      </p>
    </article>
  </div>
</template>

<style scoped>
.od { margin-top: 26px; }
.od-msg {
  border-radius: 22px 22px 22px 6px;
  padding: 14px 16px 12px;
  background: var(--surface);
}
.od-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.od-head__from { font-size: 0.875rem; font-weight: 700; color: var(--text); }
.od-head__when { font-size: 0.625rem; color: var(--text-muted); }
.od-rows { list-style: none; margin: 12px 0 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.od-row {
  display: flex; align-items: baseline; justify-content: space-between; gap: 12px;
  padding: 8px 0; border-top: 1px solid var(--line);
  opacity: 0; transform: translateY(4px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}
.od-row.is-on { opacity: 1; transform: none; }
.od-row__title { font-size: 0.9375rem; line-height: 1.3; color: var(--text-secondary); }
.od-row__move { flex: none; font-size: 0.875rem; font-weight: 700; }
.od-row__move--up { color: var(--action-text); }
.od-row__move--flat { color: var(--text-secondary); }
.od-row__move--said { color: var(--text-secondary); }
.od-row__move--counted { color: var(--action-text); }
.od-row__move--none { color: var(--warning-text); }
.od-link {
  margin: 12px 0 0; padding-top: 10px; border-top: 1px solid var(--line);
  display: flex; align-items: center; gap: 8px;
  font-size: 0.9375rem; font-weight: 600; color: var(--action-text);
  opacity: 0; transition: opacity 0.6s ease;
}
.od-link.is-on { opacity: 1; }
.od-link__arrow { transition: transform 0.6s ease; }
.od-link.is-on .od-link__arrow { transform: translateX(3px); }
</style>
