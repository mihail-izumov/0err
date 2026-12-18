<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { captureRefFromSearch, readPartnerRef } from '../../invite/partner-ref'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import IntakeSheet from './IntakeSheet.vue'
import Transparent from '../../presale/Transparent.vue'
import { postApplication } from './sheet'
import { formatApplyHash, type IntentId } from '../../shared/apply-request'
import { trackMarketName, writeMarketChoice, type TrackMarketId } from '../../shared/market-choice'
import { TRACK_MARKETS } from '../../shared/track-markets'
import { caretAfterDigits, groupDigits, rubleDigits } from '../../shared/rubles'
import {
  BENEFIT,
  BREAKDOWN,
  CHANNELS,
  CHECKS,
  contactError,
  DEALS,
  dealName,
  formatPhone,
  hasParamsStep,
  innDigits,
  PACK_SUBTITLE,
  PAYMENT_METHODS,
  paymentMethodLabel,
  PREMISES,
  priceFace,
  priceLabel,
  readRequest,
  REASSURANCE_ITEMS,
  ROLES,
  scenarioContent,
  stepTitle,
  summaryItems,
  type Channel,
  type PaymentMethod,
} from './model'

const route = useRoute()
const router = useRouter()

onMounted(() => {
  captureRefFromSearch(route.fullPath.includes('?') ? `?${route.fullPath.split('?')[1]}` : '')
})

const step = ref<1 | 2 | 3>(1)
const sent = ref(false)
const intent = ref<IntentId | ''>('')
const rubles = ref<number | null>(null)
const dealOpen = ref(false)
const priceOpen = ref(false)
const marketOpen = ref(false)
const marketQuery = ref('')
const marketFind = ref<HTMLInputElement | null>(null)
const editDigits = ref('')
const editSumInput = ref<HTMLInputElement | null>(null)
const sheetOpen = ref(false)
const tried = ref(false)
const sending = ref(false)
const sendError = ref('')

const niche = ref<TrackMarketId | ''>('')
const premises = ref('')
const checks = ref<string[]>([])
const link = ref('')
const taskNote = ref('')
const goal = ref('')
const limits = ref<string[]>([])
const growthLink = ref('')

const contact = reactive({
  name: '',
  role: '',
  phone: '',
  channel: 'Telegram' as Channel,
  email: '',
  paymentMethod: 'card' as PaymentMethod,
  inn: '',
  consent: false,
})

const needsParams = computed(() => hasParamsStep(intent.value))
const contactStepId = computed<2 | 3>(() => (needsParams.value ? 3 : 2))
const isContactStep = computed(() => step.value === contactStepId.value)

const STEPS = computed(() => {
  if (needsParams.value) {
    return [
      { id: 1 as const, label: 1, name: 'Старт', hint: 'запрос, сумма и условия запуска' },
      { id: 2 as const, label: 2, name: 'Параметры', hint: 'параметры бизнеса и задачи' },
      { id: 3 as const, label: 3, name: 'Контакты', hint: 'имя, оплата 10 000 ₽ и отправка' },
    ]
  }
  return [
    { id: 1 as const, label: 1, name: 'Старт', hint: 'запрос, формат и состав результата' },
    { id: 2 as const, label: 2, name: 'Контакты', hint: 'имя, оплата 10 000 ₽ и отправка' },
  ]
})

const copy = computed(() => scenarioContent(intent.value))
const offerTitle = computed(() =>
  intent.value === 'sell' ? 'Оферта предпродажного чекапа' : 'Оферта на проведение чекапа',
)

