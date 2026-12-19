<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  CARD_ARTIFACT_SECTIONS,
  CHANNELS,
  CHECKS,
  DEALS,
  formatDeliveryDate,
  formatPhone,
  generateTicketMeta,
  hasParamsStep,
  hasRoleField,
  innDigits,
  isInnValid,
  letterHref,
  METHOD_PROTOCOLS,
  PACK_SUBTITLE,
  PACK_TITLE,
  PAYMENT_METHODS,
  PREMISES,
  REASSURANCE_ITEMS,
  RETRO_FRAMEWORK,
  ROLES,
  scenarioContent,
  stepTitle,
  summaryItems,
  contactError,
  type Channel,
  type MethodId,
  type PaymentMethod,
  type ScopeCard,
} from './model'
import { formatApplyHash, type IntentId } from '../../shared/apply-request'
import { trackMarketName, writeMarketChoice, type TrackMarketId } from '../../shared/market-choice'
import { TRACK_MARKETS } from '../../shared/track-markets'
import Transparent from '../../presale/Transparent.vue'
import IntakeSheet from './IntakeSheet.vue'
import { postApplication } from './sheet'
import { captureRefFromSearch, readPartnerRef } from '../../invite/partner-ref'

const route = useRoute()
const router = useRouter()

const ticketMeta = generateTicketMeta()
const ticketId = ticketMeta.id
const ticketTimestamp = ticketMeta.timestamp

const intent = ref<IntentId | ''>('masterplan')
const rubles = ref<number | null>(null)
const marketNiche = ref<TrackMarketId | ''>('')

const step = ref<1 | 2 | 3>(1)
const dealOpen = ref(false)
const marketOpen = ref(false)
const dealBoxRef = ref<HTMLElement | null>(null)
const marketBoxRef = ref<HTMLElement | null>(null)
const sheetOpen = ref(false)
const activeScopeCard = ref<ScopeCard | null>(null)
const activeMethodId = ref<MethodId | null>(null)
const showCardDeliveryDate = reactive<Record<string, boolean>>({})

const premises = ref<string>(PREMISES[0])
const checks = reactive<Record<string, boolean>>({})
const link = ref('')
const goal = ref('')
const limits = reactive<Record<string, boolean>>({})
const growthLink = ref('')

const taskNote = ref('')

const name = ref('')
const role = ref<string>(ROLES[0])
const channel = ref<Channel>('MAX')
const phone = ref('')
const email = ref('')
const paymentMethod = ref<PaymentMethod>('card')
const inn = ref('')
const consent = ref(false)
const tried = ref(false)
const sending = ref(false)
const sendErr = ref('')
const sent = ref(false)
const mailFallback = ref(false)

function openScopeModal(card: ScopeCard) {
  activeMethodId.value = null
  activeScopeCard.value = card
}

function closeScopeModal() {
  activeMethodId.value = null
  activeScopeCard.value = null
}

function toggleMethod(id: MethodId) {
  activeMethodId.value = activeMethodId.value === id ? null : id
}

function toggleCardTerm(code: string) {
  showCardDeliveryDate[code] = !showCardDeliveryDate[code]
}

const activeMethod = computed(() =>
  activeMethodId.value ? METHOD_PROTOCOLS[activeMethodId.value] : null,
)

function parseHashFromLocation(): {
  intent: IntentId | ''
  rubles: number | null
  niche: TrackMarketId | ''
} {
  const hash = typeof window !== 'undefined' ? window.location.hash : route.hash
  const search = typeof window !== 'undefined' ? window.location.search : ''
  const params = new URLSearchParams(search)
  const rawHash = hash.replace(/^#/, '').trim().toLowerCase()
  const parts = rawHash ? rawHash.split('/') : []

  let parsedIntent: IntentId | '' = ''
  const rawMode = (params.get('mode') || params.get('scenario') || params.get('intent') || '')
    .trim()
    .toLowerCase()
  const intentCandidates = [...parts, rawMode]
  for (const cand of intentCandidates) {
    if (cand === 'sell' || cand === 'buy' || cand === 'boost' || cand === 'masterplan') {
      parsedIntent = cand
      break
    }
    if (cand === 'retro' || cand === 'retro-checkup' || cand === 'retro2026' || cand === 'retro2027') {
      parsedIntent = 'masterplan'
      break
    }
  }

  let parsedRubles: number | null = null
  const amountParam = params.get('amount')
  if (amountParam) {
    const clean = amountParam.trim().replace(/[\s\u00a0]/g, '').replace(',', '.')
    if (/^\d+(\.\d+)?$/.test(clean)) {
      const val = Number(clean)
      if (Number.isFinite(val) && val > 0) {
        parsedRubles = clean.includes('.') ? Math.round(val * 1_000_000) : Math.round(val)
      }
    }
  }
  if (!parsedRubles) {
    for (const part of parts) {
      if (/^\d+$/.test(part)) {
        const val = Number(part)
        if (val > 0) {
          parsedRubles = val
          break
        }
      }
    }
  }

  let parsedNiche: TrackMarketId | '' = ''
  const marketIds = new Set<string>(TRACK_MARKETS.map((m) => m.id))
  for (const part of parts) {
    if (marketIds.has(part)) {
      parsedNiche = part as TrackMarketId
      break
    }
  }

  return { intent: parsedIntent, rubles: parsedRubles, niche: parsedNiche }
}

function syncFromRoute() {
  const parsed = parseHashFromLocation()
  intent.value = parsed.intent || 'masterplan'
  rubles.value = parsed.rubles
  marketNiche.value = parsed.niche
}

function syncUrl() {
  const hash = formatApplyHash(
    intent.value,
    marketNiche.value ? 'logistics' : 'any',
    rubles.value,
    marketNiche.value || null,
  )
  router.replace({ path: '/apply', hash })
}

onMounted(() => {
  captureRefFromSearch()
  syncFromRoute()
  window.addEventListener('hashchange', syncFromRoute)
  window.addEventListener('keydown', onWindowKeydown)
  document.addEventListener('pointerdown', onDocumentPointerDown)
})

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', syncFromRoute)
  window.removeEventListener('keydown', onWindowKeydown)
  document.removeEventListener('pointerdown', onDocumentPointerDown)
})

