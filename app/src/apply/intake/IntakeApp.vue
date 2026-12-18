<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type { IntentId } from '../../shared/apply-request'
import type { TrackMarketId } from '../../shared/market-choice'
import { formatSum } from '../../shared/rubles'
import IntakeSheet from './IntakeSheet.vue'
import {
  CARD_ARTIFACT_SECTIONS,
  CHANNELS,
  CHECKS,
  contactError,
  DEALS,
  dealName,
  formatPhone,
  generateTicketMeta,
  hasParamsStep,
  hasRoleField,
  innDigits,
  letterHref,
  MAIL,
  PACK_SUBTITLE,
  PACK_TITLE,
  PAYMENT_METHODS,
  paymentMethodLabel,
  PREMISES,
  priceFace,
  priceLabel,
  readRequest,
  ROLES,
  scenarioContent,
  stepTitle,
  summaryItems,
  type Channel,
  type PaymentMethod,
  type ScopeCard,
} from './model'
import { sendApplication } from './sheet'

const MARKET_OPTIONS = [
  { id: 'retail', name: 'Розница и маркетплейсы' },
  { id: 'horeca', name: 'Общепит и гостеприимство' },
  { id: 'services', name: 'Услуги и медицина' },
  { id: 'b2b', name: 'B2B-услуги и подрядчики' },
  { id: 'production', name: 'Производство и дистрибуция' },
  { id: 'it', name: 'IT, SaaS и цифровые продукты' },
  { id: 'realestate', name: 'Коммерческая недвижимость и девелопмент' },
] as const

const props = defineProps<{
  mode?: string | null
  amount?: string | null
}>()

const emit = defineEmits<{
  back: []
}>()

const INITIAL_QUERY = typeof window !== 'undefined' ? window.location.search : ''
const TICKET = generateTicketMeta()

const intent = ref<IntentId | ''>('')
const rubles = ref<number | null>(null)
const niche = ref<TrackMarketId | ''>('')

const step = ref(0)
const sheetOpen = ref(false)
const activeCard = ref<ScopeCard | null>(null)
const sending = ref(false)
const sendErr = ref('')
const sent = ref(false)
const sentVia = ref<'sheet' | 'mail'>('sheet')
const stepErr = ref('')

const form = reactive({
  premises: '',
  checks: [] as string[],
  link: '',
  goal: '',
  limits: [] as string[],
  growthLink: '',
  taskNote: '',
  paymentMethod: 'card' as PaymentMethod,
  inn: '',
  name: '',
  role: '',
  phone: '',
  email: '',
  channel: 'Telegram' as Channel,
  consent: false,
})

const showParamsStep = computed(() => hasParamsStep(intent.value))
const showRoleField = computed(() => hasRoleField(intent.value))

const steps = computed(() => {
  if (showParamsStep.value) {
    return ['Задача и контур', 'Параметры актива', 'Контакты и запись']
  }
  return ['Задача и контур', 'Контакты и запись']
})

const contactStepIndex = computed(() => (showParamsStep.value ? 2 : 1))

const formatLabel = computed(() => MARKET_OPTIONS.find((item) => item.id === niche.value)?.name ?? '')
const currentScenario = computed(() => scenarioContent(intent.value))

const currentRole = computed(() => {
  if (!showRoleField.value) return 'Собственник / Партнер'
  return form.role
})

const summary = computed(() =>
  summaryItems({
    intent: intent.value,
    rubles: rubles.value,
    format: formatLabel.value,
    premises: form.premises,
    checks: form.checks,
    link: form.link,
    goal: form.goal,
    limits: form.limits,
    growthLink: form.growthLink,
    taskNote: form.taskNote,
    paymentMethod: form.paymentMethod,
  }),
)

const isLastStep = computed(() => step.value === contactStepIndex.value)

const nextButtonLabel = computed(() => {
  if (!isLastStep.value) {
    return showParamsStep.value ? 'Перейти к параметрам' : 'Перейти к контактам'
  }
  return 'Записаться на телемост'
})

const mailUrl = computed(() =>
  letterHref(
    summary.value,
    [
      { label: 'Оплата (10 000 ₽)', value: paymentMethodLabel(form.paymentMethod) },
      ...(form.paymentMethod === 'invoice' && form.inn ? [{ label: 'ИНН', value: form.inn }] : []),
      { label: 'Контакт', value: form.name.trim() },
      { label: 'Роль', value: currentRole.value },
      { label: 'Телефон', value: form.phone },
      { label: 'E-mail', value: form.email.trim() },
      { label: 'Канал связи', value: form.channel },
    ],
    `Запрос на чекап (${TICKET.id})${intent.value ? `: ${dealName(intent.value)}` : ''}`,
  ),
)

