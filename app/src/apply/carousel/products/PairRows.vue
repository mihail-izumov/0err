<!-- Показ строками парами для слайдов «Чекапа» версии 5 (UL-19, UD-155): вещь и то, к чему она, — документ и о чём он,
     цифра и что она показывает, документ и кому он уходит. Его слово 13.10.2026, 18:47, п. 18б: «результат чекапа —
     4 документа… должен видеть, что точно получит, прямо чекмарки покажи». Строки приходят со слайда (`rows`), своих слов
     у показа нет; знак — галочка или стрелка (`mark`). Строки встают одна за другой, как отметки чек-листа, потом пауза
     и заново — как у `KitRows.vue` и `LegalRows.vue`. -->
<script setup lang="ts">
// @ts-nocheck
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowRight, Check } from 'lucide-vue-next'

const props = defineProps<{ rows: ReadonlyArray<{ t: string; s: string }>; mark: 'check' | 'arrow'; step: number }>()
const HOLD_FRAMES = 4

const shown = ref(0)
let timer: ReturnType<typeof setInterval> | null = null
let hold = 0
onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { shown.value = props.rows.length; return }
  timer = setInterval(() => {
    if (shown.value >= props.rows.length) {
      hold += 1
      if (hold >= HOLD_FRAMES) { hold = 0; shown.value = 0 }
      return
    }
    shown.value += 1
  }, props.step)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <div class="pr" :data-anchor="`checkup-${mark}`">
    <div v-for="(r, i) in rows" :key="r.t" class="pr-row gr-solid gr-rim" :class="{ 'is-on': i < shown }">
      <span class="pr-ic" :class="`pr-ic--${mark}`" aria-hidden="true">
        <Check v-if="mark === 'check'" :size="14" :stroke-width="3" />
        <ArrowRight v-else :size="15" :stroke-width="2.2" />
      </span>
      <span class="pr-t"><b>{{ r.t }}</b><small>{{ r.s }}</small></span>
    </div>
  </div>
</template>

<style scoped>
.pr { display: flex; flex-direction: column; gap: 6px; margin-top: 16px; }
.pr-row {
  display: grid; grid-template-columns: 26px minmax(0, 1fr); gap: 10px; align-items: start;
  border-radius: 14px; padding: 9px 10px;
  background: var(--surface);
  opacity: 0.4;
  transition: opacity 0.6s ease;
}
.pr-row.is-on { opacity: 1; }
.pr-ic { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; transition: background 0.6s ease, color 0.6s ease; }
.pr-ic--check { border: 2px solid var(--line); color: transparent; }
.pr-row.is-on .pr-ic--check { border-color: var(--action); background: var(--action); color: var(--action-ink); }
.pr-ic--arrow { border-radius: 8px; background: var(--surface-2); color: var(--action-text); }
.pr-t { display: grid; gap: 2px; min-width: 0; }
.pr-t b { font-size: 0.875rem; font-weight: 700; line-height: 1.25; color: var(--text); }
.pr-t small { font-size: 0.8125rem; line-height: 1.3; color: var(--text-secondary); }
@media (prefers-reduced-motion: reduce) {
  .pr-row, .pr-ic { transition: none; }
}
</style>
