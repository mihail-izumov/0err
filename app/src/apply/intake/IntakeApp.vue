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
const ticketTimestamp = ref(ticketMeta.timestamp)
const ticketTimeParts = computed(() => {
  const idx = ticketTimestamp.value.indexOf(':')
  if (idx === -1) return { before: ticketTimestamp.value, after: '' }
  return {
    before: ticketTimestamp.value.slice(0, idx),
    after: ticketTimestamp.value.slice(idx + 1),
  }
})

const hasSubmittedOnce = ref(false)
const isEditedSubmission = ref(false)
const initialSubmittedTime = ref('')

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
  if (isContactStep.value) {
    return hasSubmittedOnce.value ? 'Обновить заявку' : 'Отправить заявку'
  }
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

function markSubmittedState() {
  const freshMeta = generateTicketMeta()
  ticketTimestamp.value = freshMeta.timestamp
  if (!hasSubmittedOnce.value) {
    hasSubmittedOnce.value = true
    initialSubmittedTime.value = freshMeta.timestamp
    isEditedSubmission.value = false
  } else {
    isEditedSubmission.value = true
  }
}

async function submit() {
  tried.value = true
  sendErr.value = ''
  if (error.value) return

  sending.value = true
  const partnerRef = readPartnerRef()
  const isUpdate = hasSubmittedOnce.value
  const noteStr = isUpdate
    ? `ИЗМЕНЕНИЕ ЗАЯВКИ · Талон ${ticketId} (первая отправка в ${initialSubmittedTime.value})`
    : `Талон ${ticketId}`

  const extraRows: { label: string; value: string }[] = [
    { label: 'Статус', value: noteStr },
    { label: 'Талон', value: `${ticketId} (${ticketTimestamp.value})` },
    { label: 'Имя', value: name.value.trim() },
    { label: 'Роль', value: effectiveRole.value },
    { label: 'Канал связи', value: channel.value },
    { label: 'Телефон', value: phone.value.trim() },
    { label: 'E-mail', value: email.value.trim() },
    {
      label: 'Плательщик',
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
    await postApplication({
      deal: currentDealLabel.value,
      price: rubles.value ? `${rubles.value.toLocaleString('ru-RU')} ₽` : 'По расчёту',
      market: showMarketPicker.value ? currentMarketLabel.value : 'Все рынки',
      premises: intent.value === 'sell' ? premises.value : '',
      checks: intent.value === 'sell' ? pickedChecks.value.join(', ') : '',
      link: intent.value === 'sell' ? link.value.trim() : '',
      goal: '',
      limits: '',
      growthLink: '',
      name: name.value.trim(),
      role: effectiveRole.value,
      phone: phone.value.trim(),
      channel: channel.value,
      email: email.value.trim(),
      inn: paymentMethod.value === 'invoice' ? innClean.value : '',
      partnerRef,
      paymentMethod: paymentMethod.value,
      taskNote: noteStr,
    })

    markSubmittedState()
    sent.value = true
    mailFallback.value = false
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (err) {
    const msg = err instanceof Error ? err.message : ''
    if (msg === 'empty') {
      markSubmittedState()
      mailFallback.value = true
      sent.value = true
      window.location.href = letterHref(
        summary.value,
        extraRows,
        `${isUpdate ? 'ИЗМЕНЕНИЕ · ' : ''}Талон ${ticketId} — ${currentDealLabel.value}`,
      )
    } else if (typeof navigator !== 'undefined' && navigator.onLine !== false) {
      markSubmittedState()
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
        <h1>
          {{
            mailFallback
              ? 'Открыли почтовый клиент'
              : isEditedSubmission
                ? 'Параметры заявки обновлены'
                : 'Заявка принята в работу'
          }}
        </h1>
        <p class="sent-lead">
          {{
            mailFallback
              ? 'Отправьте сформированное письмо — мы зафиксируем талон и свяжемся в выбранном канале.'
              : isEditedSubmission
                ? `Обновили данные по талону ${ticketId}. Ведущий аналитик учтёт новые параметры перед 30-минутным телемостом.`
                : `Зафиксировали запрос по талону ${ticketId}. Ведущий аналитик свяжется с вами в ${channel} или по телефону, чтобы согласовать время 30-минутного телемоста.`
          }}
        </p>

        <div class="sent-summary">
          <div v-for="row in summary" :key="row.label" class="sent-row">
            <span class="sent-k">{{ row.label }}</span>
            <span class="sent-v">{{ row.value }}</span>
          </div>
          <div class="sent-row">
            <span class="sent-k">Плательщик</span>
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
                <span v-if="hasSubmittedOnce" class="ticket-pill is-editing">Редактирование заявки</span>
                <span v-else class="ticket-pill">Слот открыт</span>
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
  min-height: 100svh;
  padding: clamp(20px, 4vw, 40px) clamp(16px, 4vw, 32px) calc(120px + env(safe-area-inset-bottom, 0px));
  background: var(--light-field);
  color: var(--light-ink);
  font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.shell {
  max-width: 1040px;
  margin: 0 auto;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: clamp(24px, 4vw, 40px);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--light-ink);
  font-weight: 600;
  font-size: 16px;
  letter-spacing: -0.01em;
}

.brand-mark {
  width: 28px;
  height: 28px;
  flex: none;
}

.back-home {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 999px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  color: var(--light-ink);
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: background 0.16s ease, border-color 0.16s ease;
}

.back-home svg {
  width: 16px;
  height: 16px;
}

.back-home:hover {
  background: var(--light-plate);
  border-color: rgba(23, 29, 20, 0.18);
}

.hero {
  margin-bottom: clamp(24px, 4vw, 34px);
}

.hero-top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.hero-copy {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.hero-title {
  margin: 0;
  font-size: clamp(28px, 4.6vw, 44px);
  font-weight: 600;
  line-height: 1.08;
  letter-spacing: -0.03em;
}

.ticket-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.ticket-pill {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 11px;
  border-radius: 999px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  color: var(--light-muted);
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.ticket-pill.is-dark {
  background: var(--light-ink);
  border-color: var(--light-ink);
  color: var(--light-on-ink);
  font-weight: 600;
}

.ticket-pill.is-editing {
  background: #3B4D2B;
  border-color: #3B4D2B;
  color: #EBF1E5;
  font-weight: 600;
}

.ticket-colon {
  display: inline-block;
  animation: ticketBlink 1.1s steps(1, end) infinite;
}

@keyframes ticketBlink {
  0%, 49% {
    opacity: 1;
  }
  50%, 100% {
    opacity: 0.18;
  }
}

.step-pill {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  color: var(--light-muted);
  font-size: 13px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.controls-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

.picker {
  position: relative;
}

.picker-btn {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 12px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.16s ease, background 0.16s ease;
}

.picker-btn.is-primary-pick {
  background: var(--light-ink);
  border-color: var(--light-ink);
  color: var(--light-on-ink);
}

.picker-btn:hover {
  border-color: rgba(23, 29, 20, 0.24);
}

.picker-btn.is-primary-pick:hover {
  background: #232b1f;
  border-color: #232b1f;
}

.picker-chev {
  width: 15px;
  height: 15px;
  color: var(--light-muted);
  transition: transform 0.18s ease;
}

.picker-btn.is-primary-pick .picker-chev {
  color: rgba(247, 250, 243, 0.72);
}

.picker.open .picker-chev {
  transform: rotate(180deg);
}

.picker-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 30;
  min-width: 240px;
  padding: 6px;
  border-radius: 14px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  box-shadow: 0 14px 34px rgba(23, 29, 20, 0.14);
}

.picker-menu.is-scroll {
  max-height: 290px;
  overflow-y: auto;
}

.picker-opt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 40px;
  padding: 8px 12px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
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
  color: var(--light-ink);
  flex: none;
}

.price-pill {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 1px;
  min-height: 44px;
  padding: 5px 15px;
  border-radius: 12px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  color: var(--light-ink);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease;
}

.price-pill:hover {
  background: var(--light-plate);
  border-color: rgba(23, 29, 20, 0.22);
}

.price-pill-top {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.price-pill-main {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}

.price-pill-ico {
  width: 14px;
  height: 14px;
  color: var(--light-muted);
  flex: none;
}

.price-pill-sub {
  font-size: 11.5px;
  line-height: 1.15;
  color: var(--light-muted);
}

.hero-sub {
  margin: 0;
  max-width: 720px;
  font-size: clamp(15px, 2vw, 17px);
  line-height: 1.5;
  color: var(--light-muted);
}

.hero-mod-link {
  display: inline;
  padding: 0;
  border: 0;
  border-bottom: 1px dashed rgba(23, 29, 20, 0.36);
  background: transparent;
  color: var(--light-ink);
  font: inherit;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.hero-mod-link:hover {
  border-bottom-style: solid;
  border-bottom-color: var(--light-ink);
}

.stage {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.scope-board {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.scope-legend {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 32px minmax(0, 1fr);
  gap: 16px;
}

.scope-col-head {
  padding: 0 4px;
}

.scope-col-head h2 {
  margin: 0;
  font-size: clamp(19px, 2.5vw, 23px);
  font-weight: 600;
  letter-spacing: -0.02em;
}

.scope-mobile-head {
  display: none;
}

.scope-mobile-tag {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--light-muted);
  padding: 0 4px;
}

.module-rows {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.module-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 32px minmax(0, 1fr);
  align-items: stretch;
  gap: 16px;
}

.module-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--light-muted);
}

.module-arrow svg {
  width: 22px;
  height: 22px;
}

.arrow-mobile {
  display: none;
}

.scope-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 20px;
  border-radius: 16px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
}

.scope-card.is-deliver {
  background: #f5f8f2;
}

.scope-card-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.scope-badge {
  display: inline-flex;
  align-items: center;
  min-height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  background: var(--light-plate);
  color: var(--light-ink);
  font-size: 12px;
  font-weight: 600;
}

.scope-badge.is-dark {
  background: var(--light-ink);
  color: var(--light-on-ink);
}

.scope-guarantee {
  display: inline-flex;
  align-items: center;
  min-height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  background: #3B4D2B;
  color: #EBF1E5;
  font-size: 12px;
  font-weight: 600;
}

.scope-card h3 {
  margin: 0 0 6px;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.015em;
}

.scope-card p {
  margin: 0 0 14px;
  font-size: 14px;
  line-height: 1.48;
  color: var(--light-muted);
}

.scope-more {
  margin-top: auto;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--light-line);
  background: var(--light-field);
  color: var(--light-ink);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease;
}

.scope-more svg {
  width: 14px;
  height: 14px;
}

.scope-more:hover {
  background: var(--light-plate);
  border-color: rgba(23, 29, 20, 0.22);
}

.ready-banner {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 18px 20px;
  border-radius: 16px;
  background: var(--light-ink);
  border: 1px solid var(--light-ink);
  color: var(--light-on-ink);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.16s ease, transform 0.16s ease;
}

.ready-banner:hover {
  background: #232b1f;
}

.ready-banner-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: rgba(247, 250, 243, 0.12);
  color: var(--light-on-ink);
  flex: none;
}

.ready-banner-icon svg {
  width: 20px;
  height: 20px;
}

.ready-banner-body {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  flex: 1;
}

.ready-banner-title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.25;
}

.ready-banner-text {
  font-size: 14px;
  line-height: 1.4;
  color: rgba(247, 250, 243, 0.78);
}

.ready-banner-chevron {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: rgba(247, 250, 243, 0.72);
  flex: none;
}

.ready-banner-chevron svg {
  width: 20px;
  height: 20px;
}

.roadmap-box {
  padding: clamp(20px, 3.5vw, 28px);
  border-radius: 20px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
}

.roadmap-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 20px;
}

.roadmap-head h2 {
  margin: 0;
  font-size: clamp(19px, 2.5vw, 23px);
  font-weight: 600;
  line-height: 1.18;
  letter-spacing: -0.02em;
}

.roadmap-sub {
  margin: 0;
  font-size: clamp(19px, 2.5vw, 23px);
  font-weight: 600;
  line-height: 1.18;
  letter-spacing: -0.02em;
  color: var(--light-muted);
}

.roadmap-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.roadmap-item {
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr);
  gap: 14px;
}