const confirmRows = computed(() => [
  { label: 'Талон', value: `${TICKET.id} (${TICKET.timestamp})` },
  ...summary.value,
  { label: 'Оплата (10 000 ₽)', value: paymentMethodLabel(form.paymentMethod) },
  ...(form.paymentMethod === 'invoice' && form.inn ? [{ label: 'ИНН', value: form.inn }] : []),
  { label: 'Контакт', value: form.name.trim() },
  { label: 'Роль', value: currentRole.value },
  { label: 'Телефон', value: form.phone },
  { label: 'E-mail', value: form.email.trim() },
  { label: 'Канал связи', value: form.channel },
])

function formatApplyHash(data: { intent: IntentId | ''; rubles: number | null; niche: TrackMarketId | '' }): string {
  const params = new URLSearchParams()
  if (data.intent) params.set('intent', data.intent)
  if (data.rubles) params.set('rubles', String(data.rubles))
  if (data.niche) params.set('niche', data.niche)
  const str = params.toString()
  return str ? `#${str}` : ''
}

function applyHash() {
  const parsed = readRequest(window.location.hash, props.mode, props.amount, INITIAL_QUERY)
  intent.value = parsed.intent
  rubles.value = parsed.rubles
  niche.value = parsed.niche
}

function syncHash() {
  if (typeof window === 'undefined') return
  const next = formatApplyHash({ intent: intent.value, rubles: rubles.value, niche: niche.value })
  if (window.location.hash !== next) history.replaceState(null, '', next || window.location.pathname + window.location.search)
}

function toggleList(list: string[], value: string) {
  const idx = list.indexOf(value)
  if (idx >= 0) list.splice(idx, 1)
  else list.push(value)
}

function onPhoneInput(event: Event) {
  const target = event.target as HTMLInputElement
  form.phone = formatPhone(target.value)
}

function onInnInput(event: Event) {
  const target = event.target as HTMLInputElement
  form.inn = innDigits(target.value)
}

function selectIntent(id: IntentId) {
  intent.value = id
  stepErr.value = ''
  if (!hasParamsStep(id) && step.value > 1) {
    step.value = 1
  }
}

function openScopeCard(card: ScopeCard) {
  activeCard.value = card
  document.documentElement.classList.add('sheet-lock')
}

function closeScopeCard() {
  activeCard.value = null
  if (!sheetOpen.value) {
    document.documentElement.classList.remove('sheet-lock')
  }
}

function onModalKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && activeCard.value) {
    event.preventDefault()
    closeScopeCard()
  }
}

