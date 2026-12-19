<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import type { IntentId } from '../../shared/apply-request'
import {
  BENEFIT,
  breakdownRows,
  formatDeliveryDate,
  formatTermRange,
  PACK_SUBTITLE,
  PACK_SUBTITLE_NOTE,
  PACK_TITLE,
  PACK_VAT,
} from './model'

const props = defineProps<{
  open: boolean
  items: { label: string; value: string }[]
  ticketId: string
  intent?: IntentId | ''
}>()

const emit = defineEmits<{
  close: []
}>()

const scrolled = ref(false)
const bodyRef = ref<HTMLElement | null>(null)
const sheetRef = ref<HTMLElement | null>(null)
const showDeliveryDate = reactive<Record<string, boolean>>({})
let prevFocus: HTMLElement | null = null

const steps = computed(() => breakdownRows(props.intent ?? ''))

function toggleTerm(step: string) {
  showDeliveryDate[step] = !showDeliveryDate[step]
}

function onBodyScroll() {
  const el = bodyRef.value
  if (!el) return
  scrolled.value = el.scrollTop > 8
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) {
    event.preventDefault()
    emit('close')
  }
}

function lockBackgroundScroll(lock: boolean) {
  if (typeof document === 'undefined') return
  if (lock) {
    document.documentElement.classList.add('sheet-lock')
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
  } else {
    document.documentElement.classList.remove('sheet-lock')
    document.documentElement.style.overflow = ''
    document.body.style.overflow = ''
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      prevFocus = document.activeElement as HTMLElement | null
      prevFocus?.blur()
      lockBackgroundScroll(true)
      window.addEventListener('keydown', onKey)
      requestAnimationFrame(() => sheetRef.value?.focus())
    } else {
      lockBackgroundScroll(false)
      window.removeEventListener('keydown', onKey)
      scrolled.value = false
      prevFocus?.focus({ preventScroll: true })
    }
  },
)