.roadmap-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.roadmap-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: var(--light-field);
  border: 1px solid var(--light-line);
  color: var(--light-ink);
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  flex: none;
}

.roadmap-item.is-active .roadmap-num {
  background: var(--light-ink);
  border-color: var(--light-ink);
  color: var(--light-on-ink);
}

.roadmap-connector {
  flex: 1;
  width: 14px;
  min-height: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 4px 0;
  color: var(--light-muted);
}

.roadmap-line {
  flex: 1;
  width: 1.5px;
  background: rgba(23, 29, 20, 0.24);
}

.roadmap-tip {
  width: 12px;
  height: 8px;
  flex: none;
  margin-top: -1px;
  color: rgba(23, 29, 20, 0.36);
}

.roadmap-card {
  padding: 16px 18px;
  margin-bottom: 12px;
  border-radius: 14px;
  background: #f5f8f2;
}

.roadmap-item.is-active .roadmap-card {
  background: var(--light-field);
}

.roadmap-item:last-child .roadmap-card {
  margin-bottom: 0;
}

.roadmap-card-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.roadmap-pills {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.roadmap-sum {
  font-size: 15px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.roadmap-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  font-size: 12px;
  font-weight: 500;
  color: var(--light-muted);
}

.roadmap-pill-arrow {
  width: 12px;
  height: 12px;
  color: var(--light-ink);
}

.roadmap-term {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  font-size: 12px;
  font-weight: 500;
  color: var(--light-ink);
}

.roadmap-term.is-toggle {
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease;
}

.roadmap-term.is-toggle:hover {
  background: var(--light-plate);
  border-color: rgba(23, 29, 20, 0.24);
}

.roadmap-term-icon {
  width: 13px;
  height: 13px;
  color: var(--light-muted);
  transition: transform 0.22s ease;
  flex: none;
}

.roadmap-term-icon.is-flipped {
  transform: rotate(180deg);
}

.roadmap-card h3 {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
}

.roadmap-card p {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  color: var(--light-muted);
}

.form-card {
  padding: clamp(20px, 3.5vw, 30px);
  border-radius: 20px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
}

.form-head {
  margin-bottom: 20px;
}

.form-title {
  margin: 0 0 6px;
  font-size: clamp(20px, 2.8vw, 24px);
  font-weight: 600;
  letter-spacing: -0.02em;
}

.form-sub {
  margin: 0;
  font-size: 14px;
  line-height: 1.48;
  color: var(--light-muted);
}

.fields-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.field-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-block.is-full {
  grid-column: 1 / -1;
}

.field-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--light-muted);
}