function goStep(index: number) {
  if (index === step.value) return
  if (index > step.value && !canLeave(step.value)) return
  stepErr.value = ''
  step.value = index
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function canLeave(index: number): boolean {
  if (index === 0 && !intent.value) {
    stepErr.value = 'Выберите сценарий чекапа, с которого начинаем.'
    return false
  }
  return true
}

function goNext() {
  if (!canLeave(step.value)) return
  stepErr.value = ''
  if (!isLastStep.value) {
    step.value += 1
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  submit()
}

function goPrev() {
  stepErr.value = ''
  if (step.value > 0) {
    step.value -= 1
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } else {
    emit('back')
  }
}

async function submit() {
  const err = contactError({
    name: form.name,
    role: currentRole.value,
    phone: form.phone,
    email: form.email,
    consent: form.consent,
    paymentMethod: form.paymentMethod,
    inn: form.inn,
    requireRole: showRoleField.value,
  })
  if (err) {
    stepErr.value = err
    return
  }
  stepErr.value = ''
  sendErr.value = ''
  sending.value = true
  try {
    await sendApplication({
      page: window.location.href,
      deal: dealName(intent.value),
      price: rubles.value ? formatSum(rubles.value) : '',
      format: formatLabel.value,
      premises: showParamsStep.value ? form.premises : '',
      checks: showParamsStep.value ? [...form.checks] : [],
      link: showParamsStep.value ? form.link.trim() : '',
      goal: '',
      limits: [],
      growthLink: '',
      taskNote: `[${TICKET.id}]`,
      paymentMethod: paymentMethodLabel(form.paymentMethod),
      inn: form.paymentMethod === 'invoice' ? form.inn : '',
      pack: `${PACK_TITLE} (${PACK_SUBTITLE})`,
      name: form.name.trim(),
      role: currentRole.value,
      phone: form.phone,
      email: form.email.trim(),
      channel: form.channel,
    })
    sentVia.value = 'sheet'
    sent.value = true
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (error) {
    sendErr.value =
      error instanceof Error && error.message
        ? error.message
        : `Сервис приёма временно не ответил. Попробуйте ещё раз или отправьте запрос на ${MAIL}.`
  } finally {
    sending.value = false
  }
}

function sendByMail() {
  sentVia.value = 'mail'
  sent.value = true
  window.location.href = mailUrl.value
}

function reset() {
  sent.value = false
  step.value = 0
  stepErr.value = ''
  sendErr.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

watch([intent, rubles, niche], syncHash)
watch(() => [props.mode, props.amount], applyHash)

onMounted(() => {
  applyHash()
  syncHash()
  window.addEventListener('hashchange', applyHash)
  window.addEventListener('keydown', onModalKey)
})

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', applyHash)
  window.removeEventListener('keydown', onModalKey)
  document.documentElement.classList.remove('sheet-lock')
})
</script>

<template>
  <div class="intake">
    <header class="hd">
      <div class="hd-in">
        <a class="brand" href="/" @click.prevent="emit('back')">Честная цифра</a>
        <div class="hd-right">
          <a class="back" href="/" @click.prevent="emit('back')">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
              <path d="M10 3L5 8l5 5" />
            </svg>
            На сайт
          </a>
        </div>
      </div>
    </header>

    <main v-if="!sent" class="main">
      <div class="steps" role="tablist" aria-label="Шаги заявки">
        <button
          v-for="(label, index) in steps"
          :key="label"
          class="step-btn"
          :class="{ active: step === index, done: step > index }"
          type="button"
          role="tab"
          :aria-selected="step === index"
          @click="goStep(index)"
        >
          <span class="step-num">{{ step > index ? '✓' : index + 1 }}</span>
          <span class="step-label">{{ label }}</span>
        </button>
      </div>

      <section v-if="step === 0" class="panel" aria-labelledby="s0Title">
        <div class="ticket-strip">
          <span class="ticket-pill is-code">Талон {{ TICKET.id }}</span>
          <span class="ticket-pill">{{ TICKET.timestamp }}</span>
          <span class="ticket-pill is-live">Слот открыт</span>
        </div>
        <h1 class="h1" id="s0Title">Проверить цифры</h1>

        <div class="field">
          <span class="lbl">Сценарий</span>
          <div class="seg" role="radiogroup" aria-label="Сценарий">
            <button
              v-for="item in DEALS"
              :key="item.id"
              class="seg-btn"
              :class="{ on: intent === item.id }"
              type="button"
              role="radio"
              :aria-checked="intent === item.id"
              @click="selectIntent(item.id)"
            >
              {{ item.name }}
            </button>
          </div>
        </div>

        <div v-if="intent !== 'retro' || rubles" class="field">
          <span class="lbl">{{ priceLabel(intent) }}</span>
          <div class="stat-row">
            <span class="stat-val" :class="{ muted: !rubles }">{{ priceFace(rubles) }}</span>
            <span v-if="intent !== 'retro'" class="stat-note">уточним на телемосте</span>
          </div>
        </div>

        <div class="field">
          <label class="lbl" for="nicheSel">Рынок</label>
          <select id="nicheSel" v-model="niche" class="select">
            <option value="">Выбрать рынок — необязательно</option>
            <option v-for="item in MARKET_OPTIONS" :key="item.id" :value="item.id">{{ item.name }}</option>
          </select>
        </div>

        <div class="field">
          <div class="scope-grid">
            <div class="scope-col">
              <div class="scope-col-head">
                <h2 class="scope-col-title">Что забираем</h2>
                <p class="scope-col-lead">{{ currentScenario.takeLead }}</p>
              </div>
              <div class="scope-cards">
                <article v-for="card in currentScenario.take" :key="card.id" class="scope-card">
                  <div class="scope-card-body">
                    <span class="scope-card-badge">{{ card.badge }}</span>
                    <h3 class="scope-card-title">{{ card.title }}</h3>
                    <p class="scope-card-sum">{{ card.summary }}</p>
                  </div>
                  <button class="scope-open-btn" type="button" @click="openScopeCard(card)">Открыть</button>
                </article>
              </div>
            </div>

            <div class="scope-col">
              <div class="scope-col-head">
                <h2 class="scope-col-title">Что доставляем</h2>
                <p class="scope-col-lead">{{ currentScenario.deliverLead }}</p>
              </div>
              <div class="scope-cards">
                <article v-for="card in currentScenario.deliver" :key="card.id" class="scope-card">
                  <div class="scope-card-body">
                    <span class="scope-card-badge">{{ card.badge }}</span>
                    <h3 class="scope-card-title">{{ card.title }}</h3>
                    <p class="scope-card-sum">{{ card.summary }}</p>
                  </div>
                  <button class="scope-open-btn" type="button" @click="openScopeCard(card)">Открыть</button>
                </article>
              </div>
            </div>
          </div>
        </div>

        <div class="field">
          <div class="artifact-preview">
            <div class="artifact-head">
              <span class="artifact-title">Карта чекапа</span>
            </div>
            <div class="artifact-rows">
              <div v-for="sec in CARD_ARTIFACT_SECTIONS" :key="sec.code" class="artifact-row">
                <span class="artifact-code">{{ sec.code }}</span>
                <div class="artifact-body">
                  <strong>{{ sec.title }}</strong>
                  <span>{{ sec.text }}</span>
                </div>
              </div>
            </div>
            <div class="artifact-flow">
              <span>Обработка запроса 10 000 ₽</span>
              <svg
                xmlns="http://w3.org"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="lucide lucide-arrow-right preview-icon"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
              <span>Карта чекапа 15 000 ₽</span>
              <svg
                xmlns="http://w3.org"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="lucide lucide-arrow-right preview-icon"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
              <span>Полный цикл чекапа (25 000 ₽ в зачёт)</span>
            </div>
          </div>
        </div>
      </section>

      <section v-else-if="showParamsStep && step === 1" class="panel" aria-labelledby="s1Title">
        <div class="ticket-strip">
          <span class="ticket-pill is-code">Талон {{ TICKET.id }}</span>
          <span class="ticket-pill">{{ TICKET.timestamp }}</span>
          <span class="ticket-pill is-live">Слот открыт</span>
        </div>
        <h1 class="h1" id="s1Title">{{ stepTitle(intent) }}</h1>
        <p class="lead">Необязательно — чем точнее ответите, тем предметнее пройдёт первый телемост.</p>

        <div class="field">
          <span class="lbl">Помещение</span>
          <div class="chips">
            <button
              v-for="item in PREMISES"
              :key="item"
              class="chip"
              :class="{ on: form.premises === item }"
              type="button"
              @click="form.premises = form.premises === item ? '' : item"
            >
              {{ item }}
            </button>
          </div>
        </div>

        <div class="field">
          <span class="lbl">На что обратить внимание в первую очередь</span>
          <div class="chips">
            <button
              v-for="item in CHECKS"
              :key="item"
              class="chip"
              :class="{ on: form.checks.includes(item) }"
              type="button"
              @click="toggleList(form.checks, item)"
            >
              {{ item }}
            </button>
          </div>
        </div>

        <div class="field">
          <label class="lbl" for="linkIn">Сайт, карточка точки или ссылка на материалы</label>
          <input
            id="linkIn"
            v-model="form.link"
            class="input"
            type="text"
            :placeholder="currentScenario.linkPlaceholder"
            autocomplete="off"
          />
        </div>
      </section>

      <section v-else class="panel" aria-labelledby="s2Title">
        <div class="ticket-strip">
          <span class="ticket-pill is-code">Талон {{ TICKET.id }}</span>
          <span class="ticket-pill">{{ TICKET.timestamp }}</span>
          <span class="ticket-pill is-live">Слот открыт</span>
        </div>
        <h1 class="h1" id="s2Title">Контакты и запись</h1>
        <p class="lead">Подтвердим слот и отправим ссылку на телемост в течение двух рабочих часов.</p>

        <div class="field">
          <label class="lbl" for="nameIn">Имя и фамилия</label>
          <input
            id="nameIn"
            v-model="form.name"
            class="input"
            type="text"
            placeholder="Алексей Смирнов"
            autocomplete="name"
            required
          />
        </div>

        <div v-if="showRoleField" class="field">
          <span class="lbl">Ваша роль в бизнесе / проекте</span>
          <div class="chips">
            <button
              v-for="item in ROLES"
              :key="item"
              class="chip"
              :class="{ on: form.role === item }"
              type="button"
              @click="form.role = item"
            >
              {{ item }}
            </button>
          </div>
        </div>

        <div class="grid2">
          <div class="field">
            <label class="lbl" for="phoneIn">Телефон</label>
            <input
              id="phoneIn"
              :value="form.phone"
              class="input"
              type="tel"
              inputmode="tel"
              placeholder="+7 (999) 123-45-67"
              autocomplete="tel"
              required
              @input="onPhoneInput"
            />
          </div>
          <div class="field">
            <label class="lbl" for="mailIn">E-mail</label>
            <input
              id="mailIn"
              v-model="form.email"
              class="input"
              type="email"
              placeholder="name@company.ru"
              autocomplete="email"
              required
            />
          </div>
        </div>

        <div class="field">
          <span class="lbl">Где удобнее связаться</span>
          <div class="seg" role="radiogroup" aria-label="Канал связи">
            <button
              v-for="item in CHANNELS"
              :key="item"
              class="seg-btn"
              :class="{ on: form.channel === item }"
              type="button"
              role="radio"
              :aria-checked="form.channel === item"
              @click="form.channel = item"
            >
              {{ item }}
            </button>
          </div>
        </div>

        <div class="field">
          <span class="lbl">Обработка запроса (10 000 ₽)</span>
          <div class="seg" role="radiogroup" aria-label="Способ оплаты">
            <button
              v-for="pm in PAYMENT_METHODS"
              :key="pm.id"
              class="seg-btn"
              :class="{ on: form.paymentMethod === pm.id }"
              type="button"
              role="radio"
              :aria-checked="form.paymentMethod === pm.id"
              @click="form.paymentMethod = pm.id"
            >
              {{ pm.label }}
            </button>
          </div>
        </div>

        <div v-if="form.paymentMethod === 'invoice'" class="field">
          <label class="lbl" for="innIn">ИНН организации или ИП</label>
          <input
            id="innIn"
            :value="form.inn"
            class="input"
            type="text"
            inputmode="numeric"
            placeholder="7707083893 (10 или 12 цифр)"
            autocomplete="off"
            @input="onInnInput"
          />
        </div>

        <label class="consent">
          <input v-model="form.consent" type="checkbox" />
          <span class="box" aria-hidden="true">
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M2.2 6.2l2.5 2.5 5.1-5.2" />
            </svg>
          </span>
          <span>
            Согласен с <a href="/legal" target="_blank" rel="noopener">условиями работы</a> и обработкой персональных
            данных.
          </span>
        </label>
      </section>

      <p v-if="stepErr" class="err" role="alert">{{ stepErr }}</p>

      <div v-if="sendErr" class="fallback" role="alert">
        <p>{{ sendErr }}</p>
        <div class="fb-actions">
          <button class="btn-sub" type="button" :disabled="sending" @click="submit">Повторить отправку</button>
          <a class="btn-sub" :href="mailUrl" @click.prevent="sendByMail">Отправить через почту</a>
        </div>
      </div>

      <div class="nav-row">
        <button class="btn-back" type="button" @click="goPrev">
          {{ step === 0 ? 'Отмена' : 'Назад' }}
        </button>
      </div>
    </main>

    <main v-else class="main ok">
      <div class="ok-badge" aria-hidden="true">✓</div>
      <div class="ticket-strip is-center">
        <span class="ticket-pill is-code">Талон {{ TICKET.id }}</span>
        <span class="ticket-pill">{{ TICKET.timestamp }}</span>
      </div>
      <h1 class="h1">{{ sentVia === 'mail' ? 'Черновик письма открыт' : 'Заявка принята' }}</h1>
      <p class="lead">
        <template v-if="sentVia === 'mail'">
          Отправьте письмо в почтовом клиенте — мы увидим его и подтвердим слот в течение двух рабочих часов.
        </template>
        <template v-else>
          Подтвердим слот и пришлём ссылку на телемост в {{ form.channel }} в течение двух рабочих часов. После
          телемоста подготовим Спецификацию исходных данных.
        </template>
      </p>

      <dl class="recap">
        <template v-for="row in confirmRows" :key="row.label">
          <dt>{{ row.label }}</dt>
          <dd>{{ row.value }}</dd>
        </template>
      </dl>

      <div class="ok-actions">
        <a class="btn-primary" href="/" @click.prevent="emit('back')">Вернуться на сайт</a>
        <button class="btn-back" type="button" @click="reset">Изменить параметры</button>
      </div>
    </main>

    <div v-if="!sent" class="sb">
      <div class="sb-in">
        <div class="sb-info">
          <div class="sb-top-row">
            <span class="sb-price">{{ PACK_TITLE }}</span>
            <span v-if="dealName(intent)" class="sb-deal">{{ dealName(intent) }}</span>
          </div>
          <button class="sb-link" type="button" @click="sheetOpen = true">
            <span>Сбор за обработку запроса</span>
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
              <path d="M4.5 2.5L8 6l-3.5 3.5" />
            </svg>
          </button>
        </div>
        <button class="sb-cta" type="button" :disabled="sending" @click="goNext">
          {{ sending ? 'Отправляем…' : nextButtonLabel }}
        </button>
      </div>
    </div>

    <div v-if="activeCard" class="scope-scrim" aria-hidden="true" @click="closeScopeCard" />
    <aside
      v-if="activeCard"
      class="scope-modal"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="activeCard.id"
    >
      <div class="scope-modal-head">
        <div>
          <span class="scope-card-badge">{{ activeCard.badge }}</span>
          <h2 class="scope-modal-title" :id="activeCard.id">{{ activeCard.title }}</h2>
        </div>
        <button class="scope-modal-x" type="button" aria-label="Закрыть" @click="closeScopeCard">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
          </svg>
        </button>
      </div>
      <p class="scope-modal-sum">{{ activeCard.summary }}</p>
      <ul class="scope-modal-list">
        <li v-for="point in activeCard.details" :key="point">{{ point }}</li>
      </ul>
      <div v-if="activeCard.output" class="scope-modal-out">
        <span class="scope-modal-out-k">Результат контура</span>
        <span class="scope-modal-out-v">{{ activeCard.output }}</span>
      </div>
      <button class="scope-modal-ok" type="button" @click="closeScopeCard">Понятно</button>
    </aside>

    <IntakeSheet :open="sheetOpen" :items="summary" :ticket-id="TICKET.id" @close="sheetOpen = false" />
  </div>
</template>

<style scoped>
.intake {
  min-height: 100dvh;
  background: var(--light-field);
  color: var(--light-ink);
  font: inherit;
  padding-bottom: 120px;
}

.hd {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(244, 244, 239, 0.9);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--light-line);
}

.hd-in {
  max-width: 760px;
  margin: 0 auto;
  padding: 14px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--light-ink);
  text-decoration: none;
}

