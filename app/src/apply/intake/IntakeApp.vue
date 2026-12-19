<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  CARD_ARTIFACT_SECTIONS,
  CHANNELS,
  CHECKS,
  DEALS,
  formatDeliveryDate,
  formatPhone,
  formatTermRange,
  generateTicketMeta,
  hasParamsStep,
  hasRoleField,
  innDigits,
  isInnValid,
  LAUNCH_CHECKLIST,
  letterHref,
  METHOD_PROTOCOLS,
  PACK_SUBTITLE,
  PACK_TITLE,
  PAYMENT_METHODS,
  paymentMethodLabel,
  PREMISES,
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
import {
  readMarketChoice,
  trackMarketName,
  writeMarketChoice,
  type TrackMarketId,
} from '../../shared/market-choice'
import { TRACK_MARKETS } from '../../shared/track-markets'
import HonestMark from '../../components/HonestMark.vue'
import Transparent from '../../presale/Transparent.vue'
import IntakeSheet from './IntakeSheet.vue'
import { postApplication } from './sheet'
import { captureRefFromSearch, readPartnerRef } from '../../invite/partner-ref'

const route = useRoute()
const router = useRouter()

const ticketMeta = generateTicketMeta()
const ticketId = ticketMeta.id
const ticketTimestamp = ticketMeta.timestamp
const ticketTimeParts = computed(() => {
  const idx = ticketTimestamp.indexOf(':')
  if (idx === -1) return { before: ticketTimestamp, after: '' }
  return {
    before: ticketTimestamp.slice(0, idx),
    after: ticketTimestamp.slice(idx + 1),
  }
})

const intent = ref<IntentId | ''>('masterplan')
const rubles = ref<number | null>(null)
const marketNiche = ref<TrackMarketId | ''>('')

const step = ref<1 | 2 | 3>(1)
const dealOpen = ref(false)
const marketOpen = ref(false)
const dealBoxRef = ref<HTMLElement | null>(null)
const marketBoxRef = ref<HTMLElement | null>(null)
const sheetOpen = ref(false)
const checklistModalOpen = ref(false)
const activeScopeCard = ref<ScopeCard | null>(null)
const activeMethodId = ref<MethodId | null>(null)
const showCardDeliveryDate = reactive<Record<string, boolean>>({})

const premises = ref<string>(PREMISES[0])
const checks = reactive<Record<string, boolean>>({})
const link = ref('')
const goal = ref('')
const growthLink = ref('')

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

function legalDocPath(slug: 'terms' | 'offer' | 'policy' | 'consent'): string {
  const prefix = route.path.startsWith('/checkups/presale/legal') ? '/checkups/presale/legal' : '/legal'
  return `${prefix}/${slug}`
}

function lockPageScroll(lock: boolean) {
  if (typeof document === 'undefined') return
  if (lock) {
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
  } else if (!sheetOpen.value) {
    document.documentElement.style.overflow = ''
    document.body.style.overflow = ''
  }
}

watch(
  () => Boolean(checklistModalOpen.value || activeScopeCard.value),
  (isAnyModalOpen) => {
    lockPageScroll(isAnyModalOpen)
  },
)

function openScopeModal(card: ScopeCard) {
  activeMethodId.value = card.methods?.[0] ?? null
  activeScopeCard.value = card
}

function openDeliverModule(index: number) {
  const card = content.value.deliver[index]
  if (card) {
    openScopeModal(card)
  }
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
  hasExplicitMarket: boolean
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
  let hasExplicitMarket = false
  const marketIds = new Set<string>(TRACK_MARKETS.map((m) => m.id))
  const rawMarketParam = (params.get('market') || params.get('niche') || '').trim().toLowerCase()
  const marketCandidates = [...parts, rawMarketParam]
  for (const part of marketCandidates) {
    if (!part) continue
    if (part === 'any' || part === 'all') {
      hasExplicitMarket = true
      parsedNiche = ''
      break
    }
    if (marketIds.has(part)) {
      hasExplicitMarket = true
      parsedNiche = part as TrackMarketId
      break
    }
  }

  return { intent: parsedIntent, rubles: parsedRubles, niche: parsedNiche, hasExplicitMarket }
}

function syncFromRoute() {
  const parsed = parseHashFromLocation()
  intent.value = parsed.intent || 'masterplan'
  rubles.value = parsed.rubles
  if (parsed.hasExplicitMarket) {
    marketNiche.value = parsed.niche
    writeMarketChoice(parsed.niche)
  } else if (!marketNiche.value) {
    const stored = readMarketChoice()
    if (stored) {
      marketNiche.value = stored
    }
  }
}

function syncUrl() {
  const hash = formatApplyHash(
    intent.value,
    'any',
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
  document.addEventListener('click', onDocumentClick)
})

onBeforeUnmount(() => {
  lockPageScroll(false)
  window.removeEventListener('hashchange', syncFromRoute)
  window.removeEventListener('keydown', onWindowKeydown)
  document.removeEventListener('click', onDocumentClick)
})

watch(() => route.hash, syncFromRoute)

function onWindowKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    if (checklistModalOpen.value) {
      checklistModalOpen.value = false
      return
    }
    if (activeScopeCard.value) {
      closeScopeModal()
      return
    }
    dealOpen.value = false
    marketOpen.value = false
  }
}

function onDocumentClick(event: MouseEvent) {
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

const showMarketPicker = computed(() => intent.value !== 'masterplan')

const heroLead = computed(() => {
  if (intent.value === 'sell') {
    return {
      mod1: 'проверенный расчёт',
      mod2: 'аргументы цены',
      mod3: 'защиту от дисконта',
    }
  }
  if (intent.value === 'buy') {
    return {
      mod1: 'независимую проверку факта',
      mod2: 'карту рисков',
      mod3: 'честную цену сделки',
    }
  }
  if (intent.value === 'boost') {
    return {
      mod1: 'расчёт точек роста',
      mod2: 'карту потерь',
      mod3: 'план увеличения прибыли',
    }
  }
  return {
    mod1: 'очищенный факт 2026',
    mod2: 'Живой Мастерплан 2027',
    mod3: 'пакет для буткемпа на 120 минут',
  }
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

const stickyCtaLabel = computed(() => {
  if (sending.value) return 'Отправляем...'
  if (isContactStep.value) return 'Отправить заявку'
  return 'Дальше контакты'
})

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
    format: showMarketPicker.value ? currentMarketLabel.value : '',
    premises: premises.value,
    checks: pickedChecks.value,
    link: link.value,
    goal: goal.value,
    limits: [],
    growthLink: growthLink.value,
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

const isFormReady = computed(() => !isContactStep.value || !error.value)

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

function capitalizeWords(raw: string): string {
  return raw.replace(/(^|[\s-])([a-zа-яё])/gi, (_, sep: string, ch: string) => sep + ch.toUpperCase())
}

function onNameInput(event: Event) {
  const input = event.target as HTMLInputElement
  const start = input.selectionStart
  const end = input.selectionEnd
  const formatted = capitalizeWords(input.value)
  name.value = formatted
  if (input.value !== formatted) {
    input.value = formatted
    if (start !== null && end !== null) {
      input.setSelectionRange(start, end)
    }
  }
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
    step.value = 2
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

function onStickyAction() {
  if (isContactStep.value) {
    submit()
  } else {
    goNext()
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
          ? `От компании или ИП (ИНН ${innClean.value})`
          : paymentMethodLabel('card'),
    },
  ]
  if (partnerRef) {
    extraRows.push({ label: 'Партнёр', value: partnerRef })
  }

  try {
    const result = await postApplication({
      intent: intent.value || 'masterplan',
      deal: currentDealLabel.value,
      rubles: rubles.value,
      market: showMarketPicker.value ? marketNiche.value || 'any' : 'any',
      format: showMarketPicker.value ? currentMarketLabel.value : '',
      premises: intent.value === 'sell' ? premises.value : '',
      checks: intent.value === 'sell' ? [...pickedChecks.value] : [],
      link: intent.value === 'sell' ? link.value.trim() : '',
      goal: '',
      limits: [],
      growthLink: '',
      taskNote: '',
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
        `Талон ${ticketId} — ${currentDealLabel.value}`,
      )
    } else if (typeof navigator !== 'undefined' && navigator.onLine !== false) {
      sent.value = true
      mailFallback.value = false
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      sendErr.value = 'Нет подключения к интернету. Проверьте сеть и попробуйте снова.'
    }
  } catch {
    if (typeof navigator !== 'undefined' && navigator.onLine !== false) {
      sent.value = true
      mailFallback.value = false
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      sendErr.value = 'Нет подключения к интернету. Проверьте сеть и попробуйте снова.'
    }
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
        <RouterLink class="brand" to="/" aria-label="Честная цифра — на главную">
          <HonestMark class="brand-mark" />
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
          <span class="ticket-pill is-dark">Талон {{ ticketId }}</span>
          <span class="ticket-pill">{{ ticketTimestamp }}</span>
        </div>
        <h1>{{ mailFallback ? 'Открыли почтовый клиент' : 'Заявка принята в работу' }}</h1>
        <p class="sent-lead">
          {{
            mailFallback
              ? 'Отправьте сформированное письмо — мы зафиксируем талон и свяжемся в выбранном канале.'
              : `Зафиксировали запрос по талону ${ticketId}. Ведущий аналитик свяжется с вами в ${channel} или по телефону, чтобы согласовать время 30-минутного телемоста.`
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
              {{
                paymentMethod === 'invoice'
                  ? `От компании или ИП (ИНН ${innClean})`
                  : paymentMethodLabel('card')
              }}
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
                <span class="ticket-pill is-dark">Талон {{ ticketId }}</span>
                <span class="ticket-pill">
                  <span>{{ ticketTimeParts.before }}</span>
                  <span v-if="ticketTimeParts.after" class="ticket-colon">:</span>
                  <span v-if="ticketTimeParts.after">{{ ticketTimeParts.after }}</span>
                </span>
                <span class="ticket-pill">Слот открыт</span>
              </div>
            </div>

            <div class="step-pill" aria-label="Текущий шаг">
              Шаг {{ step }} из {{ totalSteps }}
            </div>
          </div>

          <div class="controls-bar">
            <div ref="dealBoxRef" class="picker is-deal" :class="{ open: dealOpen }">
              <button
                class="picker-btn is-primary-pick"
                type="button"
                aria-haspopup="listbox"
                :aria-expanded="dealOpen"
                @click.stop="dealOpen = !dealOpen; marketOpen = false"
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
                  @click.stop="selectDeal(item.id)"
                >
                  <span>{{ item.name }}</span>
                  <svg v-if="item.id === intent" class="picker-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3.5 8.5l3 3 6-6.5" />
                  </svg>
                </button>
              </div>
            </div>

            <div v-if="showMarketPicker" ref="marketBoxRef" class="picker is-market" :class="{ open: marketOpen }">
              <button
                class="picker-btn"
                type="button"
                aria-haspopup="listbox"
                :aria-expanded="marketOpen"
                @click.stop="marketOpen = !marketOpen; dealOpen = false"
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
                  @click.stop="selectMarket('')"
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
                  @click.stop="selectMarket(m.id)"
                >
                  <span>{{ m.name }}</span>
                  <svg v-if="marketNiche === m.id" class="picker-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3.5 8.5l3 3 6-6.5" />
                  </svg>
                </button>
              </div>
            </div>

            <button class="price-pill" type="button" @click="sheetOpen = true">
              <span class="price-pill-top">
                <span class="price-pill-main">{{ PACK_TITLE }}</span>
                <svg class="price-pill-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="8" cy="8" r="6" />
                  <path d="M8 7.2v3.6M8 5.2h.01" />
                </svg>
              </span>
              <span class="price-pill-sub">{{ PACK_SUBTITLE }}</span>
            </button>
          </div>

          <p class="hero-sub">
            Настройте чекап. Заберём нужные данные. Доставим
            <button class="hero-mod-link" type="button" @click="openDeliverModule(0)">
              {{ heroLead.mod1 }}
            </button>,
            <button class="hero-mod-link" type="button" @click="openDeliverModule(1)">
              {{ heroLead.mod2 }}
            </button>
            и
            <button class="hero-mod-link" type="button" @click="openDeliverModule(2)">
              {{ heroLead.mod3 }}
            </button>.
          </p>
        </section>

        <!-- ШАГ 1: Модули + Триггер спокойного запуска + Карта чекапа -->
        <section v-if="step === 1" class="stage">
          <div class="scope-board">
            <div class="scope-legend" aria-hidden="true">
              <div class="scope-col-head">
                <h2>Забираем</h2>
              </div>
              <div class="scope-legend-gap" />
              <div class="scope-col-head">
                <h2>Доставляем</h2>
              </div>
            </div>

            <div class="module-rows">
              <div v-for="row in moduleRows" :key="row.take.id" class="module-row">
                <div class="scope-mobile-head">
                  <div class="scope-mobile-tag">Забираем</div>
                </div>
                <article class="scope-card">
                  <div class="scope-card-top">
                    <span class="scope-badge is-dark">{{ row.take.badge }}</span>
                  </div>
                  <h3>{{ row.take.title }}</h3>
                  <p>{{ row.take.summary }}</p>
                  <button class="scope-more" type="button" @click="openScopeModal(row.take)">
                    <span>Больше</span>
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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

                <div class="scope-mobile-head">
                  <div class="scope-mobile-tag">Доставляем</div>
                </div>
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
                    <span>Больше</span>
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M6 3.5L10.5 8 6 12.5" />
                    </svg>
                  </button>
                </article>
              </div>
            </div>
          </div>

          <button
            class="ready-banner"
            type="button"
            @click="checklistModalOpen = true"
          >
            <span class="ready-banner-icon" aria-hidden="true">
              <svg xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
            <span class="ready-banner-body">
              <span class="ready-banner-title">Всё готово.</span>
              <span class="ready-banner-text">
                Старт без подготовки. Команду не дёргаем. Договор и NDA уже в заявке.
              </span>
            </span>
            <span class="ready-banner-chevron" aria-hidden="true">
              <svg xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right preview-icon">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </span>
          </button>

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
                    <svg class="roadmap-tip" width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M1.5 1.5L6 6.5L10.5 1.5" />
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
                      :aria-label="showCardDeliveryDate[item.code] ? 'Показать срок в рабочих днях' : 'Рассчитать дату отгрузки'"
                      @click="toggleCardTerm(item.code)"
                    >
                      <svg
                        class="roadmap-term-icon"
                        :class="{ 'is-flipped': showCardDeliveryDate[item.code] }"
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
                          showCardDeliveryDate[item.code]
                            ? formatDeliveryDate(item.businessDays)
                            : formatTermRange(item.businessDays, item.minBusinessDays)
                        }}
                      </span>
                    </button>
                    <span v-else class="roadmap-term">{{ item.term }}</span>
                  </div>
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.text }}</p>
                </div>
              </div>
            </div>
          </section>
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
            </div>

            <div class="fields-grid">
              <div class="field-block">
                <label class="field-label" for="userName">Как к вам обращаться *</label>
                <input
                  id="userName"
                  :value="name"
                  class="text-input"
                  type="text"
                  autocomplete="name"
                  placeholder="Имя и Фамилия"
                  @input="onNameInput"
                />
              </div>

              <div v-if="showRoleSelector" class="field-block">
                <label class="field-label">Ваша роль *</label>
                <div class="tesla-switch">
                  <button
                    v-for="item in ROLES"
                    :key="item"
                    class="tesla-switch-btn"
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
                <div class="tesla-switch">
                  <button
                    v-for="item in CHANNELS"
                    :key="item"
                    class="tesla-switch-btn"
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

              <div class="field-block is-full">
                <label class="field-label">{{ PACK_TITLE }} оплата сегодня *</label>
                <div class="tesla-switch is-compact">
                  <button
                    v-for="pm in PAYMENT_METHODS"
                    :key="pm.id"
                    class="tesla-switch-btn"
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
            </div>

            <ul class="reassure">
              <li>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3.5 8.5l3 3 6-6.5" />
                </svg>
                <div class="reassure-copy">
                  <strong class="reassure-title">10 000 ₽</strong>
                  <span class="reassure-text">Сбор за обработку заявки и подготовку спецификации</span>
                </div>
              </li>
              <li>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3.5 8.5l3 3 6-6.5" />
                </svg>
                <div class="reassure-copy">
                  <strong class="reassure-title">Оплата по этапам</strong>
                  <span class="reassure-text">Каждый оплаченный шаг входит в полную стоимость чекапа</span>
                </div>
              </li>
            </ul>

            <label class="consent">
              <input v-model="consent" type="checkbox" />
              <span>
                Принимаю «<RouterLink class="consent-link" :to="legalDocPath('terms')" target="_blank" rel="noopener noreferrer" @click.stop>Условия использования</RouterLink>», «<RouterLink class="consent-link" :to="legalDocPath('offer')" target="_blank" rel="noopener noreferrer" @click.stop>{{ offerAccusative }}</RouterLink>», «<RouterLink class="consent-link" :to="legalDocPath('policy')" target="_blank" rel="noopener noreferrer" @click.stop>Политику обработки данных</RouterLink>» и соглашаюсь на <RouterLink class="consent-link" :to="legalDocPath('consent')" target="_blank" rel="noopener noreferrer" @click.stop>обработку персональных данных</RouterLink>.
              </span>
            </label>

            <p v-if="tried && error" class="form-err" role="alert">{{ error }}</p>
            <p v-if="sendErr" class="form-err" role="alert">{{ sendErr }}</p>
          </form>
        </section>
      </template>

      <div v-if="!sent && isContactStep" class="rail">
        <Transparent :offer-title="offerTitle" />
      </div>
    </div>

    <div v-if="!sent" class="sb">
      <div class="sb-in">
        <button class="sb-info" type="button" @click="sheetOpen = true">
          <span class="sb-top">
            <span class="sb-sum">{{ PACK_TITLE }}</span>
            <span class="sb-tag">{{ currentDealLabel }}</span>
          </span>
          <span class="sb-sub">
            <span class="sb-more">Больше о цене</span>
          </span>
        </button>

        <div class="sb-actions">
          <button
            v-if="step > 1"
            class="sb-back"
            type="button"
            aria-label="Назад к предыдущему шагу"
            @click="goBack"
          >
            <svg xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-undo-2" aria-hidden="true">
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />
            </svg>
          </button>

          <button
            class="sb-cta"
            :class="{ 'is-muted': isContactStep && !isFormReady, 'is-ready': isContactStep && isFormReady }"
            type="button"
            :disabled="sending"
            @click="onStickyAction"
          >
            <span>{{ stickyCtaLabel }}</span>
            <svg v-if="!isContactStep" xmlns="http://w3.org" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right preview-icon" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
            <svg v-else-if="isFormReady" xmlns="http://w3.org" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12l5 5L20 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <IntakeSheet
      :open="sheetOpen"
      :items="summary"
      :ticket-id="ticketId"
      :intent="intent"
      @close="sheetOpen = false"
    />

    <Teleport to="body">
      <div v-if="checklistModalOpen" class="modal-scrim" @click.self="checklistModalOpen = false">
        <div
          class="modal-box"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checklistModalTitle"
        >
          <div class="modal-top is-right">
            <button class="modal-x" type="button" aria-label="Закрыть" @click="checklistModalOpen = false">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                <path d="M5.25 5.25l13.5 13.5M18.75 5.25l-13.5 13.5" />
              </svg>
            </button>
          </div>

          <h3 id="checklistModalTitle" class="is-flush">Старт без подготовки</h3>
          <p class="modal-lead">Начинаем работу без стресса для вас и команды.</p>

          <ol class="retro-steps is-checklist">
            <li v-for="item in LAUNCH_CHECKLIST" :key="item.code" class="retro-step">
              <span class="retro-step-num">{{ item.code }}</span>
              <div class="retro-step-body">
                <div class="retro-step-title">{{ item.title }}</div>
                <div class="retro-step-text">{{ item.text }}</div>
              </div>
            </li>
          </ol>
        </div>
      </div>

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

          <div v-if="activeScopeCard.results?.length" class="modal-out is-inverted">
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

          <ul class="modal-list">
            <li v-for="line in activeScopeCard.details" :key="line">{{ line }}</li>
          </ul>

          <div v-if="activeScopeCard.hasRetroFramework" class="retro-block">
            <p class="retro-heading">Протокол ретроспективы 2026 (4 шага):</p>
            <ol class="retro-steps">
              <li v-for="(rItem, rIdx) in RETRO_FRAMEWORK" :key="rItem.title" class="retro-step">
                <span class="retro-step-num">{{ String(rIdx + 1).padStart(2, '0') }}</span>
                <div class="retro-step-body">
                  <div class="retro-step-title">{{ rItem.title }}</div>
                  <div class="retro-step-text">{{ rItem.text }}</div>
                </div>
              </li>
            </ol>
          </div>

          <div v-if="activeScopeCard.methods?.length" class="methods-wrap">
            <p class="methods-caption">Протоколы и стандарты проверки (нажать, чтобы открыть):</p>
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
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', system-ui, sans-serif;
  padding: 0 0 112px;
}

.shell {
  width: min(1040px, calc(100vw - 32px));
  margin: 0 auto;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 0 14px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--light-ink);
  text-decoration: none;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.brand-mark {
  width: 24px;
  height: 24px;
}

.back-home {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 999px;
  background: var(--light-paper);
  color: var(--light-ink);
  text-decoration: none;
  font-size: 13px;
  font-weight: 500;
  transition: background 0.16s ease;
}

.back-home:hover {
  background: var(--light-plate);
}

.back-home svg {
  width: 14px;
  height: 14px;
}

.hero {
  background: var(--light-paper);
  border-radius: 24px;
  padding: 22px 24px 20px;
  box-shadow: 0 2px 14px rgba(17, 17, 15, 0.03);
}

.hero-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.hero-title {
  margin: 0;
  font-size: clamp(28px, 4.4vw, 42px);
  font-weight: 600;
  line-height: 1.06;
  letter-spacing: -0.03em;
}

.ticket-strip {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.ticket-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--light-plate);
  color: var(--light-muted);
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.ticket-colon {
  display: inline-block;
  margin: 0 1px;
  animation: ticketBlink 1.15s steps(1, end) infinite;
}

@keyframes ticketBlink {
  0%, 49% {
    opacity: 1;
  }
  50%, 100% {
    opacity: 0.2;
  }
}

.ticket-pill.is-dark {
  background: var(--light-ink);
  color: var(--light-on-ink);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-weight: 600;
}

.step-pill {
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--light-plate);
  color: var(--light-muted);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.controls-bar {
  margin-top: 18px;
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 10px;
}

.picker {
  position: relative;
}

.picker.is-deal {
  flex: 1 1 250px;
  max-width: 340px;
}

.picker.is-market {
  flex: 1 1 220px;
  max-width: 300px;
}

.picker-btn {
  width: 100%;
  min-height: 52px;
  padding: 10px 18px;
  border-radius: 999px;
  border: 0;
  background: var(--light-field);
  color: var(--light-ink);
  font: inherit;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  cursor: pointer;
  transition: background 0.16s ease;
}

.picker-btn:hover {
  background: var(--light-plate);
}

.picker-btn.is-primary-pick {
  background: var(--light-ink);
  color: var(--light-on-ink);
}

.picker-btn.is-primary-pick:hover {
  background: #23271e;
}

.picker-val {
  display: block;
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.picker-chev {
  width: 16px;
  height: 16px;
  color: var(--light-muted);
  flex: none;
  transition: transform 0.2s ease;
}

.picker-btn.is-primary-pick .picker-chev {
  color: rgba(235, 241, 229, 0.78);
}

.picker.open .picker-chev {
  transform: rotate(180deg);
}

.picker-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  min-width: 100%;
  width: max(100%, 270px);
  padding: 6px;
  border-radius: 18px;
  background: var(--light-paper);
  box-shadow: 0 18px 44px rgba(17, 17, 15, 0.16);
  z-index: 30;
  display: grid;
  gap: 2px;
}

.picker-menu.is-scroll {
  max-height: 300px;
  overflow-y: auto;
}

.picker-opt {
  width: 100%;
  padding: 10px 12px;
  border-radius: 12px;
  border: 0;
  background: transparent;
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
  cursor: pointer;
}

.picker-opt:hover {
  background: var(--light-field);
}

.picker-opt.selected {
  background: var(--light-plate);
  font-weight: 600;
}

.picker-check {
  width: 15px;
  height: 15px;
  flex: none;
}

.price-pill {
  flex: 0 1 auto;
  min-height: 52px;
  padding: 7px 18px;
  border-radius: 999px;
  border: 0;
  background: var(--light-plate);
  color: var(--light-ink);
  font: inherit;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 1px;
  cursor: pointer;
  transition: background 0.16s ease;
}

.price-pill:hover {
  background: var(--light-tick);
}

.price-pill-top {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.price-pill-main {
  font-size: 16px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
  white-space: nowrap;
}

.price-pill-ico {
  width: 14px;
  height: 14px;
  color: var(--light-muted);
  flex: none;
}

.price-pill-sub {
  font-size: 11px;
  font-weight: 500;
  line-height: 1.15;
  color: var(--light-muted);
  white-space: nowrap;
}

.hero-sub {
  margin: 14px 0 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--light-muted);
}

.hero-mod-link {
  display: inline;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--light-ink);
  font: inherit;
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: rgba(20, 24, 16, 0.35);
  text-underline-offset: 3px;
  cursor: pointer;
  transition: text-decoration-color 0.16s ease, opacity 0.16s ease;
}

.hero-mod-link:hover {
  text-decoration-color: var(--light-ink);
  opacity: 0.85;
}

.ready-banner {
  margin-top: 16px;
  width: 100%;
  padding: 16px 20px;
  border-radius: 20px;
  border: 0;
  background: var(--light-ink);
  color: #ffffff;
  font: inherit;
  display: flex;
  align-items: center;
  gap: 14px;
  text-align: left;
  cursor: pointer;
  transition: background 0.16s ease, transform 0.16s ease;
}

.ready-banner:hover {
  background: #23271e;
}

.ready-banner-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.ready-banner-icon svg {
  width: 21px;
  height: 21px;
}

.ready-banner-body {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  flex: 1;
}

.ready-banner-title {
  font-size: 15px;
  font-weight: 600;
  color: #ffffff;
  line-height: 1.25;
}

.ready-banner-text {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.86);
  line-height: 1.4;
}