watch(() => route.hash, syncFromRoute)

function onWindowKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    if (activeScopeCard.value) {
      closeScopeModal()
      return
    }
    dealOpen.value = false
    marketOpen.value = false
  }
}

function onDocumentPointerDown(event: PointerEvent) {
  const target = event.target as Node | null
  if (!target) return
  if (dealOpen.value && dealBoxRef.value && !dealBoxRef.value.contains(target)) {
    dealOpen.value = false
  }
  if (marketOpen.value && marketBoxRef.value && !marketBoxRef.value.contains(target)) {
    marketOpen.value = false
  }
}

const currentDealLabel = computed(() => {
  const found = DEALS.find((item) => item.id === intent.value)
  return found ? found.name : 'Мастерплан 2027'
})

const currentMarketLabel = computed(() => {
  if (!marketNiche.value) return 'Все рынки'
  return trackMarketName(marketNiche.value) || 'Все рынки'
})

const content = computed(() => scenarioContent(intent.value))

const moduleRows = computed(() =>
  content.value.take.map((takeCard, idx) => ({
    index: idx,
    take: takeCard,
    deliver: content.value.deliver[idx] ?? null,
  })),
)

const needsParamsStep = computed(() => hasParamsStep(intent.value))
const showRoleSelector = computed(() => hasRoleField(intent.value))
const totalSteps = computed(() => (needsParamsStep.value ? 3 : 2))
const isContactStep = computed(() => step.value === totalSteps.value)

const effectiveRole = computed(() =>
  showRoleSelector.value ? role.value : 'Собственник / Партнер',
)

const offerTitle = computed(() =>
  intent.value === 'sell' ? 'Оферта предпродажного чекапа' : 'Оферта на проведение чекапа',
)

const offerAccusative = computed(() =>
  intent.value === 'sell' ? 'Оферту предпродажного чекапа' : 'Оферту на проведение чекапа',
)

const pickedChecks = computed(() => CHECKS.filter((item) => checks[item]))

const summary = computed(() =>
  summaryItems({
    intent: intent.value,
    rubles: rubles.value,
    format: currentMarketLabel.value,
    premises: premises.value,
    checks: pickedChecks.value,
    link: link.value,
    goal: goal.value,
    limits: [],
    growthLink: growthLink.value,
    taskNote: taskNote.value,
    paymentMethod: paymentMethod.value,
  }),
)

const error = computed(() =>
  contactError({
    name: name.value,
    role: effectiveRole.value,
    phone: phone.value,
    email: email.value,
    consent: consent.value,
    paymentMethod: paymentMethod.value,
    inn: inn.value,
    requireRole: showRoleSelector.value,
  }),
)

const innClean = computed(() => innDigits(inn.value))
const innStatus = computed(() => {
  if (paymentMethod.value !== 'invoice') return ''
  if (!innClean.value) return ''
  if (innClean.value.length < 10) return `Введено ${innClean.value.length} из 10 или 12 цифр`
  if (innClean.value.length === 11) return 'Для ИП нужно 12 цифр ИНН'
  return isInnValid(innClean.value) ? 'ИНН проверен' : 'Проверьте контрольную цифру ИНН'
})

function selectDeal(id: IntentId) {
  intent.value = id
  dealOpen.value = false
  if (!hasParamsStep(id) && step.value === 2) {
    step.value = 1
  }
  syncUrl()
}

function selectMarket(id: TrackMarketId | '') {
  marketNiche.value = id
  marketOpen.value = false
  writeMarketChoice(id)
  syncUrl()
}

function onPhoneInput(event: Event) {
  const input = event.target as HTMLInputElement
  phone.value = formatPhone(input.value)
}

function onInnInput(event: Event) {
  const input = event.target as HTMLInputElement
  inn.value = innDigits(input.value)
}