onBeforeUnmount(() => {
  lockBackgroundScroll(false)
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div class="scrim" :class="{ open }" aria-hidden="true" @click="emit('close')" />
  <aside
    ref="sheetRef"
    class="sheet"
    :class="{ open, 'is-scrolled': scrolled }"
    role="dialog"
    aria-modal="true"
    aria-labelledby="sheetTitle"
    tabindex="-1"
  >
    <div class="sheet-bar">
      <div class="sheet-grab" aria-hidden="true" />
      <div class="sheet-top">
        <span class="sheet-ticket">Талон {{ ticketId }}</span>
        <button class="sheet-x" type="button" aria-label="Закрыть" @click="emit('close')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
            <path d="M5.25 5.25l13.5 13.5M18.75 5.25l-13.5 13.5" />
          </svg>
        </button>
      </div>
    </div>

    <div ref="bodyRef" class="sheet-body" @scroll.passive="onBodyScroll">
      <div class="sheet-head">
        <div class="sheet-price-row">
          <div class="sheet-price">{{ PACK_TITLE }}</div>
          <div class="sheet-badges">
            <span class="sheet-badge">{{ PACK_VAT }}</span>
            <span class="sheet-badge is-accent">{{ PACK_SUBTITLE_NOTE }}</span>
          </div>
        </div>
        <p class="sheet-kicker" id="sheetTitle">{{ PACK_SUBTITLE }}</p>
      </div>

      <div v-if="items.length" class="sheet-picked is-top">
        <p class="sheet-sec-label">Выбрано по запросу</p>
        <div class="sheet-chips">
          <span v-for="item in items" :key="item.label" class="sheet-chip">
            <span class="sheet-chip-k">{{ item.label }}</span>
            <span class="sheet-chip-v">{{ item.value }}</span>
          </span>
        </div>
      </div>

      <p class="sheet-sec-label">Маршрут и порядок расчётов</p>
      <div class="sheet-steps">
        <div v-for="(row, idx) in steps" :key="row.step" class="sheet-step" :class="{ 'is-now': idx === 0 }">
          <div class="sheet-step-top">
            <span class="sheet-step-name">{{ row.step }}</span>
            <span class="sheet-step-sum">{{ row.sum }}</span>
          </div>
          <p class="sheet-step-text">{{ row.text }}</p>
          <div class="sheet-step-foot">
            <button
              v-if="row.businessDays"
              class="sheet-step-term is-toggle"
              type="button"
              :aria-pressed="Boolean(showDeliveryDate[row.step])"
              :aria-label="showDeliveryDate[row.step] ? 'Показать срок в рабочих днях' : 'Рассчитать дату отгрузки'"
              @click="toggleTerm(row.step)"
            >
              <svg
                class="sheet-term-icon"
                :class="{ 'is-flipped': showDeliveryDate[row.step] }"
                xmlns="http://w3.org"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
              <span>
                {{
                  showDeliveryDate[row.step]
                    ? formatDeliveryDate(row.businessDays)
                    : formatTermRange(row.businessDays, row.minBusinessDays)
                }}
              </span>
            </button>
            <span v-else class="sheet-step-term">{{ row.term }}</span>
            <span v-if="row.tag" class="sheet-step-tag" :class="{ 'is-now': idx === 0 }">{{ row.tag }}</span>
          </div>
        </div>
      </div>

      <details class="sheet-opt">
        <summary>
          <span class="sheet-opt-main">
            <span class="sheet-opt-title">Буткемп с ведущим экспертом</span>
            <span class="sheet-opt-hint">Дополнительная опция</span>
          </span>
          <span class="sheet-opt-right">
            <span class="sheet-opt-price">+70 000 ₽</span>
            <svg class="sheet-opt-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M4 6l4 4 4-4" />
            </svg>
          </span>
        </summary>
        <p>{{ BENEFIT }}</p>
      </details>

      <button class="sheet-ok" type="button" @click="emit('close')">Понятно</button>
    </div>
  </aside>
</template>

<style scoped>
.scrim {
  position: fixed;
  inset: 0;
  background: rgba(17, 17, 15, 0.42);
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.25s ease, visibility 0.25s ease;
  z-index: 40;
}

.scrim.open {
  opacity: 1;
  visibility: visible;
}

.sheet {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  max-height: 88dvh;
  background: var(--light-paper);
  color: var(--light-ink);
  border-radius: 24px 24px 0 0;
  box-shadow: 0 -20px 60px rgba(17, 17, 15, 0.22);
  transform: translateY(104%);
  transition: transform 0.34s cubic-bezier(0.2, 0.9, 0.2, 1);
  z-index: 50;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  outline: none;
}

.sheet.open {
  transform: translateY(0);
}

.sheet-bar {
  position: relative;
  z-index: 2;
  background: var(--light-paper);
  padding: 10px 22px 10px;
  flex: none;
  transition: box-shadow 0.2s ease;
}

.sheet.is-scrolled .sheet-bar {
  box-shadow: 0 6px 18px rgba(20, 24, 16, 0.06);
}

.sheet-grab {
  width: 36px;
  height: 4px;
  border-radius: 99px;
  background: rgba(17, 17, 15, 0.16);
  margin: 0 auto 10px;
}

.sheet-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 36px;
}

.sheet-ticket {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.sheet-x {
  width: 36px;
  height: 36px;
  border: 0;
  background: transparent;
  color: var(--light-ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: none;
  padding: 0;
  margin-right: -6px;
  opacity: 0.82;
  transition: opacity 0.16s ease;
}

.sheet-x:hover {
  opacity: 1;
}

.sheet-x svg {
  width: 22px;
  height: 22px;
}

.sheet-head {
  margin-bottom: 18px;
}

.sheet-price-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.sheet-kicker {
  margin: 6px 0 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--light-muted);
}

.sheet-price {
  font-size: 30px;
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.05;
  font-variant-numeric: tabular-nums;
}

.sheet-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.sheet-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  color: var(--light-muted);
  background: var(--light-plate);
}

.sheet-badge.is-accent {
  color: var(--light-ink);
  font-weight: 600;
  background: var(--light-field);
}

.sheet-body {
  padding: 4px 22px calc(24px + env(safe-area-inset-bottom));
  overflow-y: auto;
  overscroll-behavior: contain;
}

.sheet-sec-label {
  margin: 0 0 10px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--light-quiet);
}