.ready-banner-chevron {
  width: 24px;
  height: 24px;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.ready-banner-chevron svg {
  width: 22px;
  height: 22px;
}

.stage {
  margin-top: 16px;
}

.scope-board {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.scope-legend {
  display: none;
}

.scope-col-head {
  padding: 2px 4px;
}

.scope-col-head h2 {
  margin: 0;
  font-size: clamp(19px, 2.5vw, 23px);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.scope-mobile-head {
  padding: 4px 4px 0;
}

.scope-mobile-tag {
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
  color: var(--light-ink);
}

.module-rows {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.module-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.module-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--light-muted);
  padding: 2px 0;
}

.module-arrow svg {
  width: 22px;
  height: 22px;
}

.arrow-desktop {
  display: none;
}

.arrow-mobile {
  display: block;
}

.scope-card {
  background: var(--light-paper);
  border-radius: 20px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  height: 100%;
}

.scope-card.is-deliver {
  background: var(--light-paper);
}

.scope-card-top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.scope-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--light-field);
  color: var(--light-muted);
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
  background: #3B4D2B;
  color: #EBF1E5;
  font-size: 11px;
  font-weight: 600;
}

.scope-card h3 {
  margin: 12px 0 0;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.015em;
  line-height: 1.25;
}

.scope-card p {
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 1.48;
  color: var(--light-muted);
}

