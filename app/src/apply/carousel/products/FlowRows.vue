<!-- Показ слайда Ф1 «Данные сдаёт мой человек.» (до 07.10 — «…ваш человек.») — поток данных Фокуса (UL-12, UD-51).
     Образец — окно контекста Claude Code (его снимок 06.10, 11:31: «настройки потока
     данных показываются делом»): полоса «сдано N из M» и строки драйверов — кто сдаёт,
     как (форма · файл · ссылка), что сейчас. Состояния идут по кругу: ждём → сдано →
     сдано → «данных нет» — дисциплина сдачи видна сразу (D-1208). Экранов Фокуса ещё
     нет, показ собран по обсуждению и стоит до его слова.
     Драйверы — тройка рынка «Семейные парки и игровые центры» из Трека (наш рынок на
     Ультре). Имена вымышленные (правило U-28 gderost), сумм нет намеренно (D-08). -->
<script setup lang="ts">
// @ts-nocheck
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{
  rows: ReadonlyArray<{ title: string; who: string; how: 'форма' | 'файл' | 'ссылка' }>
  step: number
}>()

type State = 'wait' | 'done' | 'none'
// Кадры по кругу: третья строка остаётся без данных — сводка так и скажет.
const FRAMES: ReadonlyArray<ReadonlyArray<State>> = [
  ['wait', 'wait', 'wait'],
  ['done', 'wait', 'wait'],
  ['done', 'done', 'wait'],
  ['done', 'done', 'none'],
]
const frame = ref(0)
const states = computed(() => FRAMES[frame.value % FRAMES.length])
const done = computed(() => states.value.filter((s) => s === 'done').length)

const LABEL: Record<State, string> = { wait: 'ждём', done: 'сдано', none: 'данных нет' }

let timer: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { frame.value = FRAMES.length - 1; return }
  timer = setInterval(() => { frame.value = (frame.value + 1) % FRAMES.length }, props.step)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <div class="fr" data-anchor="focus-flow">
    <div class="fr-bar" role="img" :aria-label="`Сдано ${done} из ${rows.length}`">
      <span class="fr-bar__cap font-label uppercase"><span class="gr-caps">Неделя</span></span>
      <span class="fr-bar__segs">
        <i v-for="(s, i) in states" :key="i" class="fr-seg" :class="`fr-seg--${s}`" />
      </span>
      <span class="fr-bar__num gr-digit">{{ done }}/{{ rows.length }}</span>
    </div>

    <article v-for="(r, i) in rows" :key="r.title" class="fr-row gr-solid gr-rim" :class="`is-${states[i]}`">
      <p class="fr-row__title">{{ r.title }}</p>
      <div class="fr-row__meta">
        <span class="fr-row__who">{{ r.who }}</span>
        <span class="fr-chip">{{ r.how }}</span>
        <span class="fr-state" :class="`fr-state--${states[i]}`">{{ LABEL[states[i]] }}</span>
      </div>
    </article>
  </div>
</template>

<style scoped>
.fr { display: flex; flex-direction: column; gap: 10px; margin-top: 24px; }
.fr-bar {
  display: flex; align-items: center; gap: 10px;
  padding: 0 4px 6px;
}
.fr-bar__cap { font-size: 0.6875rem; color: var(--text-muted); }
.fr-bar__segs { flex: 1 1 auto; display: flex; gap: 4px; height: 6px; }
.fr-seg { flex: 1 1 0; border-radius: 3px; background: var(--line); transition: background 0.6s ease; }
.fr-seg--done { background: var(--action-text); }
.fr-seg--none { background: var(--warning-text); }
.fr-bar__num { font-size: 0.8125rem; color: var(--text-secondary); }

.fr-row {
  border-radius: 20px; padding: 12px 14px;
  background: var(--surface);
  transition: opacity 0.6s ease;
}
.fr-row.is-wait { opacity: 0.72; }
.fr-row__title { margin: 0; font-size: 0.9375rem; font-weight: 700; line-height: 1.3; color: var(--text); }
.fr-row__meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; margin-top: 8px; }
.fr-row__who { font-size: 0.8125rem; color: var(--text-secondary); }
.fr-chip {
  border: 1px solid var(--line); border-radius: 999px; padding: 2px 8px;
  font-size: 0.75rem; line-height: 1.3; color: var(--text-muted);
}
.fr-state {
  margin-left: auto; border-radius: 999px; padding: 2px 8px;
  font-size: 0.75rem; font-weight: 600; line-height: 1.3;
  transition: background 0.6s ease, color 0.6s ease;
}
.fr-state--wait { background: var(--surface-2); color: var(--text-muted); }
.fr-state--done { background: var(--action-text); color: var(--ink-inverse); }
.fr-state--none { background: var(--warning); color: var(--accent-ink); }
</style>
