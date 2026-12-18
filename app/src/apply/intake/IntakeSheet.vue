<script setup lang="ts">
// @ts-nocheck — замок страницы живёт в js-копии, как у модалки `/join`.
import { onBeforeUnmount, ref, watch } from 'vue'
import { lockPage } from '../ultra/composables/pageLock.js'
import { CARD_ARTIFACT_SECTIONS, type BreakdownRow } from './model'

const props = defineProps<{
  open: boolean
  rows: { label: string; value: string }[]
  breakdown: readonly BreakdownRow[]
  benefit: string
  ticketId: string
  ticketTimestamp: string
}>()
const emit = defineEmits<{ (e: 'close'): void }>()

const dragY = ref(0)
const dragging = ref(false)
const showOpt = ref(false)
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
  if (open) showOpt.value = false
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
          aria-label="Сбор за телемост"
          :style="dragY || dragging ? { transform: `translateY(${dragY}px)`, transition: dragging ? 'none' : undefined } : undefined"
        >
          <header class="ls-head" @touchstart.passive="onStart" @touchmove.passive="onMove" @touchend.passive="onEnd" @touchcancel.passive="onEnd">
            <div class="ls-grip" aria-hidden="true" />
            <div class="ls-bar">
              <div>
                <h2>Сбор за телемост</h2>
                <p class="ls-sub">Талон {{ ticketId }} · {{ ticketTimestamp }}</p>
              </div>
              <button type="button" class="ls-x" aria-label="Закрыть" @click="emit('close')">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
              </button>
            </div>
          </header>

          <div class="ls-body">
            <div class="ls-hero">
              <p class="ls-sum">10 000 ₽</p>
              <div class="ls-badges">
                <span class="ls-pill">Без НДС</span>
                <span class="ls-pill">100% в зачёт чекапа</span>
              </div>
            </div>

            <div class="ls-table" role="table" aria-label="Этапы и сборы">
              <div
                v-for="(row, idx) in breakdown"
                :key="row.step"
                class="ls-trow"
                :class="{ current: idx === 0 }"
                role="row"
              >
                <div class="ls-ttop">
                  <span class="ls-tstep">{{ row.step }}</span>
                  <div class="ls-tpills">
                    <span class="ls-tterm">{{ row.term }}</span>
                    <span class="ls-tfee">{{ row.sum }}</span>
                  </div>
                </div>
                <p class="ls-ttext">{{ row.text }}</p>
                <span v-if="row.tag" class="ls-ttag">{{ row.tag }}</span>
              </div>
            </div>

            <div class="ls-art">
              <div class="ls-art-head">
                <div>
                  <span class="ls-art-kicker">Итоговый документ этапа 2</span>
                  <strong class="ls-art-title">Карта чекапа</strong>
                </div>
                <span class="ls-art-code">{{ ticketId }} · PDF</span>
              </div>
              <div class="ls-art-list">
                <div v-for="sec in CARD_ARTIFACT_SECTIONS" :key="sec.code" class="ls-art-item">
                  <span class="ls-art-num">{{ sec.code }}</span>
                  <div>
                    <div class="ls-art-ititle">{{ sec.title }}</div>
                    <div class="ls-art-isub">{{ sec.text }}</div>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              class="ls-opt-btn"
              :aria-expanded="showOpt"
              @click="showOpt = !showOpt"
            >
              <span>Опция на основном чекапе: +70 000 ₽</span>
              <span class="ls-opt-chev" :class="{ open: showOpt }">▾</span>
            </button>
            <p v-if="showOpt" class="ls-opt-body">{{ benefit }}</p>

            <p class="ls-label">Выбрано</p>
            <div v-if="rows.length" class="ls-chips">
              <span v-for="row in rows" :key="row.label" class="ls-chip">
                <span>{{ row.label }}:</span>
                <b>{{ row.value }}</b>
              </span>
            </div>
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
  max-width: 500px;
  max-height: 92dvh;
  overflow: auto;
  background: var(--light-field);
  border-top: 1px solid var(--light-line);
  border-top-left-radius: 18px;
  border-top-right-radius: 18px;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  transition: transform 0.25s ease;
}
.ls-head { position: sticky; top: 0; z-index: 2; background: var(--light-field); padding: 10px 20px 12px; }
.ls-grip { width: 44px; height: 5px; border-radius: 3px; background: var(--light-quiet); margin: 2px auto 12px; }
.ls-bar { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.ls-bar h2 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.15; }
.ls-sub { margin: 3px 0 0; font-size: 12.5px; font-weight: 600; color: var(--light-muted); font-variant-numeric: tabular-nums; }
.ls-x {
  flex: none;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--light-ink);
  cursor: pointer;
}
.ls-x svg {
  width: 32px;
  height: 32px;
  display: block;
  margin: 0 auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
}
.ls-body { padding: 2px 20px 28px; display: grid; gap: 12px; }
.ls-hero {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ls-sum { margin: 0; font-size: 32px; font-weight: 700; line-height: 1.05; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.ls-badges { display: flex; flex-wrap: wrap; gap: 6px; }
.ls-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--light-plate);
  font-size: 12px;
  font-weight: 700;
}
.ls-table { display: grid; gap: 8px; }
.ls-trow {
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  border-radius: 14px;
  padding: 11px 13px;
  display: grid;
  gap: 5px;
}
.ls-trow.current {
  border-color: var(--light-ink);
}
.ls-ttop {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ls-tstep { font-size: 14px; font-weight: 700; }
.ls-tpills { display: flex; align-items: center; gap: 6px; flex: none; }
.ls-tterm {
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--light-plate);
  font-size: 12px;
  font-weight: 600;
  color: var(--light-muted);
}
.ls-tfee {
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--light-plate);
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.ls-trow.current .ls-tfee {
  background: var(--light-ink);
  color: var(--light-on-ink);
}
.ls-ttext { margin: 0; font-size: 13.5px; line-height: 1.38; color: var(--light-ink); }
.ls-ttag { font-size: 11.5px; font-weight: 600; color: var(--light-muted); }