function goNext() {
  if (step.value === 1) {
    step.value = needsParamsStep.value ? 2 : 2
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  if (step.value === 2 && needsParamsStep.value) {
    step.value = 3
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function goBack() {
  if (step.value > 1) {
    step.value = (step.value - 1) as 1 | 2
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

async function submit() {
  tried.value = true
  sendErr.value = ''
  if (error.value) return

  sending.value = true
  const partnerRef = readPartnerRef()
  const extraRows: { label: string; value: string }[] = [
    { label: 'Талон', value: `${ticketId} (${ticketTimestamp})` },
    { label: 'Имя', value: name.value.trim() },
    { label: 'Роль', value: effectiveRole.value },
    { label: 'Канал связи', value: channel.value },
    { label: 'Телефон', value: phone.value.trim() },
    { label: 'E-mail', value: email.value.trim() },
    {
      label: 'Оплата',
      value:
        paymentMethod.value === 'invoice'
          ? `Счёт для юрлица или ИП (ИНН ${innClean.value})`
          : 'Онлайн',
    },
  ]
  if (taskNote.value.trim()) {
    extraRows.push({ label: 'Задача', value: taskNote.value.trim() })
  }
  if (partnerRef) {
    extraRows.push({ label: 'Партнёр', value: partnerRef })
  }

  try {
    const result = await postApplication({
      intent: intent.value || 'masterplan',
      deal: currentDealLabel.value,
      rubles: rubles.value,
      market: marketNiche.value || 'any',
      format: currentMarketLabel.value,
      premises: intent.value === 'sell' ? premises.value : '',
      checks: intent.value === 'sell' ? [...pickedChecks.value] : [],
      link: intent.value === 'sell' ? link.value.trim() : '',
      goal: '',
      limits: [],
      growthLink: '',
      taskNote: taskNote.value.trim(),
      paymentMethod: paymentMethod.value,
      inn: paymentMethod.value === 'invoice' ? innClean.value : '',
      name: name.value.trim(),
      role: effectiveRole.value,
      channel: channel.value,
      phone: phone.value.trim(),
      email: email.value.trim(),
      ref: partnerRef,
      pageUrl: typeof window !== 'undefined' ? window.location.href : '/apply',
      summary: summary.value,
    })

    if (result.ok) {
      sent.value = true
      mailFallback.value = false
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (result.reason === 'no-endpoint') {
      mailFallback.value = true
      sent.value = true
      window.location.href = letterHref(
        summary.value,
        extraRows,
        `Запрос ${ticketId} — ${currentDealLabel.value}`,
      )
    } else {
      sendErr.value = 'Не удалось отправить заявку. Попробуйте ещё раз или напишите на почту.'
    }
  } catch {
    sendErr.value = 'Ошибка сети при отправке. Проверьте подключение и попробуйте снова.'
  } finally {
    sending.value = false
  }
}

function resetSent() {
  sent.value = false
  mailFallback.value = false
  step.value = 1
}
</script>

<template>
  <main class="apply-page">
    <div class="shell">
      <header class="topbar">
        <RouterLink class="brand" to="/" aria-label="На главную">
          <span class="brand-dot" aria-hidden="true" />
          <span class="brand-name">Честная цифра</span>
        </RouterLink>

        <RouterLink class="back-home" to="/">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10 3.5L5.5 8 10 12.5" />
          </svg>
          <span>На главную</span>
        </RouterLink>
      </header>

      <section v-if="sent" class="sent-card" aria-live="polite">
        <div class="sent-head">
          <span class="ticket-pill is-dark">{{ ticketId }}</span>
          <span class="ticket-pill">{{ ticketTimestamp }}</span>
        </div>
        <h1>{{ mailFallback ? 'Открыли почтовый клиент' : 'Заявка принята в работу' }}</h1>
        <p class="sent-lead">
          {{
            mailFallback
              ? 'Отправьте сформированное письмо — мы зафиксируем талон и свяжемся в выбранном канале.'
              : `Зафиксировали запрос № ${ticketId}. Ведущий аналитик свяжется с вами в ${channel} или по телефону, чтобы согласовать время 30-минутного телемоста.`
          }}
        </p>

        <div class="sent-summary">
          <div v-for="row in summary" :key="row.label" class="sent-row">
            <span class="sent-k">{{ row.label }}</span>
            <span class="sent-v">{{ row.value }}</span>
          </div>
          <div class="sent-row">
            <span class="sent-k">Оплата</span>
            <span class="sent-v">
              {{ paymentMethod === 'invoice' ? `Счёт для юрлица или ИП (ИНН ${innClean})` : 'Онлайн' }}
            </span>
          </div>
        </div>

        <div class="sent-actions">
          <RouterLink class="btn-primary" to="/">Вернуться на главную</RouterLink>
          <button class="btn-ghost" type="button" @click="resetSent">Изменить параметры</button>
        </div>
      </section>

      <template v-else>
        <section class="hero">
          <div class="hero-top">
            <div class="hero-copy">
              <h1 class="hero-title">Проверить цифры</h1>
              <div class="ticket-strip" aria-label="Статус талона">
                <span class="ticket-pill is-dark">{{ ticketId }}</span>
                <span class="ticket-pill">{{ ticketTimestamp }}</span>
                <span class="ticket-pill">Слот открыт</span>
              </div>
              <p class="hero-sub">
                Выберите сценарий и рынок — сразу покажем, какие данные заберём на входе и какие модули доставим в результате.
              </p>
            </div>

            <div class="step-pill" aria-label="Текущий шаг">
              Шаг {{ step }} из {{ totalSteps }}
            </div>
          </div>

          <div class="controls-bar">
            <div ref="dealBoxRef" class="picker" :class="{ open: dealOpen }">
              <button
                class="picker-btn is-primary-pick"
                type="button"
                aria-haspopup="listbox"
                :aria-expanded="dealOpen"
                @click="dealOpen = !dealOpen; marketOpen = false"
              >
                <span class="picker-val">{{ currentDealLabel }}</span>
                <svg class="picker-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </button>

              <div v-if="dealOpen" class="picker-menu" role="listbox" aria-label="Сценарий чекапа">
                <button
                  v-for="item in DEALS"
                  :key="item.id"
                  class="picker-opt"
                  :class="{ selected: item.id === intent }"
                  type="button"
                  role="option"
                  :aria-selected="item.id === intent"
                  @click="selectDeal(item.id)"
                >
                  <span>{{ item.name }}</span>
                  <svg v-if="item.id === intent" class="picker-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3.5 8.5l3 3 6-6.5" />
                  </svg>
                </button>
              </div>
            </div>

            <div ref="marketBoxRef" class="picker" :class="{ open: marketOpen }">
              <button
                class="picker-btn"
                type="button"
                aria-haspopup="listbox"
                :aria-expanded="marketOpen"
                @click="marketOpen = !marketOpen; dealOpen = false"
              >
                <span class="picker-val">{{ currentMarketLabel }}</span>
                <svg class="picker-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </button>

              <div v-if="marketOpen" class="picker-menu is-scroll" role="listbox" aria-label="Выбор рынка">
                <button
                  class="picker-opt"
                  :class="{ selected: !marketNiche }"
                  type="button"
                  role="option"
                  :aria-selected="!marketNiche"
                  @click="selectMarket('')"
                >
                  <span>Все рынки</span>
                  <svg v-if="!marketNiche" class="picker-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3.5 8.5l3 3 6-6.5" />
                  </svg>
                </button>
                <button
                  v-for="m in TRACK_MARKETS"
                  :key="m.id"
                  class="picker-opt"
                  :class="{ selected: marketNiche === m.id }"
                  type="button"
                  role="option"
                  :aria-selected="marketNiche === m.id"
                  @click="selectMarket(m.id)"
                >
                  <span>{{ m.name }}</span>
                  <svg v-if="marketNiche === m.id" class="picker-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3.5 8.5l3 3 6-6.5" />
                  </svg>
                </button>
              </div>
            </div>

            <button class="price-pill" type="button" @click="sheetOpen = true">
              <span class="price-pill-main">{{ PACK_TITLE }}</span>
              <span class="price-pill-sub">{{ PACK_SUBTITLE }}</span>
              <svg class="price-pill-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="8" cy="8" r="6" />
                <path d="M8 7.2v3.6M8 5.2h.01" />
              </svg>
            </button>
          </div>
        </section>

        <!-- ШАГ 1: Сквозные ряды модулей + Карта чекапа -->
        <section v-if="step === 1" class="stage">
          <div class="scope-board">
            <div class="scope-legend" aria-hidden="true">
              <div class="scope-col-head">
                <h2>Забираем</h2>
                <p>{{ content.takeLead }}</p>
              </div>
              <div class="scope-legend-gap" />
              <div class="scope-col-head">
                <h2>Доставляем</h2>
                <p>{{ content.deliverLead }}</p>
              </div>
            </div>

            <div class="module-rows">
              <div v-for="row in moduleRows" :key="row.take.id" class="module-row">
                <div class="scope-mobile-tag">Забираем</div>
                <article class="scope-card">
                  <div class="scope-card-top">
                    <span class="scope-badge">{{ row.take.badge }}</span>
                  </div>
                  <h3>{{ row.take.title }}</h3>
                  <p>{{ row.take.summary }}</p>
                  <button class="scope-more" type="button" @click="openScopeModal(row.take)">
                    <span>Открыть</span>
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M6 3.5L10.5 8 6 12.5" />
                    </svg>
                  </button>
                </article>

                <div class="module-arrow" aria-hidden="true">
                  <svg class="arrow-desktop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                  <svg class="arrow-mobile" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 5v14M6 13l6 6 6-6" />
                  </svg>
                </div>

                <div class="scope-mobile-tag">Доставляем</div>
                <article v-if="row.deliver" class="scope-card is-deliver">
                  <div class="scope-card-top">
                    <span class="scope-badge is-dark">{{ row.deliver.deliverPill }}</span>
                    <span v-if="row.deliver.guaranteeBadge" class="scope-guarantee">
                      {{ row.deliver.guaranteeBadge }}
                    </span>
                  </div>
                  <h3>{{ row.deliver.title }}</h3>
                  <p>{{ row.deliver.summary }}</p>
                  <button class="scope-more" type="button" @click="openScopeModal(row.deliver)">
                    <span>Открыть</span>
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M6 3.5L10.5 8 6 12.5" />
                    </svg>
                  </button>
                </article>
              </div>
            </div>
          </div>

          <section class="roadmap-box" aria-labelledby="roadmapTitle">
            <div class="roadmap-head">
              <h2 id="roadmapTitle">Карта чекапа</h2>
              <p class="roadmap-sub">Маршрут от заявки до результата</p>
            </div>

            <div class="roadmap-list">
              <div
                v-for="(item, idx) in CARD_ARTIFACT_SECTIONS"
                :key="item.code"
                class="roadmap-item"
                :class="`is-${item.status}`"
              >
                <div class="roadmap-rail" aria-hidden="true">
                  <div class="roadmap-num">{{ item.code }}</div>
                  <div v-if="idx < CARD_ARTIFACT_SECTIONS.length - 1" class="roadmap-connector">
                    <span class="roadmap-line" />
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M8 3v10M4.5 9.5L8 13l3.5-3.5" />
                    </svg>
                  </div>
                </div>

                <div class="roadmap-card">
                  <div class="roadmap-card-top">
                    <div class="roadmap-pills">
                      <span class="roadmap-sum">{{ item.sum }}</span>
                      <span class="roadmap-pill">
                        <span>{{ item.pillFrom }}</span>
                        <template v-if="item.pillTo">
                          <svg class="roadmap-pill-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M3.5 8h9M9 4.5L12.5 8 9 11.5" />
                          </svg>
                          <span>{{ item.pillTo }}</span>
                        </template>
                      </span>
                    </div>

                    <button
                      v-if="item.businessDays"
                      class="roadmap-term is-toggle"
                      type="button"
                      :aria-pressed="Boolean(showCardDeliveryDate[item.code])"
                      @click="toggleCardTerm(item.code)"
                    >
                      <span>{{ showCardDeliveryDate[item.code] ? formatDeliveryDate(item.businessDays) : item.term }}</span>
                      <span class="roadmap-term-hint">{{ showCardDeliveryDate[item.code] ? 'срок' : 'дата' }}</span>
                    </button>
                    <span v-else class="roadmap-term">{{ item.term }}</span>
                  </div>
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.text }}</p>
                </div>
              </div>
            </div>
          </section>

          <div class="stage-foot">
            <button class="btn-primary is-wide" type="button" @click="goNext">
              <span>Дальше контакты</span>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3.5 8h9M9 4.5L12.5 8 9 11.5" />
              </svg>
            </button>
          </div>
        </section>

        <!-- ШАГ 2 (только для продажи): Параметры актива -->
        <section v-else-if="needsParamsStep && step === 2" class="stage">
          <div class="form-card">
            <h2 class="form-title">{{ stepTitle(intent) }}</h2>

            <div class="field-block">
              <label class="field-label">Формат помещения</label>
              <div class="chip-grid">
                <button
                  v-for="item in PREMISES"
                  :key="item"
                  class="choice-chip"
                  :class="{ active: premises === item }"
                  type="button"
                  @click="premises = item"
                >
                  {{ item }}
                </button>
              </div>
            </div>

            <div class="field-block">
              <label class="field-label">Что важно проверить в первую очередь</label>
              <div class="chip-grid">
                <button
                  v-for="item in CHECKS"
                  :key="item"
                  class="choice-chip"
                  :class="{ active: checks[item] }"
                  type="button"
                  @click="checks[item] = !checks[item]"
                >
                  {{ item }}
                </button>
              </div>
            </div>

            <div class="field-block">
              <label class="field-label" for="assetLink">Ссылка на объект или материалы (необязательно)</label>
              <input
                id="assetLink"
                v-model="link"
                class="text-input"
                type="text"
                :placeholder="content.linkPlaceholder"
              />
            </div>

            <div class="stage-foot is-split">
              <button class="btn-ghost" type="button" @click="goBack">Назад</button>
              <button class="btn-primary" type="button" @click="goNext">
                <span>Дальше контакты</span>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3.5 8h9M9 4.5L12.5 8 9 11.5" />
                </svg>
              </button>
            </div>
          </div>
        </section>

        <!-- ФИНАЛЬНЫЙ ШАГ: Контакты и запись -->
        <section v-else class="stage">
          <form class="form-card" novalidate @submit.prevent="submit">
            <div class="form-head">
              <div>
                <h2 class="form-title">Контакты и запись на телемост</h2>
                <p class="form-sub">
                  После заявки пришлём Спецификацию исходных данных и согласуем слот на 30-минутный телемост.
                </p>
              </div>
              <button class="price-pill is-compact" type="button" @click="sheetOpen = true">
                <span class="price-pill-main">{{ PACK_TITLE }}</span>
                <span class="price-pill-sub">Детали расчёта</span>
              </button>
            </div>

            <div class="fields-grid">
              <div class="field-block">
                <label class="field-label" for="userName">Как к вам обращаться *</label>
                <input
                  id="userName"
                  v-model="name"
                  class="text-input"
                  type="text"
                  autocomplete="name"
                  placeholder="Имя и фамилия"
                />
              </div>

              <div v-if="showRoleSelector" class="field-block">
                <label class="field-label">Ваша роль *</label>
                <div class="seg-row">
                  <button
                    v-for="item in ROLES"
                    :key="item"
                    class="seg-btn"
                    :class="{ active: role === item }"
                    type="button"
                    @click="role = item"
                  >
                    {{ item }}
                  </button>
                </div>
              </div>

              <div class="field-block">
                <label class="field-label">Удобный канал для связи *</label>
                <div class="seg-row">
                  <button
                    v-for="item in CHANNELS"
                    :key="item"
                    class="seg-btn"
                    :class="{ active: channel === item }"
                    type="button"
                    @click="channel = item"
                  >
                    {{ item }}
                  </button>
                </div>
              </div>

              <div class="field-block">
                <label class="field-label" for="userPhone">Телефон *</label>
                <input
                  id="userPhone"
                  :value="phone"
                  class="text-input"
                  type="tel"
                  inputmode="tel"
                  autocomplete="tel"
                  placeholder="+7 (999) 000-00-00"
                  @input="onPhoneInput"
                />
              </div>

              <div class="field-block">
                <label class="field-label" for="userEmail">E-mail *</label>
                <input
                  id="userEmail"
                  v-model="email"
                  class="text-input"
                  type="email"
                  autocomplete="email"
                  placeholder="Для ссылки на телемост и Спецификации"
                />
              </div>

              <div class="field-block">
                <label class="field-label">Способ оплаты сбора ({{ PACK_TITLE }}) *</label>
                <div class="seg-row">
                  <button
                    v-for="pm in PAYMENT_METHODS"
                    :key="pm.id"
                    class="seg-btn"
                    :class="{ active: paymentMethod === pm.id }"
                    type="button"
                    @click="paymentMethod = pm.id"
                  >
                    {{ pm.label }}
                  </button>
                </div>
              </div>

              <div v-if="paymentMethod === 'invoice'" class="field-block is-full">
                <label class="field-label" for="userInn">ИНН организации или ИП *</label>
                <input
                  id="userInn"
                  :value="inn"
                  class="text-input"
                  type="text"
                  inputmode="numeric"
                  maxlength="12"
                  placeholder="10 цифр для ООО или 12 цифр для ИП"
                  @input="onInnInput"
                />
                <p v-if="innStatus" class="field-hint" :class="{ 'is-ok': isInnValid(innClean) }">
                  {{ innStatus }}
                </p>
              </div>

              <div class="field-block is-full">
                <label class="field-label" for="taskNote">Коротко о задаче (необязательно)</label>
                <textarea
                  id="taskNote"
                  v-model="taskNote"
                  class="text-area"
                  rows="2"
                  :placeholder="content.taskPlaceholder"
                />
              </div>
            </div>

            <ul class="reassure">
              <li v-for="item in REASSURANCE_ITEMS" :key="item">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3.5 8.5l3 3 6-6.5" />
                </svg>
                <span>{{ item }}</span>
              </li>
            </ul>

            <label class="consent">
              <input v-model="consent" type="checkbox" />
              <span>
                Принимаю «Условия использования», «{{ offerAccusative }}», «Политику обработки данных» и соглашаюсь на обработку персональных данных.
              </span>
            </label>

            <p v-if="tried && error" class="form-err" role="alert">{{ error }}</p>
            <p v-if="sendErr" class="form-err" role="alert">{{ sendErr }}</p>

            <div class="stage-foot is-split">
              <button class="btn-ghost" type="button" @click="goBack">Назад</button>
              <button class="btn-primary" type="submit" :disabled="sending">
                <span>{{ sending ? 'Отправляем...' : `Отправить заявку · ${PACK_TITLE}` }}</span>
              </button>
            </div>
          </form>
        </section>
      </template>

      <div v-if="!sent && isContactStep" class="rail">
        <Transparent :offer-title="offerTitle" />
      </div>
    </div>

    <IntakeSheet
      :open="sheetOpen"
      :items="summary"
      :ticket-id="ticketId"
      @close="sheetOpen = false"
    />

    <Teleport to="body">
      <div v-if="activeScopeCard" class="modal-scrim" @click.self="closeScopeModal">
        <div
          class="modal-box"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="`scopeModalTitle-${activeScopeCard.id}`"
        >
          <div class="modal-top">
            <div class="modal-badges">
              <span class="scope-badge is-dark">{{ activeScopeCard.badge }}</span>
              <span v-if="activeScopeCard.guaranteeBadge" class="scope-guarantee">
                {{ activeScopeCard.guaranteeBadge }}
              </span>
            </div>
            <button class="modal-x" type="button" aria-label="Закрыть" @click="closeScopeModal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                <path d="M5.25 5.25l13.5 13.5M18.75 5.25l-13.5 13.5" />
              </svg>
            </button>
          </div>

          <h3 :id="`scopeModalTitle-${activeScopeCard.id}`">{{ activeScopeCard.title }}</h3>
          <p class="modal-lead">{{ activeScopeCard.summary }}</p>

          <ul class="modal-list">
            <li v-for="line in activeScopeCard.details" :key="line">{{ line }}</li>
          </ul>

          <div v-if="activeScopeCard.hasRetroFramework" class="retro-grid">
            <div v-for="rItem in RETRO_FRAMEWORK" :key="rItem.title" class="retro-card">
              <span class="retro-card-title">{{ rItem.title }}</span>
              <span class="retro-card-text">{{ rItem.text }}</span>
            </div>
          </div>

          <div v-if="activeScopeCard.methods?.length" class="methods-wrap">
            <p class="methods-caption">Протоколы и стандарты проверки (нажмите, чтобы открыть):</p>
            <div class="methods-pills">
              <button
                v-for="mId in activeScopeCard.methods"
                :key="mId"
                class="method-pill"
                :class="{ active: activeMethodId === mId }"
                type="button"
                :aria-expanded="activeMethodId === mId"
                @click="toggleMethod(mId)"
              >
                <span>{{ mId }}</span>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </button>
            </div>

            <div v-if="activeMethod" class="method-panel">
              <div class="method-panel-title">{{ activeMethod.title }}</div>
              <p class="method-panel-sub">{{ activeMethod.subtitle }}</p>
              <ul class="method-panel-steps">
                <li v-for="st in activeMethod.steps" :key="st">{{ st }}</li>
              </ul>
              <div class="method-panel-out">
                <strong>Итог протокола:</strong> {{ activeMethod.outcome }}
              </div>
            </div>
          </div>

          <div v-if="activeScopeCard.results?.length" class="modal-out">
            <span class="modal-out-k">Результат модуля</span>
            <ul class="modal-out-list">
              <li v-for="res in activeScopeCard.results" :key="res" class="modal-out-item">
                <svg xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="preview-icon" aria-hidden="true">
                  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <span>{{ res }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Teleport>
  </main>
</template>
<style scoped>
.apply-page {
  min-height: 100dvh;
  background: var(--light-field);
  color: var(--light-ink);
  padding: 18px 16px 64px;
}

.shell {
  max-width: 1040px;
  margin: 0 auto;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 24px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  text-decoration: none;
  color: var(--light-ink);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.brand-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--light-ink);
}

.back-home {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  text-decoration: none;
  color: var(--light-muted);
  font-size: 13px;
  font-weight: 500;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--light-plate);
  transition: color 0.16s ease, background 0.16s ease;
}

.back-home:hover {
  color: var(--light-ink);
  background: rgba(17, 17, 15, 0.08);
}

.back-home svg {
  width: 14px;
  height: 14px;
}

.hero {
  margin-bottom: 22px;
}

.hero-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.hero-copy {
  min-width: 0;
}

.hero-title {
  margin: 0;
  font-size: clamp(28px, 4.4vw, 42px);
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.08;
}

.ticket-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}

.ticket-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 30px;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--light-plate);
  color: var(--light-ink);
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.ticket-pill.is-dark {
  background: var(--light-ink);
  color: var(--light-on-ink);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.hero-sub {
  margin: 12px 0 0;
  max-width: 640px;
  font-size: 15px;
  line-height: 1.5;
  color: var(--light-muted);
}

.step-pill {
  flex: none;
  padding: 6px 13px;
  border-radius: 999px;
  background: var(--light-plate);
  font-size: 12px;
  font-weight: 600;
  color: var(--light-muted);
  white-space: nowrap;
}

.controls-bar {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 10px;
}

.picker {
  position: relative;
}

.picker-btn {
  min-height: 46px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid var(--light-line);
  background: var(--light-paper);
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.picker-btn.is-primary-pick {
  border-color: rgba(17, 17, 15, 0.28);
}

.picker-btn:hover,
.picker.open .picker-btn {
  border-color: var(--light-ink);
}

.picker-chev {
  width: 15px;
  height: 15px;
  color: var(--light-muted);
  transition: transform 0.18s ease;
  flex: none;
}

.picker.open .picker-chev {
  transform: rotate(180deg);
}

.picker-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  min-width: 248px;
  padding: 8px;
  border-radius: 20px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  box-shadow: 0 18px 44px rgba(17, 17, 15, 0.14);
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.picker-menu.is-scroll {
  max-height: 300px;
  overflow-y: auto;
}

.picker-opt {
  width: 100%;
  min-height: 40px;
  padding: 9px 13px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  transition: background 0.14s ease;
}

.picker-opt:hover {
  background: rgba(17, 17, 15, 0.06);
}

.picker-opt.selected {
  background: var(--light-plate);
  font-weight: 600;
}

.picker-opt.selected:hover {
  background: rgba(17, 17, 15, 0.1);
}

.picker-check {
  width: 15px;
  height: 15px;
  flex: none;
}

.price-pill {
  margin-left: auto;
  min-height: 46px;
  padding: 7px 15px;
  border-radius: 999px;
  border: 0;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font: inherit;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: opacity 0.16s ease;
}

.price-pill:hover {
  opacity: 0.92;
}

.price-pill.is-compact {
  margin-left: 0;
}

.price-pill-main {
  font-size: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.price-pill-sub {
  font-size: 12px;
  opacity: 0.82;
  white-space: nowrap;
}

.price-pill-ico {
  width: 15px;
  height: 15px;
  opacity: 0.85;
  flex: none;
}

@media (max-width: 760px) {
  .controls-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .price-pill {
    order: 1;
    margin-left: 0;
    justify-content: space-between;
  }

  .picker:first-of-type {
    order: 2;
  }

  .picker:nth-of-type(2) {
    order: 3;
  }

  .picker-btn {
    width: 100%;
  }

  .picker-menu {
    width: 100%;
  }
}

.stage {
  display: grid;
  gap: 22px;
}

.scope-board {
  background: var(--light-paper);
  border-radius: 26px;
  padding: 22px;
}

.scope-legend {
  display: grid;
  grid-template-columns: 1fr 40px 1fr;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--light-line);
}

.scope-col-head h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.scope-col-head p {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--light-muted);
}

.module-rows {
  display: grid;
  gap: 14px;
}

.module-row {
  display: grid;
  grid-template-columns: 1fr 40px 1fr;
  gap: 12px;
  align-items: stretch;
}

.scope-mobile-tag {
  display: none;
}

.scope-card {
  background: var(--light-plate);
  border-radius: 20px;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
}

.scope-card.is-deliver {
  background: var(--light-field);
}

.scope-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.scope-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--light-paper);
  color: var(--light-ink);
  font-size: 11px;
  font-weight: 600;
}