.scope-more {
  margin-top: auto;
  padding: 7px 14px;
  border-radius: 999px;
  border: 0;
  background: var(--light-plate);
  color: var(--light-ink);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  align-self: flex-start;
  position: relative;
  top: 0;
  transition: background 0.16s ease;
}

.scope-card p + .scope-more {
  margin-top: 14px;
}

.scope-more:hover {
  background: var(--light-tick);
}

.scope-more svg {
  width: 13px;
  height: 13px;
}

@media (min-width: 820px) {
  .scope-legend {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 36px minmax(0, 1fr);
    align-items: end;
    gap: 16px;
  }

  .scope-mobile-head {
    display: none;
  }

  .module-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 36px minmax(0, 1fr);
    align-items: stretch;
    gap: 16px;
  }

  .module-arrow {
    padding: 0;
  }

  .arrow-desktop {
    display: block;
  }

  .arrow-mobile {
    display: none;
  }
}

.roadmap-box {
  margin-top: 18px;
  background: var(--light-paper);
  border-radius: 24px;
  padding: 22px 24px;
}

.roadmap-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.roadmap-head h2 {
  margin: 0;
  font-size: clamp(19px, 2.5vw, 23px);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.roadmap-sub {
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.45;
  color: var(--light-muted);
}

.roadmap-list {
  margin-top: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.roadmap-item {
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr);
  gap: 14px;
  align-items: stretch;
}

.roadmap-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.roadmap-num {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--light-plate);
  color: var(--light-ink);
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  font-variant-numeric: tabular-nums;
}