.hd-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--light-muted);
  text-decoration: none;
}

.back svg {
  width: 14px;
  height: 14px;
}

.back:hover {
  color: var(--light-ink);
}

.main {
  max-width: 760px;
  margin: 0 auto;
  padding: 28px 20px 32px;
}

.steps {
  display: flex;
  gap: 6px;
  margin-bottom: 24px;
}

.step-btn {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 11px;
  border-radius: 12px;
  border: 1px solid var(--light-line);
  background: transparent;
  color: var(--light-muted);
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
}

.step-btn.active {
  background: var(--light-paper);
  color: var(--light-ink);
  border-color: rgba(17, 17, 15, 0.28);
}

.step-btn.done {
  color: var(--light-ink);
}

.step-num {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--light-plate);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  flex: none;
}

.step-btn.active .step-num,
.step-btn.done .step-num {
  background: var(--light-ink);
  color: var(--light-paper);
}

.step-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ticket-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
}

.ticket-strip.is-center {
  justify-content: center;
}

.ticket-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  font-size: 11px;
  font-weight: 500;
  color: var(--light-muted);
  font-variant-numeric: tabular-nums;
}

.ticket-pill.is-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-weight: 600;
  color: var(--light-ink);
}

.ticket-pill.is-live {
  color: #166534;
  background: rgba(22, 163, 74, 0.08);
  border-color: rgba(22, 163, 74, 0.24);
}