.scope-badge.is-dark {
  background: var(--light-ink);
  color: var(--light-on-ink);
}

.scope-guarantee {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(17, 17, 15, 0.08);
  color: var(--light-ink);
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.scope-card h3 {
  margin: 10px 0 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.01em;
}

.scope-card p {
  margin: 6px 0 14px;
  font-size: 13.5px;
  line-height: 1.48;
  color: var(--light-muted);
  flex: 1;
}

.scope-more {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 0;
  background: var(--light-paper);
  color: var(--light-ink);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.16s ease;
}

.scope-more:hover {
  background: rgba(17, 17, 15, 0.09);
}

.scope-more svg {
  width: 13px;
  height: 13px;
}

.module-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--light-quiet);
}

.module-arrow svg {
  width: 20px;
  height: 20px;
}

.arrow-mobile {
  display: none;
}

@media (max-width: 820px) {
  .scope-board {
    padding: 16px;
    border-radius: 22px;
  }

  .scope-legend {
    display: none;
  }

  .module-rows {
    gap: 18px;
  }

  .module-row {
    grid-template-columns: 1fr;
    gap: 8px;
    padding: 14px;
    border-radius: 22px;
    background: var(--light-field);
  }

  .scope-mobile-tag {
    display: block;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--light-quiet);
    padding-left: 4px;
  }

  .scope-card,
  .scope-card.is-deliver {
    background: var(--light-paper);
  }

  .module-arrow {
    padding: 2px 0;
  }

  .arrow-desktop {
    display: none;
  }

  .arrow-mobile {
    display: block;
  }
}

