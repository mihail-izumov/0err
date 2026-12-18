<script setup lang="ts">
// @ts-nocheck — замок страницы живёт в js-копии, как у модалки `/join`.
import { onBeforeUnmount, ref, watch } from 'vue'
import { lockPage } from '../ultra/composables/pageLock.js'

const props = defineProps<{
  open: boolean
  rows: { label: string; value: string }[]
  breakdown: readonly { sum: string; text: string }[]
  benefit: string
}>()
const emit = defineEmits<{ (e: 'close'): void }>()

const dragY = ref(0)
const dragging = ref(false)
let startY = 0

function onStart(event: TouchEvent) {
  startY = event.touches[0]?.clientY ?? 0
  dragging.value = true
  dragY.value = 0
}
function onMove(event: TouchEvent) {
  if (!dragging.value) return
  dragY.value = Math.max(0, (event.touches[0]?.clientY ?? startY) - startY)
}
function onEnd() {
  dragging.value = false
  if (dragY.value > 100) emit('close')
  else dragY.value = 0
}
function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close')
}

watch(() => props.open, (open) => {
  lockPage(open)
  dragY.value = 0
  if (typeof window === 'undefined') return
  if (open) window.addEventListener('keydown', onKey)
  else window.removeEventListener('keydown', onKey)
}, { immediate: true })

onBeforeUnmount(() => {
  if (props.open) lockPage(false)
  if (typeof window !== 'undefined') window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="ls">
      <div v-if="open" class="ls" role="presentation" @click.self="emit('close')">
        <section
          class="ls-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Как устроена оплата"
          :style="dragY || dragging ? { transform: `translateY(${dragY}px)`, transition: dragging ? 'none' : undefined } : undefined"
        >
          <header class="ls-head" @touchstart.passive="onStart" @touchmove.passive="onMove" @touchend.passive="onEnd" @touchcancel.passive="onEnd">
            <div class="ls-grip" aria-hidden="true" />
            <div class="ls-bar">
              <h2>Как устроена оплата</h2>
              <button type="button" class="ls-x" aria-label="Закрыть" @click="emit('close')">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
              </button>
            </div>
          </header>
          <div class="ls-body">
            <p class="ls-sum">Старт: 10 000 ₽</p>
            <p class="ls-note">Первый шаг • Без НДС • 100% засчитывается в чекап</p>
            <p class="ls-label">Поэтапный маршрут</p>
            <div class="ls-card">
              <p v-for="row in breakdown" :key="row.sum"><b>{{ row.sum }}</b> — {{ row.text }}</p>
            </div>
            <p class="ls-gain">{{ benefit }}</p>
            <p class="ls-label">Выбрано</p>
            <dl v-if="rows.length" class="ls-rows">
              <div v-for="row in rows" :key="row.label">
                <dt>{{ row.label }}</dt>
                <dd>{{ row.value }}</dd>
              </div>
            </dl>
            <p v-else class="ls-empty">Пока ничего не выбрано.</p>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.ls {
  position: fixed;
  inset: 0;
  z-index: 75;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: color-mix(in srgb, var(--light-ink) 45%, transparent);
  color: var(--light-ink);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
}
.ls-sheet {
  width: 100%;
  max-width: 480px;
  max-height: 92dvh;
  overflow: auto;
  background: var(--light-field);
  border-top: 1px solid var(--light-line);
  border-top-left-radius: 18px;
  border-top-right-radius: 18px;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  transition: transform 0.25s ease;
}
.ls-head { position: sticky; top: 0; z-index: 2; background: var(--light-field); padding: 10px 20px 14px; }
.ls-grip { width: 44px; height: 5px; border-radius: 3px; background: var(--light-quiet); margin: 2px auto 14px; }
.ls-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.ls-bar h2 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.ls-x {
  flex: none;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--light-ink);
  cursor: pointer;
}
.ls-x svg {
  width: 36px;
  height: 36px;
  display: block;
  margin: 0 auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
}
.ls-body { padding: 4px 20px 28px; }
.ls-label { margin: 18px 0 10px; font-size: 11px; font-weight: 700; color: var(--light-quiet); text-transform: uppercase; letter-spacing: 0.08em; }
.ls-sum { margin: 0; font-size: 32px; font-weight: 700; line-height: 1.1; }
.ls-note { margin: 6px 0 0; font-size: 13px; color: var(--light-muted); }
.ls-card p, .ls-gain { margin: 0 0 8px; font-size: 14px; line-height: 1.4; }
.ls-gain {
  margin-top: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--light-plate);
  font-weight: 600;
}
.ls-rows { margin: 0; background: var(--light-paper); border-radius: 12px; overflow: hidden; }
.ls-rows div { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 11px 14px; border-bottom: 1px solid var(--light-line); font-size: 13px; }
.ls-rows div:last-child { border-bottom: 0; }
.ls-rows dt { color: var(--light-muted); }
.ls-rows dd { margin: 0; font-weight: 600; text-align: right; }
.ls-empty { margin: 0; font-size: 14px; color: var(--light-muted); }
.ls-x:focus-visible { outline: 2px solid var(--light-ink); outline-offset: 2px; }
.ls-enter-active, .ls-leave-active { transition: opacity 0.2s ease; }
.ls-enter-active .ls-sheet, .ls-leave-active .ls-sheet { transition: transform 0.28s cubic-bezier(0.32, 0.72, 0, 1); }
.ls-enter-from, .ls-leave-to { opacity: 0; }
.ls-enter-from .ls-sheet, .ls-leave-to .ls-sheet { transform: translateY(100%); }
@media (prefers-reduced-motion: reduce) {
  .ls-enter-active, .ls-leave-active, .ls-enter-active .ls-sheet, .ls-leave-active .ls-sheet, .ls-sheet { transition: none; }
}
</style>