.ls-art {
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  border-radius: 14px;
  padding: 12px 14px;
  display: grid;
  gap: 10px;
}
.ls-art-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--light-line);
}
.ls-art-kicker {
  display: block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--light-quiet);
}
.ls-art-title { display: block; font-size: 15px; font-weight: 700; }
.ls-art-code {
  padding: 4px 9px;
  border-radius: 999px;
  background: var(--light-plate);
  font-size: 11.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  flex: none;
}
.ls-art-list { display: grid; gap: 8px; }
.ls-art-item { display: grid; grid-template-columns: 24px 1fr; gap: 8px; align-items: start; }
.ls-art-num { font-size: 11.5px; font-weight: 700; color: var(--light-quiet); font-variant-numeric: tabular-nums; padding-top: 2px; }
.ls-art-ititle { font-size: 13px; font-weight: 700; line-height: 1.3; }
.ls-art-isub { font-size: 12px; color: var(--light-muted); line-height: 1.35; }

.ls-opt-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 13px;
  border-radius: 12px;
  border: 1px solid var(--light-line);
  background: var(--light-paper);
  color: var(--light-ink);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}
.ls-opt-chev { transition: transform 0.16s ease; }
.ls-opt-chev.open { transform: rotate(180deg); }
.ls-opt-body {
  margin: -6px 0 0;
  padding: 10px 13px;
  border-radius: 12px;
  background: var(--light-plate);
  font-size: 13px;
  line-height: 1.4;
}

.ls-label { margin: 4px 0 0; font-size: 11px; font-weight: 700; color: var(--light-quiet); text-transform: uppercase; letter-spacing: 0.08em; }
.ls-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.ls-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  font-size: 12.5px;
  color: var(--light-muted);
}
.ls-chip b { color: var(--light-ink); font-weight: 700; }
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