.text-input {
  width: 100%;
  min-height: 46px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid transparent;
  background: var(--light-field);
  color: var(--light-ink);
  font: inherit;
  font-size: 15px;
  transition: border-color 0.16s ease, background 0.16s ease;
}

.text-input::placeholder {
  color: var(--light-quiet);
}

.text-input:focus {
  outline: none;
  background: #f5f8f2;
  border-color: rgba(23, 29, 20, 0.35);
}

.field-hint {
  margin: 0;
  font-size: 12.5px;
  color: var(--light-muted);
}

.field-hint.is-ok {
  color: #3B4D2B;
  font-weight: 500;
}

.chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.choice-chip {
  min-height: 40px;
  padding: 8px 14px;
  border-radius: 10px;
  border: 1px solid var(--light-line);
  background: var(--light-field);
  color: var(--light-ink);
  font: inherit;
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.choice-chip.active {
  background: var(--light-ink);
  border-color: var(--light-ink);
  color: var(--light-on-ink);
}

.tesla-switch {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 4px;
  padding: 4px;
  border-radius: 12px;
  background: var(--light-field);
  border: 1px solid var(--light-line);
}

.tesla-switch.is-compact {
  max-width: 440px;
}

.tesla-switch-btn {
  min-height: 38px;
  padding: 0 12px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--light-muted);
  font: inherit;
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
}