.roadmap-box {
  background: var(--light-paper);
  border-radius: 26px;
  padding: 22px;
}

.roadmap-head {
  margin-bottom: 18px;
}

.roadmap-head h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.roadmap-sub {
  margin: 4px 0 0;
  font-size: 14px;
  color: var(--light-muted);
}

.roadmap-list {
  display: grid;
  gap: 12px;
}

.roadmap-item {
  display: grid;
  grid-template-columns: 44px 1fr;
  gap: 14px;
  align-items: stretch;
}

.roadmap-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.roadmap-num {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--light-plate);
  color: var(--light-ink);
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  font-variant-numeric: tabular-nums;
}

.roadmap-item.is-active .roadmap-num {
  background: var(--light-ink);
  color: var(--light-on-ink);
}

.roadmap-item.is-upcoming .roadmap-num {
  background: transparent;
  border: 1.5px dashed rgba(17, 17, 15, 0.35);
}

.roadmap-connector {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 4px 0;
  color: var(--light-quiet);
}

.roadmap-line {
  width: 1px;
  flex: 1;
  background: var(--light-line);
  min-height: 12px;
}

.roadmap-connector svg {
  width: 14px;
  height: 14px;
  margin-top: 2px;
}

.roadmap-card {
  background: var(--light-plate);
  border-radius: 20px;
  padding: 15px 18px;
}