const editSumText = computed(() => groupDigits(editDigits.value))
const dealLabel = computed(() => dealName(intent.value) || 'Какой запрос')
const priceText = computed(() => priceFace(rubles.value))
const priceCaption = computed(() => priceLabel(intent.value))
const formatName = computed(() => trackMarketName(niche.value))
const marketShown = computed(() => {
  const query = marketQuery.value.trim().toLowerCase()
  const picked = TRACK_MARKETS.find((item) => item.id === niche.value)
  const rest = TRACK_MARKETS.filter((item) => item.id !== niche.value)
  const pool = picked ? [picked, ...rest] : TRACK_MARKETS
  if (!query) return pool
  return pool.filter((item) => item.name.toLowerCase().includes(query))
})
const facts = computed(() =>
  summaryItems({
    intent: intent.value,
    rubles: rubles.value,
    format: formatName.value,
    premises: premises.value,
    checks: checks.value,
    link: link.value,
    goal: goal.value,
    limits: limits.value,
    growthLink: growthLink.value,
    taskNote: taskNote.value,
    paymentMethod: contact.paymentMethod,
  }),
)
const problem = computed(() => contactError({ ...contact }))
const forwardBlocked = computed(() => {
  if (step.value === 1) return !intent.value
  if (isContactStep.value) return !!problem.value
  return false
})
const sheetRows = computed(() => {
  const rows = facts.value.filter((row) => row.label !== 'Пакет')
  if (contact.role) rows.push({ label: 'Роль', value: contact.role })
  if (contact.name.trim()) rows.push({ label: 'Имя', value: contact.name.trim() })
  if (contact.phone) rows.push({ label: 'Телефон', value: `${contact.phone} · ${contact.channel}` })
  return rows
})
const stickyLine = computed(() => {
  const picked = dealName(intent.value)
  return picked ? `${picked} • ${PACK_SUBTITLE}` : PACK_SUBTITLE
})

function queryValue(key: 'mode' | 'scenario' | 'intent' | 'amount'): string {
  const value = route.query[key]
  return typeof value === 'string' ? value : ''
}

function rawSearch(): string {
  const qIndex = route.fullPath.indexOf('?')
  if (qIndex < 0) return ''
  const afterQ = route.fullPath.slice(qIndex)
  const hIndex = afterQ.indexOf('#')
  return hIndex >= 0 ? afterQ.slice(0, hIndex) : afterQ
}

function syncRequest() {
  const modeArg = queryValue('scenario') || queryValue('intent') || queryValue('mode')
  const next = readRequest(route.hash, modeArg, queryValue('amount'), rawSearch())
  intent.value = next.intent
  rubles.value = next.rubles
  niche.value = next.niche
}

syncRequest()
watch(
  () => [route.hash, route.query.mode, route.query.scenario, route.query.intent, route.query.amount],
  syncRequest,
)

watch(needsParams, (hasParams) => {
  if (!hasParams && step.value === 3) step.value = 2
})

function toggle(list: string[], value: string) {
  const index = list.indexOf(value)
  if (index >= 0) list.splice(index, 1)
  else list.push(value)
}

function goStep(next: 1 | 2 | 3) {
  if (next > step.value) return
  step.value = next
}

function back() {
  if (sent.value) {
    void router.push('/')
    return
  }
  if (step.value > 1) {
    step.value = (step.value - 1) as 1 | 2
    return
  }
  const from = router.options.history.state.back
  if (typeof from === 'string' && from !== '') void router.back()
  else void router.push('/')
}

function writeHash() {
  const market = niche.value === 'logistics' ? 'logistics' : 'any'
  void router.replace({
    path: '/apply',
    hash: formatApplyHash(intent.value, market, rubles.value, niche.value),
  })
}

function pickDeal(id: IntentId) {
  intent.value = id
  dealOpen.value = false
  writeHash()
}

function openPrice() {
  editDigits.value = rubles.value ? String(rubles.value) : ''
  priceOpen.value = true
  void nextTick(() => editSumInput.value?.focus())
}

function savePrice() {
  rubles.value = editDigits.value ? Number(editDigits.value) : null
  priceOpen.value = false
  writeHash()
}

function openMarket() {
  dealOpen.value = false
  marketOpen.value = !marketOpen.value
  if (!marketOpen.value) return
  marketQuery.value = ''
  void nextTick(() => marketFind.value?.focus())
}

function pickNiche(id: TrackMarketId | '') {
  niche.value = id
  writeMarketChoice(id)
  marketOpen.value = false
  writeHash()
}

function onEditSum(event: Event) {
  const input = event.target as HTMLInputElement
  const caret = input.selectionStart ?? input.value.length
  const digitsBefore = input.value.slice(0, caret).replace(/\D/g, '').length
  editDigits.value = rubleDigits(input.value)
  const formatted = groupDigits(editDigits.value)
  void nextTick(() => {
    input.value = formatted
    const pos = caretAfterDigits(formatted, digitsBefore)
    input.setSelectionRange(pos, pos)
  })
}

