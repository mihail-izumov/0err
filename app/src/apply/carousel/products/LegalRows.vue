<!-- Показ слайда «Безопасность» страницы «Чекап» (UL-19, UD-154): ключевые пункты соглашения о конфиденциальности —
     карточки «Главное за минуту» из `legal/docs.ts` (его слово 13.10.2026, 17:26, п. 5: «добавь слайд про юридическую
     и прочую безопасность… мы уже работаем по этим правилам… можешь продублировать ключевые моменты из юр. документов»).
     Своих слов нет: заголовок и строка — карточки документа, сверенные с мастером gderost (UD-105); правится там.
     Строки встают одна за другой, как отметки чек-листа, потом пауза и заново. -->
<script setup lang="ts">
// @ts-nocheck
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Clock, Lock, Server, Trash2 } from 'lucide-vue-next'
import { DOCS } from '../../legal/docs'

const props = defineProps<{ step: number }>()

const ICON: Record<string, unknown> = { lock: Lock, server: Server, trash: Trash2, clock: Clock }
// Четыре карточки о данных — кто видит, обучение моделей, удаление, срок; «Подписывать не нужно» стоит в тексте слайда.
const rows = (DOCS.confidentiality.tldr || []).filter((c) => c.icon in ICON)
const HOLD_FRAMES = 4

const shown = ref(0)
let timer: ReturnType<typeof setInterval> | null = null
let hold = 0
onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { shown.value = rows.length; return }
  timer = setInterval(() => {
    if (shown.value >= rows.length) {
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
  <div class="lr" data-anchor="checkup-legal">
    <div v-for="(c, i) in rows" :key="c.title" class="lr-row gr-solid gr-rim" :class="{ 'is-on': i < shown }">
      <span class="lr-ic" aria-hidden="true"><component :is="ICON[c.icon]" :size="18" :stroke-width="1.75" /></span>
      <span class="lr-t"><b>{{ c.title }}</b><small>{{ c.text }}</small></span>
    </div>
  </div>
</template>

<style scoped>
.lr { display: flex; flex-direction: column; gap: 6px; margin-top: 14px; }
.lr-row {
  display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 10px; align-items: start;
  border-radius: 14px; padding: 8px 10px;
  background: var(--surface);
  opacity: 0.45;
  transition: opacity 0.6s ease;
}
.lr-row.is-on { opacity: 1; }
.lr-ic { width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; color: var(--action-text); background: var(--surface-2); }
.lr-t { display: grid; gap: 2px; }
.lr-t b { font-size: 0.875rem; font-weight: 700; line-height: 1.25; color: var(--text); }
.lr-t small { font-size: 0.8125rem; line-height: 1.3; color: var(--text-secondary); }
@media (prefers-reduced-motion: reduce) {
  .lr-row { transition: none; }
}
</style>