.roadmap-item.is-active .roadmap-num {
  background: var(--light-ink);
  color: var(--light-on-ink);
}

.roadmap-connector {
  flex: 1;
  width: 14px;
  min-height: 22px;
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: var(--light-muted);
}

.roadmap-line {
  flex: 1;
  width: 1.5px;
  background: currentColor;
  border-radius: 2px;
  margin-bottom: -2px;
}

.roadmap-tip {
  width: 12px;
  height: 8px;
  flex: none;
  display: block;
}

.roadmap-card {
  padding: 15px 18px;
  border-radius: 18px;
  background: var(--light-plate);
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
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.roadmap-sum {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.roadmap-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(20, 24, 16, 0.06);
  color: var(--light-ink);
  font-size: 11px;
  font-weight: 600;
}

.roadmap-pill-arrow {
  width: 12px;
  height: 12px;
  color: var(--light-muted);
  flex: none;
}

.roadmap-term {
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
  white-space: nowrap;
}

.roadmap-item.is-active .roadmap-term {
  background: #ffffff;
}

.roadmap-term.is-toggle {
  border: 0;
  cursor: pointer;
  transition: background 0.16s ease;
}

.roadmap-term.is-toggle:hover {
  background: rgba(20, 24, 16, 0.1);
}

.roadmap-term-icon {
  color: var(--light-muted);
  flex: none;
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.roadmap-term-icon.is-flipped {
  transform: rotate(180deg);
}

.roadmap-card h3 {
  margin: 10px 0 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
}

.roadmap-card p {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--light-muted);
}

.form-card {
  background: var(--light-paper);
  border-radius: 24px;
  padding: 24px;
}

.form-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.form-title {
  margin: 0;
  font-size: clamp(20px, 2.8vw, 25px);
  font-weight: 600;
  letter-spacing: -0.02em;
}

.form-sub {
  margin: 6px 0 0;
  font-size: 14px;
  line-height: 1.48;
  color: var(--light-muted);
}

.fields-grid {
  margin-top: 20px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
}

@media (min-width: 720px) {
  .fields-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px 20px;
  }

  .field-block.is-full {
    grid-column: 1 / -1;
  }
}