.tesla-switch-btn.active {
  background: var(--light-ink);
  color: var(--light-on-ink);
  box-shadow: 0 2px 8px rgba(23, 29, 20, 0.14);
}

.reassure {
  list-style: none;
  margin: 20px 0 18px;
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--light-field);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.reassure li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.reassure svg {
  width: 16px;
  height: 16px;
  margin-top: 2px;
  color: #3B4D2B;
  flex: none;
}

.reassure-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.reassure-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.25;
  color: var(--light-ink);
}

.reassure-text {
  font-size: 13px;
  line-height: 1.38;
  color: var(--light-muted);
}

.consent {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 13px;
  line-height: 1.45;
  color: var(--light-muted);
  cursor: pointer;
}

.consent input {
  width: 18px;
  height: 18px;
  margin-top: 2px;
  accent-color: var(--light-ink);
  flex: none;
}

.consent-link {
  color: var(--light-ink);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.consent-link:hover {
  color: #3B4D2B;
}

.form-err {
  margin: 14px 0 0;
  padding: 10px 14px;
  border-radius: 10px;
  background: rgba(185, 28, 28, 0.08);
  color: #991b1b;
  font-size: 13.5px;
  font-weight: 500;
}

.rail {
  margin-top: 28px;
}

.sent-card {
  padding: clamp(24px, 4vw, 36px);
  border-radius: 20px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
}

.sent-head {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.sent-card h1 {
  margin: 0 0 10px;
  font-size: clamp(26px, 4vw, 34px);
  font-weight: 600;
  letter-spacing: -0.025em;
}

.sent-lead {
  margin: 0 0 20px;
  max-width: 620px;
  font-size: 15.5px;
  line-height: 1.5;
  color: var(--light-muted);
}

.sent-summary {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 18px;
  border-radius: 14px;
  background: var(--light-field);
  margin-bottom: 22px;
}

.sent-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  font-size: 14px;
}

.sent-k {
  color: var(--light-muted);
}

.sent-v {
  font-weight: 600;
  text-align: right;
}

.sent-actions {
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
  font-size: 14.5px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.btn-primary {
  background: var(--light-ink);
  border: 1px solid var(--light-ink);
  color: var(--light-on-ink);
}

.btn-ghost {
  background: var(--light-field);
  border: 1px solid var(--light-line);
  color: var(--light-ink);
}

.sb {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  padding: 10px clamp(12px, 3vw, 24px) calc(12px + env(safe-area-inset-bottom, 0px));
  background: linear-gradient(180deg, rgba(235, 241, 229, 0) 0%, rgba(235, 241, 229, 0.94) 36%, rgba(235, 241, 229, 0.99) 100%);
  pointer-events: none;
}

.sb-in {
  max-width: 1040px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px 10px 16px;
  border-radius: 18px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  box-shadow: 0 16px 36px rgba(23, 29, 20, 0.24);
  pointer-events: auto;
}

.sb-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.sb-top {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
}

.sb-sum {
  font-size: 16px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.sb-tag {
  font-size: 12.5px;
  color: rgba(247, 250, 243, 0.72);
}

.sb-sub {
  font-size: 12.5px;
  color: rgba(247, 250, 243, 0.85);
}

.sb-more {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.sb-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

.sb-back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: 1px solid rgba(247, 250, 243, 0.2);
  background: rgba(247, 250, 243, 0.08);
  color: var(--light-on-ink);
  cursor: pointer;
}

.sb-back svg {
  width: 19px;
  height: 19px;
}

.sb-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 18px;
  border-radius: 12px;
  border: 0;
  background: var(--light-on-ink);
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease, opacity 0.18s ease;
}

.sb-cta.is-muted {
  background: rgba(247, 250, 243, 0.2);
  color: rgba(247, 250, 243, 0.72);
}

.sb-cta.is-ready {
  background: var(--light-on-ink);
  color: var(--light-ink);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);
}

.sb-cta svg {
  width: 18px;
  height: 18px;
}

.sb-cta:disabled {
  opacity: 0.6;
  cursor: wait;
}

.modal-scrim {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(23, 29, 20, 0.48);
  backdrop-filter: blur(4px);
}

.modal-box {
  width: 100%;
  max-width: 600px;
  max-height: min(86svh, 760px);
  overflow-y: auto;
  padding: 22px 24px 26px;
  border-radius: 20px;
  background: var(--light-paper);
  color: var(--light-ink);
  box-shadow: 0 24px 60px rgba(23, 29, 20, 0.28);
}

.modal-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.modal-top.is-right {
  justify-content: flex-end;
  margin-bottom: 4px;
}

.modal-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.modal-x {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 999px;
  border: 1px solid var(--light-line);
  background: var(--light-field);
  color: var(--light-ink);
  cursor: pointer;
}

.modal-x svg {
  width: 18px;
  height: 18px;
}

.modal-box h3 {
  margin: 0 0 8px;
  font-size: 21px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.modal-box h3.is-flush {
  margin-top: 0;
}

.modal-lead {
  margin: 0 0 16px;
  font-size: 14.5px;
  line-height: 1.5;
  color: var(--light-muted);
}

.modal-out {
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--light-field);
  margin-bottom: 16px;
}

.modal-out.is-inverted {
  background: var(--light-ink);
  color: var(--light-on-ink);
}

.modal-out-k {
  display: block;
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--light-muted);
}