.roadmap-item.is-active .roadmap-card {
  background: var(--light-field);
}

.roadmap-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.roadmap-pills {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.roadmap-sum {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.roadmap-item.is-upcoming .roadmap-sum {
  background: var(--light-paper);
  color: var(--light-ink);
}

.roadmap-pill {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px 11px;
  border-radius: 999px;
  background: var(--light-paper);
  font-size: 12px;
  font-weight: 500;
  color: var(--light-ink);
}

.roadmap-pill-arrow {
  width: 13px;
  height: 13px;
  color: var(--light-muted);
  flex: none;
}

.roadmap-term {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(17, 17, 15, 0.05);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  color: var(--light-ink);
}

.roadmap-term.is-toggle {
  border: 0;
  cursor: pointer;
  transition: background 0.16s ease;
}

.roadmap-term.is-toggle:hover {
  background: rgba(17, 17, 15, 0.11);
}

.roadmap-term-hint {
  font-size: 11px;
  font-weight: 500;
  color: var(--light-muted);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.roadmap-card h3 {
  margin: 10px 0 0;
  font-size: 16px;
  font-weight: 600;
}

.roadmap-card p {
  margin: 5px 0 0;
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--light-muted);
}

.form-card {
  background: var(--light-paper);
  border-radius: 26px;
  padding: 24px;
}

.form-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 20px;
}

.form-title {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.form-sub {
  margin: 6px 0 0;
  font-size: 14px;
  line-height: 1.45;
  color: var(--light-muted);
  max-width: 560px;
}

.fields-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.field-block {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.field-block.is-full {
  grid-column: 1 / -1;
}

.field-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--light-ink);
}

.text-input,
.text-area {
  width: 100%;
  padding: 12px 14px;
  border-radius: 14px;
  border: 1px solid var(--light-line);
  background: var(--light-field);
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
  outline: none;
  transition: border-color 0.16s ease, background 0.16s ease;
}

.text-input:focus,
.text-area:focus {
  border-color: var(--light-ink);
  background: var(--light-paper);
}

.field-hint {
  margin: 0;
  font-size: 12px;
  color: var(--light-muted);
}

.field-hint.is-ok {
  color: var(--light-ink);
  font-weight: 600;
}

.seg-row,
.chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.seg-btn,
.choice-chip {
  min-height: 40px;
  padding: 8px 14px;
  border-radius: 999px;
  border: 0;
  background: var(--light-plate);
  color: var(--light-ink);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.seg-btn.active,
.choice-chip.active {
  background: var(--light-ink);
  color: var(--light-on-ink);
  font-weight: 600;
}

.reassure {
  list-style: none;
  margin: 20px 0 0;
  padding: 14px 16px;
  border-radius: 18px;
  background: var(--light-plate);
  display: grid;
  gap: 8px;
}

.reassure li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 13px;
  line-height: 1.42;
  color: var(--light-ink);
}

.reassure svg {
  width: 15px;
  height: 15px;
  margin-top: 2px;
  flex: none;
}

.consent {
  margin-top: 16px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 13px;
  line-height: 1.45;
  color: var(--light-muted);
  cursor: pointer;
}

.consent input {
  margin-top: 3px;
  width: 16px;
  height: 16px;
  accent-color: var(--light-ink);
  flex: none;
}

.form-err {
  margin: 12px 0 0;
  font-size: 13px;
  font-weight: 600;
  color: #b42318;
}

.stage-foot {
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}

.stage-foot.is-split {
  justify-content: space-between;
}

.btn-primary {
  min-height: 52px;
  padding: 0 24px;
  border-radius: 999px;
  border: 0;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  cursor: pointer;
  transition: opacity 0.16s ease;
}

.btn-primary:hover:not(:disabled) {
  opacity: 0.9;
}

.btn-primary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.btn-primary.is-wide {
  min-width: 240px;
}

.btn-primary svg {
  width: 16px;
  height: 16px;
}

.btn-ghost {
  min-height: 50px;
  padding: 0 20px;
  border-radius: 999px;
  border: 0;
  background: var(--light-plate);
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

@media (max-width: 720px) {
  .fields-grid {
    grid-template-columns: 1fr;
  }

  .btn-primary.is-wide {
    width: 100%;
  }

  .stage-foot.is-split {
    flex-direction: column-reverse;
    align-items: stretch;
  }
}

.sent-card {
  background: var(--light-paper);
  border-radius: 26px;
  padding: 26px;
}

.sent-head {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.sent-card h1 {
  margin: 0;
  font-size: 28px;
  font-weight: 600;
}

.sent-lead {
  margin: 10px 0 0;
  font-size: 15px;
  line-height: 1.5;
  color: var(--light-muted);
  max-width: 620px;
}

.sent-summary {
  margin-top: 20px;
  padding: 16px;
  border-radius: 18px;
  background: var(--light-plate);
  display: grid;
  gap: 10px;
}

.sent-row {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  font-size: 13.5px;
}

.sent-k {
  color: var(--light-muted);
}

.sent-v {
  font-weight: 600;
  text-align: right;
}

.sent-actions {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.rail {
  margin-top: 28px;
}

.modal-scrim {
  position: fixed;
  inset: 0;
  background: rgba(17, 17, 15, 0.48);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 60;
}

.modal-box {
  width: min(600px, 100%);
  max-height: 88dvh;
  overflow-y: auto;
  background: var(--light-paper);
  color: var(--light-ink);
  border-radius: 24px;
  padding: 22px 24px 24px;
  box-shadow: 0 24px 64px rgba(17, 17, 15, 0.24);
}

.modal-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.modal-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.modal-x {
  width: 36px;
  height: 36px;
  border: 0;
  background: transparent;
  color: var(--light-ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  margin-right: -6px;
  opacity: 0.82;
  transition: opacity 0.16s ease;
}

.modal-x:hover {
  opacity: 1;
}

.modal-x svg {
  width: 22px;
  height: 22px;
}

.modal-box h3 {
  margin: 14px 0 0;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.015em;
}

.modal-lead {
  margin: 8px 0 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--light-muted);
}

.modal-list {
  margin: 14px 0 0;
  padding-left: 18px;
  display: grid;
  gap: 8px;
  font-size: 14px;
  line-height: 1.48;
}

.retro-grid {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

@media (max-width: 540px) {
  .retro-grid {
    grid-template-columns: 1fr;
  }
}

.retro-card {
  padding: 11px 13px;
  border-radius: 14px;
  background: var(--light-plate);
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.retro-card-title {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--light-ink);
}

.retro-card-text {
  font-size: 12px;
  line-height: 1.4;
  color: var(--light-muted);
}

.methods-wrap {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--light-line);
}

.methods-caption {
  margin: 0 0 9px;
  font-size: 12px;
  font-weight: 600;
  color: var(--light-muted);
}

.methods-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.method-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 0;
  background: var(--light-plate);
  color: var(--light-ink);
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease;
}

.method-pill span {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.method-pill svg {
  width: 13px;
  height: 13px;
  transition: transform 0.18s ease;
}

.method-pill.active {
  background: var(--light-ink);
  color: var(--light-on-ink);
}

.method-pill.active svg {
  transform: rotate(180deg);
}

.method-panel {
  margin-top: 10px;
  padding: 14px 16px;
  border-radius: 16px;
  background: var(--light-field);
}

.method-panel-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--light-ink);
}

.method-panel-sub {
  margin: 3px 0 0;
  font-size: 12.5px;
  color: var(--light-muted);
}

.method-panel-steps {
  margin: 10px 0 0;
  padding-left: 18px;
  display: grid;
  gap: 6px;
  font-size: 13px;
  line-height: 1.45;
  color: var(--light-ink);
}

.method-panel-out {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--light-line);
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--light-ink);
}

.modal-out {
  margin-top: 16px;
  padding: 14px 16px;
  border-radius: 16px;
  background: var(--light-plate);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.modal-out-k {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--light-quiet);
}

.modal-out-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 9px;
}

.modal-out-item {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--light-ink);
}

.preview-icon {
  width: 18px;
  height: 18px;
  margin-top: 1px;
  flex: none;
  color: var(--light-ink);
}
</style>