.field-block {
  display: flex;
  flex-direction: column;
}

.form-card > .field-block + .field-block {
  margin-top: 18px;
}

.field-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--light-ink);
  margin-bottom: 8px;
}

.field-hint {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--light-muted);
}

.field-hint.is-ok {
  color: #3B4D2B;
  font-weight: 600;
}

.tesla-switch {
  display: flex;
  align-items: stretch;
  padding: 3px;
  border-radius: 14px;
  background: var(--light-plate);
  gap: 3px;
  width: 100%;
}

.tesla-switch.is-compact {
  max-width: 440px;
}

.tesla-switch-btn {
  flex: 1 1 0;
  min-width: 0;
  min-height: 40px;
  padding: 8px 12px;
  border-radius: 11px;
  border: 0;
  background: transparent;
  color: var(--light-muted);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.25;
  text-align: center;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
}

.tesla-switch-btn:hover {
  color: var(--light-ink);
}

.tesla-switch-btn.active {
  background: var(--light-ink);
  color: var(--light-on-ink);
  font-weight: 600;
  box-shadow: 0 2px 6px rgba(17, 17, 15, 0.12);
}

.chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.choice-chip {
  padding: 9px 14px;
  border-radius: 12px;
  border: 0;
  background: var(--light-field);
  color: var(--light-ink);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.choice-chip:hover {
  background: var(--light-plate);
}

.choice-chip.active {
  background: var(--light-ink);
  color: var(--light-on-ink);
}

.text-input {
  width: 100%;
  min-height: 46px;
  padding: 11px 14px;
  border-radius: 12px;
  border: 0;
  background: var(--light-field);
  color: var(--light-ink);
  font: inherit;
  font-size: 15px;
  transition: background 0.16s ease;
}

.text-input::placeholder {
  color: var(--light-quiet);
}

.text-input:focus {
  outline: none;
  background: var(--light-plate);
}

.reassure {
  margin: 20px 0 0;
  padding: 14px 16px;
  border-radius: 16px;
  background: var(--light-plate);
  list-style: none;
  display: grid;
  gap: 12px;
}

.reassure li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 13px;
  line-height: 1.4;
  color: var(--light-ink);
}

