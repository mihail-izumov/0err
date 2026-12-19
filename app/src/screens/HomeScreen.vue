<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import type { ComponentPublicInstance } from 'vue'
import CheckAndBuy from '../components/CheckAndBuy.vue'
import CheckupsNonstop from '../components/CheckupsNonstop.vue'
import HomeLandMore from '../components/HomeLandMore.vue'
import HomeReels from '../components/HomeReels.vue'
import HomeReadout from '../components/HomeReadout.vue'
import HonestMark from '../components/HonestMark.vue'
import Transparent from '../presale/Transparent.vue'
import InviteSheet from '../invite/InviteSheet.vue'
import { readPartner } from '../invite/partner'
import type { InvitePartner } from '../invite/content'

const invitePartner = shallowRef<InvitePartner | null>(null)

const heroEl = ref<HTMLElement | null>(null)
const scrollTarget = ref<HTMLElement | null>(null)
const transparentRef = ref<ComponentPublicInstance | null>(null)
const transparentEl = computed(() => {
  const el = transparentRef.value?.$el
  return el instanceof HTMLElement ? el : null
})

const tipOpen = ref(false)
const tipWrapEl = ref<HTMLElement | null>(null)

const MONTHS_SHORT = [
  'янв.',
  'февр.',
  'мар.',
  'апр.',
  'мая',
  'июн.',
  'июл.',
  'авг.',
  'сент.',
  'окт.',
  'нояб.',
  'дек.',
]
const WEEKDAYS_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']

function isRuHoliday(d: Date): boolean {
  const y = d.getFullYear()
  const m = d.getMonth() + 1
  const day = d.getDate()
  if (y === 2026 && m === 12 && day === 31) return true
  if (y === 2027 && m === 1 && day >= 1 && day <= 10) return true
  if (m === 2 && day === 23) return true
  if (m === 3 && day === 8) return true
  if (m === 5 && (day === 1 || day === 9)) return true
  if (m === 6 && day === 12) return true
  if (m === 11 && day === 4) return true
  return false
}

function isBusinessDay(d: Date): boolean {
  const dow = d.getDay()
  if (dow === 0 || dow === 6) return false
  return !isRuHoliday(d)
}

function addBusinessDays(start: Date, days: number): Date {
  const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate())
  let left = days
  while (left > 0) {
    cur.setDate(cur.getDate() + 1)
    if (isBusinessDay(cur)) left -= 1
  }
  return cur
}