.modal-out.is-inverted .modal-out-k {
  color: rgba(247, 250, 243, 0.65);
}

.modal-out-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.modal-out-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 14px;
  line-height: 1.4;
  color: #C8D9B8;
}

.modal-out-item svg {
  width: 16px;
  height: 16px;
  margin-top: 2px;
  color: #C8D9B8;
  flex: none;
}

.modal-list {
  margin: 0 0 16px;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 14px;
  line-height: 1.48;
  color: var(--light-ink);
}

.retro-block {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--light-line);
}

.retro-heading {
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 600;
}

.retro-steps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.retro-step {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr);
  gap: 10px;
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--light-field);
}

.retro-step-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font-size: 11.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.retro-step-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 2px;
}

.retro-step-text {
  font-size: 13px;
  line-height: 1.42;
  color: var(--light-muted);
}

.methods-wrap {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--light-line);
}

.methods-caption {
  margin: 0 0 10px;
  font-size: 13px;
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
  min-height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--light-line);
  background: var(--light-plate);
  color: var(--light-ink);
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.method-pill svg {
  width: 14px;
  height: 14px;
  transition: transform 0.16s ease;
}

.method-pill.active {
  background: #3B4D2B;
  border-color: #3B4D2B;
  color: #EBF1E5;
}

.method-pill.active svg {
  transform: rotate(180deg);
}

.method-panel {
  margin-top: 12px;
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--light-plate);
}

.method-panel-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 4px;
}

.method-panel-sub {
  margin: 0 0 10px;
  font-size: 13px;
  color: var(--light-muted);
}

.method-panel-steps {
  margin: 0 0 10px;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 13.5px;
  line-height: 1.42;
}

.method-panel-out {
  font-size: 13px;
  line-height: 1.42;
}

@media (max-width: 780px) {
  .scope-legend {
    display: none;
  }

  .scope-mobile-head {
    display: block;
  }

  .module-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }

  .arrow-desktop {
    display: none;
  }

  .arrow-mobile {
    display: block;
  }

  .fields-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 520px) {
  .sb-in {
    padding: 8px 10px 8px 14px;
  }

  .sb-cta {
    padding: 0 14px;
    font-size: 13.5px;
  }

  .sent-row {
    flex-direction: column;
    gap: 2px;
  }

  .sent-v {
    text-align: left;
  }
}
</style>