.h1 {
  margin: 0;
  font-size: clamp(24px, 5.2vw, 34px);
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.12;
}

.lead {
  margin: 10px 0 0;
  font-size: 16px;
  line-height: 1.48;
  color: var(--light-muted);
}

.field {
  margin-top: 24px;
}

.lbl {
  display: block;
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--light-muted);
}

.seg {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.seg-btn {
  flex: 1 1 130px;
  min-height: 46px;
  padding: 10px 14px;
  border-radius: 13px;
  border: 1px solid var(--light-line);
  background: var(--light-paper);
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.seg-btn.on {
  background: var(--light-ink);
  color: var(--light-paper);
  border-color: var(--light-ink);
}

.stat-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 14px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
}

.stat-val {
  font-size: 20px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.stat-val.muted {
  color: var(--light-muted);
  font-weight: 500;
  font-size: 16px;
}

.stat-note {
  font-size: 13px;
  color: var(--light-quiet);
}

.select,
.input {
  width: 100%;
  min-height: 48px;
  padding: 12px 14px;
  border-radius: 13px;
  border: 1px solid var(--light-line);
  background: var(--light-paper);
  color: var(--light-ink);
  font: inherit;
  font-size: 16px;
}

.select {
  appearance: none;
  padding-right: 38px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://w3.org' width='12' height='12' viewBox='0 0 12 12' fill='none' stroke='%2311110f' stroke-width='1.6' stroke-linecap='round'%3E%3Cpath d='M2.5 4.5L6 8l3.5-3.5'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 14px center;
}

.select:focus,
.input:focus {
  outline: none;
  border-color: var(--light-ink);
}

.scope-grid {
  display: grid;
  gap: 16px;
}

@media (min-width: 680px) {
  .scope-grid {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
}

.scope-col {
  padding: 18px;
  border-radius: 18px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
}

.scope-col-head {
  margin-bottom: 14px;
}

.scope-col-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.scope-col-lead {
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--light-muted);
}

.scope-cards {
  display: grid;
  gap: 10px;
}

.scope-card {
  padding: 14px;
  border-radius: 14px;
  background: var(--light-plate);
  border: 1px solid var(--light-line);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.scope-card-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  font-size: 11px;
  font-weight: 600;
  color: var(--light-muted);
  margin-bottom: 6px;
}

.scope-card-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--light-ink);
}