.reassure svg {
  width: 15px;
  height: 15px;
  margin-top: 2px;
  color: var(--light-ink);
  flex: none;
}

.reassure-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.reassure-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--light-ink);
}

.reassure-text {
  font-size: 12px;
  color: var(--light-muted);
}

.consent {
  margin-top: 16px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 12px;
  line-height: 1.45;
  color: var(--light-muted);
  cursor: pointer;
}

.consent input {
  margin-top: 2px;
  width: 16px;
  height: 16px;
  accent-color: var(--light-ink);
  flex: none;
}

.consent-link {
  color: var(--light-ink);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.consent-link:hover {
  opacity: 0.78;
}

.form-err {
  margin: 12px 0 0;
  font-size: 13px;
  font-weight: 500;
  color: #b42318;
}

.rail {
  margin-top: 20px;
}

.sent-card {
  background: var(--light-paper);
  border-radius: 24px;
  padding: 26px 24px;
}

.sent-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sent-card h1 {
  margin: 14px 0 0;
  font-size: clamp(24px, 3.6vw, 34px);
  font-weight: 600;
  letter-spacing: -0.025em;
}

.sent-lead {
  margin: 8px 0 0;
  font-size: 15px;
  line-height: 1.5;
  color: var(--light-muted);
  max-width: 62ch;
}

.sent-summary {
  margin-top: 20px;
  border-radius: 16px;
  background: var(--light-field);
  padding: 14px 16px;
  display: grid;
  gap: 10px;
}

.sent-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  font-size: 13px;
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

.btn-primary,
.btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 0 20px;
  border-radius: 999px;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
}

.btn-primary {
  background: var(--light-ink);
  color: var(--light-on-ink);
  border: 0;
}