.sheet-picked.is-top {
  padding-bottom: 16px;
  margin-bottom: 16px;
}

.sheet-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.sheet-chip {
  display: inline-flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 5px 6px;
  padding: 7px 11px;
  border-radius: 11px;
  background: var(--light-plate);
  font-size: 12px;
  line-height: 1.35;
  max-width: 100%;
}

.sheet-chip-k {
  color: var(--light-muted);
  white-space: nowrap;
}

.sheet-chip-v {
  color: var(--light-ink);
  font-weight: 600;
  overflow-wrap: break-word;
}

.sheet-steps {
  display: grid;
  gap: 10px;
}

.sheet-step {
  padding: 14px 16px;
  border-radius: 16px;
  background: var(--light-plate);
}

.sheet-step.is-now {
  background: var(--light-field);
  box-shadow: none;
}

.sheet-step-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.sheet-step-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--light-ink);
}

.sheet-step-sum {
  font-size: 15px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.sheet-step-text {
  margin: 5px 0 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--light-muted);
}

.sheet-step-foot {
  margin-top: 9px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sheet-step-term {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(20, 24, 16, 0.06);
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  color: var(--light-ink);
}

.sheet-step.is-now .sheet-step-term {
  background: #ffffff;
}

.sheet-step-term.is-toggle {
  border: 0;
  cursor: pointer;
  transition: background 0.16s ease;
}

.sheet-step-term.is-toggle:hover {
  background: rgba(20, 24, 16, 0.1);
}

.sheet-term-icon {
  color: var(--light-muted);
  flex: none;
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.sheet-term-icon.is-flipped {
  transform: rotate(180deg);
}

.sheet-step-tag {
  font-size: 11px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(20, 24, 16, 0.06);
  color: var(--light-muted);
}

.sheet-step-tag.is-now {
  background: var(--light-ink);
  color: var(--light-on-ink);
}

.sheet-opt {
  margin-top: 12px;
  border-radius: 16px;
  background: var(--light-plate);
  padding: 14px 16px;
}

.sheet-opt summary {
  list-style: none;
  cursor: pointer;
  color: var(--light-ink);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.sheet-opt summary::-webkit-details-marker {
  display: none;
}

.sheet-opt-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.sheet-opt-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--light-ink);
}

.sheet-opt-hint {
  font-size: 11px;
  color: var(--light-quiet);
}

.sheet-opt-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

.sheet-opt-price {
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  background: #ffffff;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.sheet-opt-chev {
  width: 15px;
  height: 15px;
  color: var(--light-muted);
  transition: transform 0.2s ease;
}

.sheet-opt[open] .sheet-opt-chev {
  transform: rotate(180deg);
}

.sheet-opt p {
  margin: 10px 0 0;
  padding-top: 10px;
  font-size: 13px;
  line-height: 1.45;
  color: var(--light-muted);
}

.sheet-ok {
  margin-top: 16px;
  width: 100%;
  min-height: 50px;
  border-radius: 999px;
  border: 0;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font: inherit;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
}

@media (min-width: 720px) {
  .sheet {
    left: 50%;
    right: auto;
    bottom: 24px;
    width: min(560px, calc(100vw - 48px));
    max-height: 84dvh;
    border-radius: 24px;
    transform: translate(-50%, 24px);
    opacity: 0;
    visibility: hidden;
    transition: transform 0.25s ease, opacity 0.2s ease, visibility 0.2s ease;
  }

  .sheet.open {
    transform: translate(-50%, 0);
    opacity: 1;
    visibility: visible;
  }

  .sheet-grab {
    display: none;
  }

  .sheet-bar {
    padding: 16px 22px 10px;
  }
}
</style>