.scope-card-sum {
  margin: 5px 0 0;
  font-size: 13px;
  line-height: 1.42;
  color: var(--light-muted);
}

.scope-open-btn {
  padding: 7px 14px;
  border-radius: 999px;
  border: 0;
  background: var(--light-ink);
  color: var(--light-paper);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}

.artifact-preview {
  padding: 16px 18px;
  border-radius: 16px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
}

.artifact-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.artifact-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--light-ink);
}

.artifact-rows {
  display: grid;
  gap: 9px;
}

.artifact-row {
  display: grid;
  grid-template-columns: 24px 1fr;
  gap: 10px;
  align-items: baseline;
  font-size: 13px;
}

.artifact-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 600;
  color: var(--light-quiet);
}

.artifact-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.artifact-body strong {
  font-weight: 600;
  color: var(--light-ink);
}

.artifact-body span {
  font-size: 12px;
  line-height: 1.4;
  color: var(--light-muted);
}

.artifact-flow {
  margin-top: 12px;
  padding-top: 11px;
  border-top: 1px dashed var(--light-line);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--light-ink);
}

.preview-icon {
  width: 14px;
  height: 14px;
  color: var(--light-quiet);
  flex: none;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  min-height: 40px;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid var(--light-line);
  background: var(--light-paper);
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.chip.on {
  background: var(--light-ink);
  color: var(--light-paper);
  border-color: var(--light-ink);
}

.grid2 {
  display: grid;
  gap: 0 12px;
}

@media (min-width: 560px) {
  .grid2 {
    grid-template-columns: 1fr 1fr;
  }
}

.consent {
  margin-top: 22px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 13px;
  line-height: 1.45;
  color: var(--light-muted);
  cursor: pointer;
}

.consent input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.consent .box {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  border: 1.5px solid rgba(17, 17, 15, 0.34);
  background: var(--light-paper);
  color: var(--light-paper);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  margin-top: 1px;
}

.consent .box svg {
  width: 12px;
  height: 12px;
  opacity: 0;
}

.consent input:checked + .box {
  background: var(--light-ink);
  border-color: var(--light-ink);
}

.consent input:checked + .box svg {
  opacity: 1;
}

.consent a {
  color: var(--light-ink);
}

.err {
  margin: 18px 0 0;
  padding: 12px 14px;
  border-radius: 12px;
  background: #fde8e8;
  color: #8f1d1d;
  font-size: 14px;
}

.fallback {
  margin-top: 18px;
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
}

.fallback p {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
}

.fb-actions {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.btn-sub {
  padding: 9px 14px;
  border-radius: 999px;
  border: 1px solid var(--light-line);
  background: var(--light-plate);
  color: var(--light-ink);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
}

.nav-row {
  margin-top: 22px;
  display: flex;
  justify-content: flex-start;
}

.btn-back {
  padding: 10px 16px;
  border-radius: 999px;
  border: 1px solid var(--light-line);
  background: transparent;
  color: var(--light-muted);
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.btn-back:hover {
  color: var(--light-ink);
}

.sb {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(14px);
  border-top: 1px solid var(--light-line);
  padding: 11px 16px calc(11px + env(safe-area-inset-bottom));
}

.sb-in {
  max-width: 760px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.sb-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.sb-top-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.sb-price {
  font-size: 16px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.sb-deal {
  display: inline-block;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--light-plate);
  border: 1px solid var(--light-line);
  font-size: 12px;
  font-weight: 500;
  color: var(--light-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sb-link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--light-muted);
  font: inherit;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  text-align: left;
  width: fit-content;
}

.sb-link svg {
  width: 11px;
  height: 11px;
  flex: none;
}

.sb-link:hover {
  color: var(--light-ink);
}

.sb-cta {
  flex: none;
  min-height: 46px;
  padding: 0 22px;
  border-radius: 999px;
  border: 0;
  background: var(--light-ink);
  color: var(--light-paper);
  font: inherit;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
}

.sb-cta:disabled {
  opacity: 0.6;
  cursor: default;
}

.scope-scrim {
  position: fixed;
  inset: 0;
  background: rgba(17, 17, 15, 0.42);
  z-index: 45;
}

.scope-modal {
  position: fixed;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: min(500px, calc(100vw - 32px));
  max-height: 84dvh;
  overflow-y: auto;
  padding: 20px;
  border-radius: 22px;
  background: var(--light-paper);
  color: var(--light-ink);
  box-shadow: 0 20px 60px rgba(17, 17, 15, 0.24);
  z-index: 55;
}

.scope-modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.scope-modal-title {
  margin: 2px 0 0;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.scope-modal-x {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--light-line);
  background: var(--light-plate);
  color: var(--light-ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: none;
  padding: 0;
}

.scope-modal-x svg {
  width: 14px;
  height: 14px;
}

.scope-modal-sum {
  margin: 10px 0 0;
  font-size: 14px;
  line-height: 1.45;
  color: var(--light-muted);
}

.scope-modal-list {
  margin: 14px 0 0;
  padding-left: 18px;
  display: grid;
  gap: 8px;
  font-size: 14px;
  line-height: 1.45;
  color: var(--light-ink);
}

.scope-modal-out {
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--light-plate);
  border: 1px solid var(--light-line);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.scope-modal-out-k {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--light-quiet);
}

.scope-modal-out-v {
  font-size: 14px;
  font-weight: 600;
  color: var(--light-ink);
}

.scope-modal-ok {
  margin-top: 16px;
  width: 100%;
  min-height: 46px;
  border-radius: 999px;
  border: 0;
  background: var(--light-ink);
  color: var(--light-paper);
  font: inherit;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
}

.ok {
  padding-top: 40px;
}

.ok-badge {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--light-ink);
  color: var(--light-paper);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  margin-bottom: 14px;
}

.recap {
  margin: 22px 0 0;
  padding: 16px 18px;
  border-radius: 16px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  display: grid;
  grid-template-columns: 116px 1fr;
  gap: 10px 14px;
  font-size: 14px;
}

.recap dt {
  color: var(--light-muted);
}

.recap dd {
  margin: 0;
  font-weight: 500;
  word-break: break-word;
}

.ok-actions {
  margin-top: 24px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 22px;
  border-radius: 999px;
  background: var(--light-ink);
  color: var(--light-paper);
  font-size: 15px;
  font-weight: 500;
  text-decoration: none;
}

@media (max-width: 420px) {
  .step-label {
    font-size: 12px;
  }
  .sb-cta {
    padding: 0 16px;
    font-size: 14px;
  }
  .recap {
    grid-template-columns: 1fr;
    gap: 2px;
  }
  .recap dd {
    margin-bottom: 10px;
  }
}
</style>