.btn-ghost {
  background: var(--light-plate);
  color: var(--light-ink);
  border: 0;
}

.sb {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--light-ink);
  color: var(--light-on-ink);
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  box-shadow: 0 -8px 28px rgba(17, 17, 15, 0.22);
  z-index: 25;
}

.sb-in {
  width: min(1040px, 100%);
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.sb-info {
  border: 0;
  background: transparent;
  padding: 0;
  font: inherit;
  color: var(--light-on-ink);
  text-align: left;
  cursor: pointer;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.sb-top {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sb-sum {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: #ffffff;
}

.sb-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(235, 241, 229, 0.14);
  color: var(--light-on-ink);
  white-space: nowrap;
}

.sb-sub {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: rgba(235, 241, 229, 0.78);
}

.sb-more {
  color: #ffffff;
  font-weight: 500;
  text-decoration: underline;
  text-decoration-color: rgba(255, 255, 255, 0.42);
  text-underline-offset: 2px;
}

.sb-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

.sb-back {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 0;
  background: rgba(235, 241, 229, 0.14);
  color: #ffffff;
  font: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: none;
  padding: 0;
  transition: background 0.16s ease;
}

.sb-back:hover {
  background: rgba(235, 241, 229, 0.24);
}

.sb-back svg {
  width: 21px;
  height: 21px;
}

.sb-cta {
  min-height: 48px;
  padding: 0 22px;
  border-radius: 999px;
  border: 0;
  background: #ffffff;
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.22s ease, color 0.22s ease, opacity 0.22s ease, transform 0.16s ease;
}

.sb-cta:hover {
  background: var(--light-field);
}

.sb-cta.is-muted {
  background: rgba(235, 241, 229, 0.22);
  color: rgba(235, 241, 229, 0.62);
}

.sb-cta.is-muted:hover {
  background: rgba(235, 241, 229, 0.3);
}

.sb-cta.is-ready {
  background: #ffffff;
  color: var(--light-ink);
  box-shadow: 0 4px 18px rgba(235, 241, 229, 0.28);
}

.sb-cta.is-ready:hover {
  background: var(--light-field);
}

.sb-cta:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.sb-cta svg {
  width: 22px;
  height: 22px;
  flex: none;
}

.modal-scrim {
  position: fixed;
  inset: 0;
  background: rgba(17, 17, 15, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 60;
}

.modal-box {
  width: min(560px, 100%);
  max-height: 86dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--light-paper);
  color: var(--light-ink);
  border-radius: 24px;
  padding: 22px;
  box-shadow: 0 24px 64px rgba(17, 17, 15, 0.24);
}

.modal-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.modal-top.is-right {
  justify-content: flex-end;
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
  letter-spacing: -0.02em;
}

.modal-box h3.is-flush {
  margin-top: 2px;
}

.modal-lead {
  margin: 8px 0 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--light-muted);
}

.modal-out.is-inverted {
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 16px;
  background: var(--light-ink);
  color: #C8D9B8;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.modal-out.is-inverted .modal-out-k {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: rgba(235, 241, 229, 0.72);
}

.modal-out-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 7px;
}

.modal-out-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  color: #C8D9B8;
}

.modal-out-item svg {
  width: 16px;
  height: 16px;
  margin-top: 1px;
  color: #C8D9B8;
  flex: none;
}

.modal-list {
  margin: 16px 0 0;
  padding: 0 0 0 18px;
  display: grid;
  gap: 10px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--light-ink);
}

.retro-block {
  margin-top: 16px;
  padding-top: 14px;
}

.retro-heading {
  margin: 0 0 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--light-muted);
}

.retro-steps {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 8px;
}

.retro-steps.is-checklist {
  margin-top: 16px;
}

.retro-step {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--light-plate);
}

.retro-step-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  flex: none;
}

.retro-step-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.retro-step-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--light-ink);
}

.retro-step-text {
  font-size: 12px;
  line-height: 1.45;
  color: var(--light-muted);
}

.methods-wrap {
  margin-top: 16px;
  padding-top: 14px;
}

.methods-caption {
  margin: 0 0 10px;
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
  padding: 7px 13px;
  border-radius: 999px;
  border: 0;
  background: var(--light-plate);
  color: var(--light-ink);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease;
}

.method-pill:hover {
  background: var(--light-tick);
}

.method-pill.active {
  background: #3B4D2B;
  color: #EBF1E5;
}

.method-pill svg {
  width: 13px;
  height: 13px;
  transition: transform 0.2s ease;
}

.method-pill.active svg {
  transform: rotate(180deg);
}

.method-panel {
  margin-top: 12px;
  padding: 14px 16px;
  border-radius: 16px;
  background: var(--light-plate);
}

.method-panel-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--light-ink);
}

.method-panel-sub {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--light-muted);
}

.method-panel-steps {
  margin: 10px 0 0;
  padding: 0 0 0 17px;
  display: grid;
  gap: 6px;
  font-size: 13px;
  line-height: 1.45;
  color: var(--light-ink);
}

.method-panel-out {
  margin-top: 10px;
  padding-top: 10px;
  font-size: 12px;
  line-height: 1.45;
  color: var(--light-ink);
}
</style>