function formatShortDate(d: Date): string {
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}, ${WEEKDAYS_SHORT[d.getDay()]}`
}

const slaEstimate = computed(() => {
  const now = new Date()
  const processDate = addBusinessDays(now, 1)
  const telemostDate = addBusinessDays(now, 3)
  return {
    todayLabel: formatShortDate(now),
    processLabel: formatShortDate(processDate),
    telemostLabel: formatShortDate(telemostDate),
  }
})

function toggleTip(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  tipOpen.value = !tipOpen.value
}

function onDocClick(e: MouseEvent) {
  if (!tipOpen.value) return
  const target = e.target
  if (target instanceof Node && tipWrapEl.value && !tipWrapEl.value.contains(target)) {
    tipOpen.value = false
  }
}

function onDocKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && tipOpen.value) {
    tipOpen.value = false
  }
}

onMounted(() => {
  invitePartner.value = readPartner()
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onDocKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onDocKeydown)
})
</script>

<template>
  <div class="home-page">
    <Transition name="mp-fade">
      <div
        v-if="tipOpen"
        class="mp-backdrop"
        aria-hidden="true"
        @click="tipOpen = false"
      />
    </Transition>
    <main ref="heroEl" class="home">
      <header class="lead">
        <div class="lead-copy">
          <HonestMark class="hero-mark" />
          <h1>
            <span class="desk">Аналитика</span>
            <span class="desk">бизнеса по</span>
            <span class="desk">доступной</span>
            <span class="desk">цене</span>
            <span class="mob">Аналитика бизнеса</span>
            <span class="mob">по доступной цене</span>
          </h1>
          <div class="mp-notice">
            <a href="/apply#masterplan" class="mp-pill">
              <span class="mp-title">Мастерплан 2027</span>
              <span class="mp-btn">
                <span>Чекап</span>
                <svg
                  xmlns="http://w3.org"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="lucide lucide-forward"
                  aria-hidden="true"
                >
                  <path d="m15 17 5-5-5-5" />
                  <path d="M4 18v-2a4 4 0 0 1 4-4h12" />
                </svg>
              </span>
            </a>
            <div ref="tipWrapEl" class="mp-meta" :class="{ 'is-open': tipOpen }">
              <span class="mp-peak">
                <svg
                  xmlns="http://w3.org"
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="lucide lucide-zap"
                  aria-hidden="true"
                >
                  <path
                    d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z"
                  />
                </svg>
                <span>Пик заявок</span>
              </span>
              <span class="mp-term">
                <span>Срок обработки:</span>
                <button
                  type="button"
                  class="mp-days-btn"
                  :aria-expanded="tipOpen"
                  aria-controls="mp-sla-tooltip"
                  @click="toggleTip"
                >
                  3 дня
                </button>
              </span>
              <div
                v-if="tipOpen"
                id="mp-sla-tooltip"
                role="tooltip"
                class="mp-tooltip"
              >
                <div class="mp-tip-head">
                  <span>При отправке</span>
                  <span class="mp-tip-pill">сегодня</span>
                  <span class="mp-nowrap">({{ slaEstimate.todayLabel }}):</span>
                </div>
                <div class="mp-tip-rows">
                  <div class="mp-tip-row">
                    <span class="mp-tip-label">обработка запроса</span>
                    <strong class="mp-nowrap">{{ slaEstimate.processLabel }}</strong>
                  </div>
                  <div class="mp-tip-row">
                    <span class="mp-tip-label">телемост</span>
                    <strong class="mp-nowrap">до {{ slaEstimate.telemostLabel }}</strong>
                  </div>
                </div>
                <div class="mp-tip-note">
                  <span>Базовый SLA:</span>
                  <span class="mp-tip-pill">2 раб. дн.</span>
                  <span class="mp-tip-pill">+1 день</span>
                  <span>в период пиков.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <HomeLandMore
          class="home-land-more"
          :hero="heroEl"
          :target="scrollTarget"
          :land-end="transparentEl"
        />
      </header>
      <HomeReadout />
    </main>
    <div id="home-more-land" ref="scrollTarget" class="home-more-land" aria-hidden="true" />
    <CheckAndBuy />
    <HomeReels />
    <CheckupsNonstop id="checkups-nonstop" />
    <Transparent ref="transparentRef" />
    <InviteSheet v-if="invitePartner" :partner="invitePartner" />
  </div>
</template>

<style scoped>
.home-page {
  display: flex;
  flex-direction: column;
  flex: 1;
  width: 100%;
  background: var(--light-field);
}
.mp-backdrop {
  position: fixed;
  inset: 0;
  z-index: 40;
  background: rgba(235, 241, 229, 0.42);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
}
.mp-fade-enter-active,
.mp-fade-leave-active {
  transition: opacity 0.18s ease;
}
.mp-fade-enter-from,
.mp-fade-leave-to {
  opacity: 0;
}
/* Якорь «Больше»: выше «Проверено.», отступ под стики-пилюлю (~12px + капсула). */
.home-more-land {
  height: 0;
  scroll-margin-top: 96px;
}
.home-page :deep(.lx) {
  padding-bottom: 72px;
}
.home {
  flex: 1;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0;
  padding: 8px 16px 12px;
  background: var(--light-field);
  min-height: 0;
  box-sizing: border-box;
}
.lead {
  width: 100%;
  min-width: 0;
  text-align: center;
  margin: 0 0 2px;
}
/* Кегль заголовка. Контейнер не на .lead: в Safari container-type
   становится содержащим блоком для position:fixed, и «Больше» липнет к «цене». */
.lead-copy {
  container-type: inline-size;
  width: 100%;
  min-width: 0;
}
.lead h1 {
  margin: 0 auto;
  max-width: 100%;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-weight: 700;
  font-size: clamp(28px, 8.2vw, 64px);
  font-size: clamp(28px, 18.5cqi, 64px);
  letter-spacing: -0.03em;
  line-height: 1.05;
  text-wrap: balance;
  color: var(--light-ink);
}
.lead h1 span {
  display: block;
  max-width: 100%;
  margin-top: 6px;
  font-size: inherit;
  font-weight: 700;
  letter-spacing: -0.03em;
  text-wrap: pretty;
  overflow-wrap: break-word;
}
.lead h1 span:first-child {
  margin-top: 0;
}
.lead h1 span.mob {
  display: none;
}
.hero-mark {
  display: none;
}

/* Инвертированный системный анонс Мастерплан 2027 · Чекап и телеметрия срока */
.mp-notice {
  display: inline-flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  margin-top: 18px;
  max-width: 100%;
}
.mp-pill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 5px 5px 5px 15px;
  border-radius: 999px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  text-decoration: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}
.mp-pill:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}
.mp-pill:active {
  transform: translateY(0);
}
.mp-title {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.2;
  color: var(--light-on-ink);
  white-space: nowrap;
}
.mp-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 999px;
  background: #ffffff;
  color: var(--light-ink);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1;
  white-space: nowrap;
}
.mp-btn svg {
  flex: none;
}
.mp-meta {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  line-height: 1.2;
  color: var(--light-muted);
}
.mp-meta.is-open {
  z-index: 41;
}
.mp-peak {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 7px;
  border-radius: 6px;
  background: var(--light-plate);
  color: var(--light-ink);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1;
  white-space: nowrap;
}
.mp-peak svg {
  flex: none;
  color: var(--light-ink);
}
.mp-term {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  letter-spacing: -0.01em;
  white-space: nowrap;
}
.mp-days-btn {
  appearance: none;
  border: 0;
  outline: none;
  background: transparent;
  padding: 1px 0;
  margin: 0;
  font: inherit;
  font-weight: 600;
  color: var(--light-ink);
  border-bottom: 1px dashed var(--light-ink);
  cursor: pointer;
  line-height: 1.1;
  -webkit-tap-highlight-color: transparent;
  transition: opacity 0.15s ease, background-color 0.15s ease;
}
.mp-days-btn:hover {
  opacity: 0.72;
}
.mp-days-btn:focus-visible {
  background: var(--light-plate);
  border-radius: 3px;
}
.mp-tooltip {
  position: absolute;
  top: calc(100% + 9px);
  right: 0;
  z-index: 42;
  width: min(296px, calc(100vw - 32px));
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  text-align: left;
  font-size: 12px;
  line-height: 1.4;
  letter-spacing: -0.01em;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.22);
}
.mp-tooltip::before {
  content: '';
  position: absolute;
  top: -5px;
  right: 13px;
  width: 10px;
  height: 10px;
  background: var(--light-ink);
  transform: rotate(45deg);
  border-radius: 2px 0 0 0;
}
.mp-nowrap {
  white-space: nowrap;
}
.mp-tip-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  font-weight: 500;
  color: #ffffff;
}
.mp-tip-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.15;
  white-space: nowrap;
}
.mp-tip-rows {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 8px;
}
.mp-tip-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}
.mp-tip-label {
  color: rgba(255, 255, 255, 0.58);
}
.mp-tip-row strong {
  font-weight: 600;
  color: #ffffff;
}
.mp-tip-note {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin-top: 9px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 11px;
  line-height: 1.35;
  color: rgba(255, 255, 255, 0.72);
}

@media (max-width: 999px) {
  .home {
    height: calc(100dvh - 72px);
    min-height: calc(100dvh - 72px);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: stretch;
    padding: 0 16px calc(12px + env(safe-area-inset-bottom));
  }
  .lead {
    margin: auto 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .lead-copy {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .hero-mark {
    display: block;
    width: 44px;
    height: 44px;
    flex: none;
    margin: 0 0 16px;
    color: var(--light-ink);
  }
  .lead h1 {
    max-width: 300px;
    margin: 0;
    text-align: center;
    font-size: clamp(26px, 7.5vw, 32px);
    line-height: 1.15;
    letter-spacing: -0.02em;
  }
  .lead h1 span {
    margin-top: 0;
    letter-spacing: -0.02em;
  }
  .lead h1 span.desk {
    display: none;
  }
  .lead h1 span.mob {
    display: block;
  }
  .lead :deep(.home-land-more) {
    display: none !important;
  }
  .home :deep(.readout) {
    width: 100%;
  }
  .home :deep(.card) {
    margin-bottom: 0;
  }
  .home :deep(.scene) {
    display: none;
  }
}
@media (min-width: 700px) and (max-width: 999px) {
  .lead h1 {
    max-width: 560px;
    font-size: clamp(40px, 5.2vw, 52px);
  }
}
@media (min-width: 901px) and (max-width: 999px) {
  .home {
    height: calc(100dvh - 78px);
    min-height: calc(100dvh - 78px);
  }
}
@media (min-width: 1000px) {
  .home {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: center;
    column-gap: 40px;
    width: 100%;
    max-width: 960px;
    margin-inline: auto;
    min-height: calc(100dvh - 72px);
    padding: 12px 16px 48px;
  }
  .lead {
    text-align: left;
    margin: 0;
  }
  .lead-copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  .mp-notice {
    order: -1;
    margin-top: 0;
    margin-bottom: 22px;
  }
  .mp-tooltip {
    right: auto;
    left: 0;
    width: 316px;
  }
  .mp-tooltip::before {
    right: auto;
    left: 215px;
  }
  .lead h1 {
    margin: 0;
    max-width: none;
    text-align: left;
  }
  .home :deep(.readout) {
    width: 100%;
    max-width: 640px;
    justify-self: end;
    display: flex;
    flex-direction: column;
    align-items: stretch;
  }
  .home :deep(.scene) {
    order: -1;
  }
  .home :deep(.card) {
    margin-top: 12px;
  }
}
</style>
