<script setup lang="ts">
// @ts-nocheck
// Modal.vue — модалка страницы «Старт» (`/join`) по образцу формы Теслы (UD-116): сравнение планов,
// обязательство и подробности частей петли открываются поверх страницы, на странице остаётся суть.
// Его слово 09.10, 09:57: «на одном из шагов есть ссылка сравнить, и она возвращает на предыдущий
// экран вместо того, чтобы открыть модалку, это неверно. см gderost/materials/tesla order — всё убрано
// в модалки там, где выбор и прочее, и на странице вся суть, и нам нужно так же».
//
// Компьютер — по центру, как «Compare» у Теслы, крестик справа сверху; телефон — снизу во всю ширину.
// Закрывается крестиком, затемнением и Esc. Прокрутку страницы держит тот же `lockPage`, что у шторок
// (копия gderost), второго замка нет. Шторка `BottomSheet` здесь не годится: она шириной 430 и таблица
// в четыре колонки в неё не помещается.
//
// ⚠ 09.10, 18:05 (UD-119, gderost D-1272): модалка, открытая из модалки, показывает слева сверху «Назад» вместо
// крестика и возвращает в предыдущую (его слово, п. 28: «когда в модалке „Сравнить планы“ открываю модалку „работаем
// до результата“, она должна при закрытии возвращаться обратно, так что лучше сделать слева сверху кнопку назад, а не
// крестик»). Стопку держит страница (`FokusApp.vue`); затемнение и Esc в таком случае тоже ведут назад.
//
// ⚠ 14.10.2026 (UL-20, UD-158): необязательные `theme` и `plain` для страницы партнёров. Модалка уезжает в `body`,
// наружу страницы, и набор токенов тёмной страницы до неё не долетает — `theme` ставит его на саму модалку,
// как `theme` у шторки gderost (`BottomSheet.vue`); без него всё как было. `plain` прячет заголовок для глаз
// (он остаётся для чтения с экрана) — у карточки гонщика, табло и ленты свой заголовок внутри. С `theme` панель
// берёт фон шторки `--sheet`, как `BottomSheet.vue` gderost: карточки внутри стоят на `--surface`, и на панели
// того же цвета их не видно.
//
// ⚠ 15.10.2026 (UL-22, слово Михаила 19:19, `tasks/UL-22-дверь-live/ЗАДАНИЕ.md` §12): необязательный `center` ставит
// заголовок по центру панели — «Всё прозрачно.» на `/live`, где колонка документов под ним тоже по центру. Слева
// у заголовка поле шириной крестика с отступом, иначе центр уехал бы влево на крестик. Без `center` всё как было.
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { lockPage } from '../ultra/composables/pageLock.js'

const props = withDefaults(defineProps<{ open: boolean; title: string; wide?: boolean; close?: string; back?: string; theme?: string; plain?: boolean; center?: boolean }>(), {
  wide: false,
  close: 'Закрыть',
  back: '',
  theme: '',
  plain: false,
  center: false,
})
const emit = defineEmits<{ (e: 'close'): void }>()
const panel = ref<HTMLElement | null>(null)

function onKey(e: KeyboardEvent) { if (e.key === 'Escape') emit('close') }
watch(() => props.open, (v) => {
  lockPage(v)
  if (typeof window === 'undefined') return
  if (v) {
    window.addEventListener('keydown', onKey)
    nextTick(() => panel.value?.focus())
  } else window.removeEventListener('keydown', onKey)
}, { immediate: true })
onBeforeUnmount(() => {
  if (props.open) lockPage(false)
  if (typeof window !== 'undefined') window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="fm">
      <div v-if="open" class="fm" :class="{ 'fm--plain': plain }" role="presentation" :data-theme="theme || undefined">
        <div class="fm-scrim" @click="emit('close')" />
        <section ref="panel" class="fm-panel" :class="{ wide }" role="dialog" aria-modal="true" :aria-label="title" tabindex="-1">
          <header class="fm-head" :class="{ 'fm-head--back': back, 'fm-head--center': center && !back }">
            <button v-if="back" type="button" class="fm-back" @click="emit('close')">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>{{ back }}
            </button>
            <h2 class="fm-title">{{ title }}</h2>
            <button v-if="!back" type="button" class="fm-x" :aria-label="close" @click="emit('close')">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
            </button>
          </header>
          <div class="fm-body"><slot /></div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fm { position: fixed; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; padding: 24px; font-family: 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Inter', system-ui, sans-serif; color: var(--text); -webkit-font-smoothing: antialiased; }
.fm-scrim { position: absolute; inset: 0; background: var(--scrim); }
.fm-panel { position: relative; width: 100%; max-width: 640px; max-height: calc(100dvh - 48px); display: flex; flex-direction: column; overflow: visible; background: var(--surface); border-radius: 20px; padding: 28px 16px 20px; box-shadow: var(--card-shadow-float); outline: none; }
.fm-body { overflow-y: auto; overscroll-behavior: contain; min-height: 0; padding: 8px 20px 16px; }
.fm-panel.wide { max-width: 1080px; }
.fm-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
.fm-title { margin: 0; font-size: clamp(26px, 3.4vw, 40px); line-height: 1.05; font-weight: 700; letter-spacing: -0.02em; }
.fm-head--center .fm-title { flex: 1; min-width: 0; text-align: center; padding-left: 60px; }
.fm-x { flex: none; width: 44px; height: 44px; border: 0; border-radius: 12px; background: var(--surface-2); color: var(--text); display: grid; place-items: center; cursor: pointer; }
.fm-x svg { width: 22px; height: 22px; }
.fm-x:focus-visible, .fm-back:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
.fm-head--back { flex-direction: column; align-items: flex-start; gap: 10px; }
.fm-back { display: inline-flex; align-items: center; gap: 4px; height: 40px; padding: 0 14px 0 8px; border: 0; border-radius: 12px; background: var(--surface-2); color: var(--text); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
.fm-back svg { width: 20px; height: 20px; }
.fm[data-theme] .fm-panel { background: var(--sheet); }
.fm--plain .fm-head { justify-content: flex-end; margin-bottom: 2px; }
.fm--plain .fm-title { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.fm-enter-active, .fm-leave-active { transition: opacity 0.2s ease; }
.fm-enter-active .fm-panel, .fm-leave-active .fm-panel { transition: transform 0.28s cubic-bezier(0.32, 0.72, 0, 1); }
.fm-enter-from, .fm-leave-to { opacity: 0; }
.fm-enter-from .fm-panel, .fm-leave-to .fm-panel { transform: translateY(16px); }
@media (max-width: 760px) {
  .fm { align-items: flex-end; padding: 0; }
  .fm-panel, .fm-panel.wide { max-width: none; max-height: 92dvh; border-radius: 18px 18px 0 0; padding: 20px 8px max(16px, env(safe-area-inset-bottom)); }
  .fm-body { padding: 8px 16px 12px; }
  .fm-enter-from .fm-panel, .fm-leave-to .fm-panel { transform: translateY(100%); }
}
@media (prefers-reduced-motion: reduce) {
  .fm-enter-active, .fm-leave-active, .fm-enter-active .fm-panel, .fm-leave-active .fm-panel { transition: none; }
}
</style>