function toNextFromStart() {
  if (!intent.value) {
    dealOpen.value = true
    return
  }
  step.value = 2
}

const stickyCta = computed(() => {
  if (step.value === 1) {
    return needsParams.value ? 'Дальше к параметрам' : 'Перейти к контактам'
  }
  if (needsParams.value && step.value === 2) {
    return 'Перейти к контактам'
  }
  return contact.paymentMethod === 'invoice'
    ? 'Запросить счёт на 10 000 ₽'
    : 'Перейти к старту за 10 000 ₽'
})

function stickyGo() {
  if (forwardBlocked.value) {
    tried.value = true
    if (step.value === 1) dealOpen.value = true
    return
  }
  if (step.value === 1) toNextFromStart()
  else if (needsParams.value && step.value === 2) step.value = 3
  else send()
}

function onPhone(event: Event) {
  contact.phone = formatPhone((event.target as HTMLInputElement).value)
}

function onInn(event: Event) {
  contact.inn = innDigits((event.target as HTMLInputElement).value)
}

function setPaymentMethod(method: PaymentMethod) {
  contact.paymentMethod = method
  if (method === 'card') contact.inn = ''
}

async function send() {
  tried.value = true
  if (problem.value || sending.value) return
  sending.value = true
  sendError.value = ''
  const payLabel = paymentMethodLabel(contact.paymentMethod)
  const noteClean = taskNote.value.trim()
  const checksPayload = needsParams.value
    ? checks.value.join(', ')
    : [noteClean, `Оплата 10 000 ₽: ${payLabel}`].filter(Boolean).join(' | ')
  try {
    await postApplication({
      deal: dealName(intent.value),
      price: `${priceCaption.value}: ${priceText.value} (${payLabel})`,
      market: formatName.value || 'Все рынки',
      premises: premises.value,
      checks: checksPayload,
      link: link.value.trim(),
      goal: goal.value || (intent.value === 'retro' ? noteClean : ''),
      limits: limits.value.join(', '),
      growthLink: growthLink.value.trim(),
      name: contact.name.trim(),
      role: contact.role,
      phone: contact.phone,
      channel: contact.channel,
      email: contact.email.trim(),
      inn: contact.paymentMethod === 'invoice' ? innDigits(contact.inn) : '',
      partnerRef: readPartnerRef(),
      paymentMethod: payLabel,
      taskNote: noteClean,
    })
    sent.value = true
  } catch {
    sendError.value = 'Заявка не ушла. Попробуйте ещё раз.'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <div class="page">
    <header class="bar">
      <button type="button" class="back" @click="back">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" /></svg>
        {{ sent ? 'На главную' : 'Назад' }}
      </button>
      <ol v-if="!sent" class="steps" aria-label="Шаги заявки">
        <li v-for="item in STEPS" :key="item.id">
          <button
            type="button"
            class="step"
            :class="{ on: step === item.id, past: step > item.id }"
            :disabled="item.id > step"
            :aria-current="step === item.id ? 'step' : undefined"
            :title="item.hint"
            @click="goStep(item.id)"
          >
            <span class="n" aria-hidden="true">
              <svg v-if="step > item.id" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
              <template v-else>{{ item.label }}</template>
            </span>
            <span>{{ item.name }}</span>
          </button>
        </li>
      </ol>
    </header>

    <main class="stage">
      <section v-if="sent" class="done" aria-live="polite">
        <h1>Запрос принят</h1>
        <ol class="after">
          <li>
            <span>
              <b>В течение 2 часов в рабочее время</b>
              свяжемся в {{ contact.channel === 'Звонок' ? 'телефонном разговоре' : contact.channel }}
              и направим {{ contact.paymentMethod === 'invoice' ? 'счёт для юрлица / ИП' : 'ссылку на оплату' }}
              на первый шаг — <b>10 000 ₽</b>
            </span>
          </li>
          <li>
            <span>
              <b>За 1–2 рабочих дня после оплаты</b>
              соберём персональный PDF-план (формат PS): периметр проверки, список исходников и точные сроки
            </span>
          </li>
          <li>
            <span>
              <b>Затем — телемост на 30 минут (15 000 ₽)</b>
              с ведущим экспертом, где согласуем маршрут. Все 25 000 ₽ полностью засчитываются в основной чекап (к доплате 325 000 ₽)
            </span>
          </li>
        </ol>
        <div class="after-links">
          <RouterLink class="cta ghost-link" to="/checkups/presale">Изучить состав чекапа</RouterLink>
          <RouterLink class="text-link" to="/legal/sla">Посмотреть регламент работы (SLA)</RouterLink>
        </div>
      </section>

      <section v-else-if="step === 1" class="solo" aria-label="Старт">
        <div class="col">
          <h1 class="lead">Проверить цифры</h1>
          <div class="picks">
            <div class="deal">
              <button type="button" class="deal-btn" :aria-expanded="dealOpen" @click="dealOpen = !dealOpen; marketOpen = false">
                {{ dealLabel }}
                <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.2 4.4 6 8.1 9.8 4.4" /></svg>
              </button>
              <div v-if="dealOpen" class="deal-pop" role="listbox">
                <button
                  v-for="item in DEALS"
                  :key="item.id"
                  type="button"
                  role="option"
                  :aria-selected="intent === item.id"
                  @click="pickDeal(item.id)"
                >{{ item.name }}</button>
              </div>
            </div>
            <div class="market">
              <button type="button" class="market-btn" :aria-expanded="marketOpen" @click="openMarket">
                {{ niche ? formatName : 'Все рынки' }}
                <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.2 4.4 6 8.1 9.8 4.4" /></svg>
              </button>
              <div v-if="marketOpen" class="market-pop" role="listbox">
                <label class="market-find">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <circle cx="7" cy="7" r="4.25" />
                    <path d="M10.2 10.2 13.2 13.2" />
                  </svg>
                  <input ref="marketFind" v-model="marketQuery" type="search" placeholder="Поиск рынка..." aria-label="Поиск рынка" />
                </label>
                <div class="market-list">
                  <button type="button" role="option" :aria-selected="niche === ''" @click="pickNiche('')">
                    <span>Все рынки</span>
                  </button>
                  <button
                    v-for="item in marketShown"
                    :key="item.id"
                    type="button"
                    role="option"
                    :aria-selected="niche === item.id"
                    @click="pickNiche(item.id)"
                  >
                    <span>{{ item.name }}</span>
                  </button>
                  <p v-if="!marketShown.length" class="market-empty">Ничего не найдено</p>
                </div>
              </div>
            </div>
          </div>
          <p class="price-line">
            {{ priceCaption }}: {{ priceText }}
            <button type="button" class="text-btn" @click="openPrice">изменить</button>
          </p>
          <div class="offer">
            <h2>{{ copy.offer }}</h2>
            <ol class="docs">
              <li v-for="(doc, index) in copy.docs" :key="doc.title">
                <span class="num" aria-hidden="true">{{ index + 1 }}</span>
                <span><b>{{ doc.title }}</b> — {{ doc.text }}</span>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section v-else-if="needsParams && step === 2" class="sheet" aria-label="Параметры">
        <h1>{{ stepTitle(intent) }}</h1>
        <div class="field">
          <p class="label" id="premises-label">Помещение и ключевые активы</p>
          <div class="chips" role="radiogroup" aria-labelledby="premises-label">
            <button
              v-for="item in PREMISES"
              :key="item"
              type="button"
              class="chip"
              :class="{ on: premises === item }"
              :aria-checked="premises === item"
              role="radio"
              @click="premises = item"
            >{{ item }}</button>
          </div>
        </div>
        <div class="field">
          <p class="label" id="checks-label">Что важно проверить в первую очередь?</p>
          <div class="chips" role="group" aria-labelledby="checks-label">
            <button
              v-for="item in CHECKS"
              :key="item"
              type="button"
              class="chip"
              :class="{ on: checks.includes(item) }"
              :aria-pressed="checks.includes(item)"
              @click="toggle(checks, item)"
            >{{ item }}</button>
          </div>
        </div>
        <label class="field">
          <span class="label">Ссылка на объект или материалы (необязательно)</span>
          <input v-model="link" type="text" :placeholder="copy.linkPlaceholder" />
        </label>
      </section>

      <section v-else class="solo" aria-label="Контакты">
        <div class="col">
          <h1>Контакты и старт</h1>
          <label class="field">
            <span class="label">Как к вам обращаться</span>
            <input v-model="contact.name" type="text" autocomplete="name" placeholder="Имя и Фамилия" />
          </label>
          <div class="field">
            <p class="label" id="role-label">Ваша роль в бизнесе / проекте</p>
            <div class="chips" role="radiogroup" aria-labelledby="role-label">
              <button
                v-for="item in ROLES"
                :key="item"
                type="button"
                class="chip"
                :class="{ on: contact.role === item }"
                :aria-checked="contact.role === item"
                role="radio"
                @click="contact.role = item"
              >{{ item }}</button>
            </div>
          </div>
          <div class="field">
            <label class="label" for="phone">Телефон и удобный мессенджер</label>
            <input
              id="phone"
              :value="contact.phone"
              type="tel"
              inputmode="tel"
              autocomplete="tel"
              maxlength="18"
              placeholder="+7 (___) ___-__-__"
              @input="onPhone"
            />
            <div class="chips" role="radiogroup" aria-label="Канал связи">
              <button
                v-for="item in CHANNELS"
                :key="item"
                type="button"
                class="chip"
                :class="{ on: contact.channel === item }"
                :aria-checked="contact.channel === item"
                role="radio"
                @click="contact.channel = item"
              >{{ item }}</button>
            </div>
          </div>
          <label class="field">
            <span class="label">E-mail</span>
            <input
              v-model="contact.email"
              type="email"
              inputmode="email"
              autocomplete="email"
              placeholder="Для счёта на 10 000 ₽ и персонального PDF-плана"
            />
          </label>
          <div class="field">
            <p class="label" id="pay-label">Как удобнее оплатить первый шаг (10 000 ₽)</p>
            <div class="chips" role="radiogroup" aria-labelledby="pay-label">
              <button
                v-for="item in PAYMENT_METHODS"
                :key="item.id"
                type="button"
                class="chip"
                :class="{ on: contact.paymentMethod === item.id }"
                :aria-checked="contact.paymentMethod === item.id"
                role="radio"
                @click="setPaymentMethod(item.id)"
              >{{ item.label }}</button>
            </div>
          </div>
          <label v-if="contact.paymentMethod === 'invoice'" class="field">
            <span class="label">ИНН организации или ИП</span>
            <input
              :value="contact.inn"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              maxlength="12"
              placeholder="10 цифр — юрлицо, 12 — ИП"
              @input="onInn"
            />
          </label>
          <template v-if="!needsParams">
            <label class="field">
              <span class="label">Что важно проверить (необязательно)</span>
              <input v-model="taskNote" type="text" :placeholder="copy.taskPlaceholder" />
            </label>
            <label class="field">
              <span class="label">Ссылка на сайт или материалы (необязательно)</span>
              <input v-model="link" type="text" :placeholder="copy.linkPlaceholder" />
            </label>
          </template>
          <ul class="reassure" aria-label="Условия старта">
            <li v-for="item in REASSURANCE_ITEMS" :key="item">{{ item }}</li>
          </ul>
          <label class="agree">
            <input v-model="contact.consent" type="checkbox" />
            <span>
              Принимаю
              <RouterLink to="/legal/terms" target="_blank">Условия использования</RouterLink>,
              <RouterLink to="/legal/offer" target="_blank">{{ offerTitle }}</RouterLink>
              и
              <RouterLink to="/legal/policy" target="_blank">Политика обработки данных</RouterLink>
              и даю
              <RouterLink to="/legal/consent" target="_blank">Согласие на обработку данных</RouterLink>.
            </span>
          </label>
          <p v-if="tried && problem" class="warn" role="alert">{{ problem }}</p>
        </div>
      </section>
    </main>

    <div v-if="!sent" class="rail">
      <Transparent :offer-title="offerTitle" />
    </div>
    <div v-if="!sent" class="sb" role="region" aria-label="Первый шаг запуска">
      <div class="sb-in">
        <p v-if="isContactStep && tried && problem" class="sb-warn" role="alert">{{ problem }}</p>
        <p v-else-if="sendError" class="sb-warn" role="alert">{{ sendError }}</p>
        <div class="sb-row">
          <div class="sb-left">
            <button type="button" class="sb-price" @click="sheetOpen = true">10 000 ₽</button>
            <button type="button" class="sb-cap" @click="sheetOpen = true">
              <span class="sb-line">{{ stickyLine }}</span>
              <span class="sb-change">как устроена оплата</span>
            </button>
          </div>
          <button
            type="button"
            class="sb-btn"
            :class="{ off: forwardBlocked || sending }"
            :disabled="forwardBlocked || sending"
            :aria-label="isContactStep ? 'Отправить запрос на первый шаг за 10 000 ₽' : undefined"
            @click="stickyGo"
          >{{ sending ? 'Отправляем…' : stickyCta }}</button>
        </div>
      </div>
    </div>
    <IntakeSheet :open="sheetOpen" :rows="sheetRows" :breakdown="BREAKDOWN" :benefit="BENEFIT" @close="sheetOpen = false" />
    <Teleport to="body">
      <div v-if="priceOpen" class="veil" @click.self="priceOpen = false">
        <form class="price-box" @submit.prevent="savePrice">
          <h2>{{ priceCaption }}</h2>
          <label class="sum">
            <input
              ref="editSumInput"
              :value="editSumText"
              inputmode="numeric"
              autocomplete="off"
              placeholder="0"
              aria-label="Сумма"
              @input="onEditSum"
            />
            <span>₽</span>
          </label>
          <button type="submit" class="sb-btn">Готово</button>
        </form>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.page {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background: var(--light-field);
  color: var(--light-ink);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  padding-bottom: calc(92px + env(safe-area-inset-bottom, 0px));
}
.bar, .stage, .rail { width: min(640px, calc(100% - 40px)); margin: 0 auto; }
.bar { position: relative; min-height: 58px; display: flex; align-items: center; }
.back, .text-btn, .mini {
  border: 0;
  background: none;
  color: var(--light-ink);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
}
.back { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 700; }
.back svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.steps {
  list-style: none;
  display: flex;
  flex-wrap: nowrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}
.steps li { display: flex; }
.step {
  display: flex;
  flex: 0 0 auto;
  flex-flow: row nowrap;
  align-items: center;
  gap: 8px;
  height: 32px;
  min-width: max-content;
  border: 1.5px solid var(--light-tick);
  background: transparent;
  color: var(--light-quiet);
  border-radius: 999px;
  padding: 0 12px 0 4px;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
}
.step:disabled { cursor: default; }
.step .n {
  flex: 0 0 22px;
  width: 22px;
  height: 22px;
  min-width: 22px;
  max-width: 22px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  overflow: hidden;
  border: 1.5px solid currentColor;
  font-size: 12px;
}
.step .n svg {
  width: 14px;
  height: 14px;
  min-width: 14px;
  max-width: 14px;
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.step.on { background: var(--light-ink); color: var(--light-on-ink); border-color: var(--light-ink); }
.step.past { color: var(--light-ink); border-color: var(--light-ink); background: var(--light-paper); }
.stage { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: stretch; padding: 4px 0 12px; }
.stage > section { width: 100%; }
.solo, .sheet, .done { width: 100%; }
.grid { display: grid; grid-template-columns: 1.45fr 1fr; gap: 32px; align-items: start; }
.col, .sheet, .card, .done { display: grid; gap: 12px; align-content: start; }
h1 { margin: 0; font-size: 36px; line-height: 1.05; font-weight: 700; letter-spacing: -0.03em; }
.lead {
  text-align: center;
  margin-bottom: 10px;
  font-size: clamp(32px, 8vw, 44px);
  font-weight: 700;
  line-height: 1.04;
  letter-spacing: -0.03em;
}
.picks { display: flex; justify-content: center; align-items: flex-start; gap: 8px; flex-wrap: wrap; margin-bottom: 6px; }
.deal, .market { position: relative; }
.deal-btn, .market-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: color-mix(in srgb, var(--light-ink) 5%, transparent);
  color: var(--light-ink);
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.deal-btn svg, .market-btn svg, .market-find svg {
  width: 12px;
  height: 12px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.deal-pop {
  position: absolute;
  left: 50%;
  top: calc(100% + 6px);
  z-index: 6;
  transform: translateX(-50%);
  display: grid;
  min-width: 220px;
  padding: 6px;
  border-radius: 14px;
  background: var(--light-paper);
  box-shadow: 0 12px 32px color-mix(in srgb, var(--light-ink) 12%, transparent);
}
.deal-pop button {
  border: 0;
  border-radius: 8px;
  padding: 8px 10px;
  background: transparent;
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}
.deal-pop button:hover, .deal-pop button[aria-selected='true'] { background: var(--light-plate); }
.price-line { margin: 0 0 28px; text-align: center; font-size: 16px; font-weight: 600; }
.offer {
  padding: 18px 18px 16px;
  border-radius: 18px;
  background: var(--light-paper);
}
.offer h2 { margin: 0; }
.veil {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 24px;
  background: color-mix(in srgb, var(--light-ink) 45%, transparent);
}
.price-box {
  width: min(360px, 100%);
  display: grid;
  gap: 12px;
  padding: 18px;
  border-radius: 18px;
  background: var(--light-field);
  color: var(--light-ink);
}
.price-box h2 { margin: 0; font-size: 20px; }
.market-pop {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  z-index: 6;
  display: flex;
  flex-direction: column;
  width: min(280px, 70vw);
  max-height: 320px;
  overflow: hidden;
  border-radius: 14px;
  background: var(--light-paper);
  box-shadow: 0 12px 32px color-mix(in srgb, var(--light-ink) 12%, transparent);
}
.market-find {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border-bottom: 1px solid var(--light-line);
  color: var(--light-quiet);
}
.market-find svg { width: 14px; height: 14px; }
.market-find input {
  flex: 1;
  border: 0;
  background: transparent;
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
  outline: none;
}
.market-list { overflow: auto; padding: 6px; }
.market-list button {
  display: flex;
  width: 100%;
  border: 0;
  border-radius: 8px;
  padding: 8px 10px;
  background: transparent;
  color: var(--light-ink);
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
}
.market-list button[aria-selected='true'], .market-list button:hover { background: var(--light-plate); }
.market-empty { margin: 0; padding: 8px 10px; color: var(--light-quiet); font-size: 13px; }
.offer h2 { margin: 0 0 16px; font-size: 15px; line-height: 1.35; font-weight: 600; letter-spacing: 0; }
.sheet > h1 { font-size: 28px; line-height: 1.15; }
.badge {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--light-paper);
}
.badge p { margin: 0; flex: 1 1 240px; font-size: 15px; font-weight: 700; }
.text-btn { font-size: 14px; text-decoration: underline; text-underline-offset: 3px; color: var(--light-muted); }
.edit { flex: 1 1 100%; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.sum {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  padding: 0 10px;
  border: 1.5px solid var(--light-tick);
  border-radius: 8px;
  background: var(--light-field);
  font-size: 14px;
  font-weight: 700;
}
.sum input { width: 120px; border: 0; background: transparent; color: inherit; font: inherit; padding: 0; }
.mini {
  min-height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  background: var(--light-ink);
  color: var(--light-on-ink);
}
.format-line { margin: 0; font-size: 15px; font-weight: 700; }
.docs { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.docs li { display: grid; grid-template-columns: 22px 1fr; gap: 8px; font-size: 14px; line-height: 1.35; }
.num {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font-size: 12px;
  font-weight: 700;
}
.field { display: grid; gap: 6px; }
.label { margin: 0; font-size: 13px; font-weight: 700; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip {
  border: 1.5px solid var(--light-tick);
  background: var(--light-paper);
  color: var(--light-ink);
  border-radius: 999px;
  padding: 6px 10px;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.chip.on { background: var(--light-ink); color: var(--light-on-ink); border-color: var(--light-ink); }
.card {
  background: var(--light-paper);
  border: 1.5px solid var(--light-ink);
  border-radius: 16px;
  padding: 14px 14px 12px;
}
.tag {
  margin: 0;
  width: fit-content;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--light-plate);
  font-size: 12px;
  font-weight: 700;
}
.sb {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  background: var(--light-paper);
  border-top: 1px solid var(--light-line);
  border-top-left-radius: 14px;
  border-top-right-radius: 14px;
  box-shadow: 0 -8px 24px var(--light-shadow);
  padding: 0 0 env(safe-area-inset-bottom, 0px);
}
.sb-in { width: min(640px, calc(100% - 40px)); margin: 0 auto; padding: 12px 0; display: grid; gap: 10px; }
.sb-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.sb-left { flex: 1; max-width: none; display: grid; justify-items: start; gap: 3px; min-width: 0; }
.sb-price {
  border: 0;
  background: none;
  padding: 0;
  color: var(--light-ink);
  font: inherit;
  font-size: 26px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
}
.sb-cap {
  border: 0;
  background: none;
  padding: 0;
  color: var(--light-muted);
  font: inherit;
  font-size: 13px;
  line-height: 1.25;
  text-align: left;
  cursor: pointer;
  display: grid;
  gap: 2px;
}
.sb-line {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.sb-change {
  border: 0;
  background: none;
  padding: 0;
  color: var(--light-ink);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}
.sb-btn {
  flex: 0 0 auto;
  border: 0;
  border-radius: 12px;
  padding: 14px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}
.sb-warn { margin: 0; font-size: 13px; font-weight: 700; }
.sb-btn:disabled, .sb-btn.off { background: var(--light-plate); color: var(--light-quiet); cursor: default; }
@media (min-width: 761px) { .sb { border-radius: 0; } }
@media (max-width: 420px) { .sb-price { font-size: 22px; } .sb-btn { padding: 13px 10px; font-size: 15px; } }
.cta {
  width: 100%;
  border: 0;
  border-radius: 999px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  padding: 12px 16px;
  cursor: pointer;
  text-align: center;
  text-decoration: none;
}
.nav { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 4px; }
input[type="text"], input[type="tel"], input[type="email"] {
  width: 100%;
  border: 1.5px solid var(--light-tick);
  background: var(--light-paper);
  color: var(--light-ink);
  border-radius: 10px;
  padding: 10px 12px;
  font: inherit;
  font-size: 15px;
}
input::placeholder { color: var(--light-quiet); }
input:focus { outline: 2px solid var(--light-ink); outline-offset: 1px; }
.agree { display: grid; grid-template-columns: 18px 1fr; gap: 8px; align-items: start; font-size: 13px; line-height: 1.4; }
.agree input { width: 16px; height: 16px; margin: 2px 0 0; accent-color: var(--light-ink); }
.agree a, .text-link { color: var(--light-ink); }
.sum-list { margin: 0; display: grid; gap: 8px; }
.sum-list div { display: grid; gap: 2px; }
.sum-list dt { font-size: 11px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--light-quiet); }
.sum-list dd { margin: 0; font-size: 14px; font-weight: 600; }
.warn { margin: 0; color: var(--light-ink); font-size: 13px; font-weight: 700; }
.back-under { justify-self: center; }
.done { width: 100%; max-width: none; }
.after { margin: 0; padding: 0; list-style: none; display: grid; gap: 14px; width: 100%; }
.after li {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 10px;
  font-size: 15px;
  line-height: 1.45;
}
.after li::before {
  content: counter(n);
  counter-increment: n;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font-size: 13px;
  font-weight: 700;
}
.after { counter-reset: n; }
.after b { display: block; }
.after-links { display: grid; justify-items: center; gap: 12px; margin-top: 8px; }
.ghost-link { width: auto; }
.page .rail :deep(.lx) { width: 100%; max-width: none; margin: 36px 0 0; padding-bottom: 72px; }
@media (max-width: 860px) {
  .bar, .stage, .rail, .sb-in { width: calc(100% - 28px); }
  .bar { display: grid; justify-items: center; min-height: 0; padding: 10px 0; }
  .back { justify-self: start; }
  .steps { position: static; transform: none; }
  .grid { grid-template-columns: 1fr; gap: 16px; }
  h1 { font-size: 30px; }
  .page { height: auto; overflow: visible; }
}
@media (prefers-reduced-motion: reduce) {
  .sb { transition: none; }
}
.reassure {
  margin: 18px 0 4px;
  padding: 12px 14px;
  list-style: none;
  border-radius: 12px;
  background: var(--light-plate);
  display: grid;
  gap: 6px;
  font-size: 13px;
  line-height: 1.38;
  color: var(--light-muted);
}
.reassure li {
  position: relative;
  padding-left: 16px;
}
.reassure li::before {
  content: '•';
  position: absolute;
  left: 2px;
  top: 0;
  color: var(--light-ink);
  font-weight: 700;
}
</style>
