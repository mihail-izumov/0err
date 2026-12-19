<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import HonestMark from '../../shared/HonestMark.vue';
import Transparent from '../../shared/Transparent.vue';
import IntakeSheet from './IntakeSheet.vue';
import {
  formatApplyHash,
  parseApplyHash,
  type ApplyScenarioId,
} from '../../shared/apply-request';
import {
  DEFAULT_TERMS,
  INTENT_SCENARIOS,
  LAUNCH_CHECKLIST,
  PACK_SUMMARY,
  PAYMENT_METHODS,
  RETRO_STEPS,
  SCENARIO_MODULES,
  formatDeliveryDate,
  formatTermRange,
  getDefaultTurnover,
  getDefaultVertical,
  intentById,
  quoteFor,
  verticalsForMarket,
  type IntentId,
  type MarketId,
  type PaymentMethodId,
  type ScenarioModule,
  type TermId,
  type TurnoverId,
  type VerticalId,
} from './model';
import { postApplication } from './sheet';
import { captureRefFromSearch, readPartnerRef } from '../../shared/ref';
import {
  trackMarketName,
  writeMarketChoice,
  TRACK_MARKETS,
} from '../../shared/trackMarket';

const route = useRoute();
const router = useRouter();

const intent = ref<IntentId | ''>('');
const step = ref<1 | 2>(1);
const submitted = ref(false);
const isEditedSubmission = ref(false);
const hasSubmittedOnce = ref(false);
const initialSubmittedTime = ref('');
const submitting = ref(false);
const submitError = ref('');
const refCode = ref('');
const consent = ref(false);
const activeModule = ref<ScenarioModule | null>(null);
const activeProtocolId = ref<string>('');
const checklistOpen = ref(false);
const sheetOpen = ref(false);
const market = ref<MarketId>(TRACK_MARKETS[0].id);
const term = ref<TermId>('standard');

const form = reactive({
  vertical: '' as VerticalId | '',
  turnover: '' as TurnoverId | '',
  paymentMethod: 'card' as PaymentMethodId,
  companyInn: '',
  contactName: '',
  contactPhone: '',
});

const touched = reactive({
  contactName: false,
  contactPhone: false,
  companyInn: false,
});

function formatNowStamp(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}.${mm}, ${hh}:${min}`;
}

function formatNowTimeOnly(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${min}`;
}

const ticketNumber = Math.floor(100 + Math.random() * 900);
const ticketId = `PS-${ticketNumber}`;
const ticketTimestamp = ref(formatNowStamp());

const HERO_SUBHEADS: Record<IntentId, string> = {
  masterplan:
    'Забираем факты года, проверяем цифры без искажений и собираем живой мастерплан на 2027 с шагами и контрольными точками.',
  sell:
    'Проверяем управленческую и бухгалтерскую отчётность перед сделкой, фиксируем реальную прибыль и собираем аргументы для защиты цены.',
  buy:
    'Проверяем бизнес перед входом в капитал: отсекаем рисованную маржу, скрытые долги и кассовые разрывы до подписания.',
  boost:
    'Находим точки утечки маржи и сбои в управлении, формируем план роста чистой прибыли и наводим порядок в метриках.',
};

const heroSubhead = computed(() => {
  if (!intent.value) return HERO_SUBHEADS.masterplan;
  return HERO_SUBHEADS[intent.value];
});

function selectMarket(m: MarketId): void {
  if (market.value === m) return;
  market.value = m;
  writeMarketChoice(m);
  const allowedVerticals = verticalsForMarket(m);
  if (!allowedVerticals.some((v) => v.id === form.vertical)) {
    form.vertical = getDefaultVertical(m);
  }
  if (!form.turnover) {
    form.turnover = getDefaultTurnover(m);
  }
}

function applyHashState(hashStr: string): void {
  const parsed = parseApplyHash(hashStr);
  if (parsed.market) {
    market.value = parsed.market;
    writeMarketChoice(parsed.market);
  }
  const nextIntent: IntentId = parsed.intent ?? 'masterplan';
  intent.value = nextIntent;
  form.vertical = getDefaultVertical(market.value);
  form.turnover = getDefaultTurnover(market.value);
}

const currentVerticals = computed(() => verticalsForMarket(market.value));
const selectedScenario = computed(() => intentById(intent.value));
const selectedPayment = computed(
  () => PAYMENT_METHODS.find((p) => p.id === form.paymentMethod) ?? PAYMENT_METHODS[0],
);

const quote = computed(() => {
  if (!intent.value) return null;
  const v = form.vertical || getDefaultVertical(market.value);
  const t = form.turnover || getDefaultTurnover(market.value);
  return quoteFor(intent.value, v, t, term.value);
});

const isInternational = computed(() => market.value !== 'ru');
const marketTag = computed(() => trackMarketName(market.value));

const isUrgent = computed(() => term.value === 'urgent');
const termSummaryLabel = computed(() =>
  term.value === 'urgent' ? 'Срочно (+30%)' : 'Стандартный',
);
const termRangeLabel = computed(() => formatTermRange(term.value));
const deliveryDateLabel = computed(() => formatDeliveryDate(term.value));

const isCompanyPayment = computed(() => form.paymentMethod === 'invoice');

const cleanedInn = computed(() => form.companyInn.replace(/\D/g, ''));
const innValid = computed(
  () =>
    !isCompanyPayment.value ||
    cleanedInn.value.length === 10 ||
    cleanedInn.value.length === 12,
);

const phoneDigits = computed(() => form.contactPhone.replace(/\D/g, ''));
const nameValid = computed(() => form.contactName.trim().length >= 2);
const phoneValid = computed(() => phoneDigits.value.length >= 10);

const formReady = computed(
  () => nameValid.value && phoneValid.value && innValid.value && consent.value,
);

const showNameError = computed(() => touched.contactName && !nameValid.value);
const showPhoneError = computed(() => touched.contactPhone && !phoneValid.value);
const showInnError = computed(
  () => isCompanyPayment.value && touched.companyInn && !innValid.value,
);

const activeProtocol = computed(() => {
  const mod = activeModule.value;
  if (!mod || !mod.protocols?.length) return null;
  return (
    mod.protocols.find((p) => p.id === activeProtocolId.value) ??
    mod.protocols[0]
  );
});

const summary = computed(() => {
  const q = quote.value;
  const scenarioTitle = selectedScenario.value?.title ?? 'Мастерплан 2027';
  const vObj = currentVerticals.value.find((v) => v.id === form.vertical);
  const marketLabel = isInternational.value ? ` · ${marketTag.value}` : '';
  const totalFormatted = q
    ? `${q.totalFormatted}${isUrgent.value ? ' (Срочно)' : ''}`
    : 'по расчёту';

  return [
    {
      k: 'Сценарий',
      v: `${scenarioTitle}${marketLabel}`,
    },
    {
      k: 'Профиль',
      v: vObj ? vObj.label : 'Уточним на созвоне',
    },
    {
      k: 'Оплата сегодня',
      v: PACK_SUMMARY,
    },
    {
      k: 'Полный чекап',
      v: totalFormatted,
    },
  ];
});

const confirmedScenarioLabel = computed(() => {
  const base = selectedScenario.value?.title ?? 'Мастерплан 2027';
  return isInternational.value ? `${base} (${marketTag.value})` : base;
});

const confirmedPaymentLabel = computed(() => {
  if (form.paymentMethod === 'invoice') {
    const inn = cleanedInn.value;
    return inn ? `От компании или ИП (ИНН ${inn})` : 'От компании или ИП';
  }
  return 'От физлица';
});

function legalDocPath(doc: 'terms' | 'offer' | 'policy' | 'consent'): string {
  const segments = route.path.split('/').filter(Boolean);
  if (segments[0] === 'checkups' && segments[1]) {
    return `/checkups/${segments[1]}/legal/${doc}`;
  }
  return `/legal/${doc}`;
}

function selectIntent(id: IntentId): void {
  intent.value = id;
  if (!form.vertical) {
    form.vertical = getDefaultVertical(market.value);
  }
  if (!form.turnover) {
    form.turnover = getDefaultTurnover(market.value);
  }
  submitError.value = '';
  const nextHash = formatApplyHash(id, market.value);
  if (route.hash !== nextHash) {
    router.replace({ hash: nextHash });
  }
}

function openModule(mod: ScenarioModule): void {
  activeModule.value = mod;
  activeProtocolId.value = mod.protocols?.[0]?.id ?? '';
}

function openModuleById(id: string): void {
  const found = SCENARIO_MODULES.find((m) => m.id === id);
  if (found) openModule(found);
}

function closeModule(): void {
  activeModule.value = null;
}

function selectProtocol(id: string): void {
  activeProtocolId.value = id;
}

function openChecklist(): void {
  checklistOpen.value = true;
}

function closeChecklist(): void {
  checklistOpen.value = false;
}

function openSheet(): void {
  sheetOpen.value = true;
}

function closeSheet(): void {
  sheetOpen.value = false;
}

function onKeyDown(e: KeyboardEvent): void {
  if (e.key === 'Escape') {
    if (sheetOpen.value) {
      closeSheet();
    } else if (checklistOpen.value) {
      closeChecklist();
    } else if (activeModule.value) {
      closeModule();
    }
  }
}

function toggleTerm(): void {
  term.value = term.value === 'standard' ? 'urgent' : 'standard';
}

function goHome(): void {
  router.push('/');
}

function scrollToForm(): void {
  const el = document.getElementById('apply-form');
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  let d = digits;
  if (d.startsWith('8') && d.length >= 11) {
    d = '7' + d.slice(1);
  } else if (d.startsWith('9') && d.length === 10) {
    d = '7' + d;
  }
  if (d.startsWith('7')) {
    const p1 = d.slice(1, 4);
    const p2 = d.slice(4, 7);
    const p3 = d.slice(7, 9);
    const p4 = d.slice(9, 11);
    let out = '+7';
    if (p1) out += ` (${p1}`;
    if (p1.length === 3) out += ')';
    if (p2) out += ` ${p2}`;
    if (p3) out += `-${p3}`;
    if (p4) out += `-${p4}`;
    return out;
  }
  return '+' + d.slice(0, 15);
}

function onPhoneInput(e: Event): void {
  const input = e.target as HTMLInputElement;
  const formatted = formatPhone(input.value);
  form.contactPhone = formatted;
  if (input.value !== formatted) {
    input.value = formatted;
  }
}

function onInnInput(e: Event): void {
  const input = e.target as HTMLInputElement;
  const digits = input.value.replace(/\D/g, '').slice(0, 12);
  form.companyInn = digits;
  if (input.value !== digits) {
    input.value = digits;
  }
}

async function submitForm(): Promise<void> {
  touched.contactName = true;
  touched.contactPhone = true;
  if (isCompanyPayment.value) {
    touched.companyInn = true;
  }
  submitError.value = '';

  if (!formReady.value) {
    scrollToForm();
    return;
  }

  submitting.value = true;
  try {
    const isUpdate = hasSubmittedOnce.value;
    const scenarioObj = selectedScenario.value;
    const vObj = currentVerticals.value.find((v) => v.id === form.vertical);
    const q = quote.value;
    const paymentStr =
      form.paymentMethod === 'invoice'
        ? `Счёт на компанию/ИП (ИНН ${cleanedInn.value})`
        : 'От физлица (карта/СБП)';
    const termStr = isUrgent.value ? 'Срочно (+30%)' : 'Стандарт';
    const noteStr = isUpdate
      ? `ИЗМЕНЕНИЕ ЗАЯВКИ · Талон ${ticketId} (первая отправка в ${initialSubmittedTime.value})`
      : `Талон ${ticketId}`;

    await postApplication({
      deal: `${scenarioObj?.title ?? 'Мастерплан 2027'} [${marketTag.value}]`,
      vertical: vObj?.label ?? 'Не указана',
      turnover: form.turnover || '—',
      term: `${termStr} · ${termRangeLabel.value}`,
      format: `${selectedPayment.value.label} · ${paymentStr}`,
      total: q ? q.totalFormatted : 'По расчёту',
      name: form.contactName.trim(),
      contact: form.contactPhone.trim(),
      taskNote: noteStr,
      ref: refCode.value,
      source: typeof window !== 'undefined' ? window.location.href : '/apply',
      consent: consent.value,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    });

    const nowStamp = formatNowStamp();
    ticketTimestamp.value = nowStamp;
    if (!hasSubmittedOnce.value) {
      hasSubmittedOnce.value = true;
      initialSubmittedTime.value = formatNowTimeOnly();
      isEditedSubmission.value = false;
    } else {
      isEditedSubmission.value = true;
    }

    submitted.value = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    const offline =
      typeof navigator !== 'undefined' && navigator.onLine === false;
    if (!offline) {
      const nowStamp = formatNowStamp();
      ticketTimestamp.value = nowStamp;
      if (!hasSubmittedOnce.value) {
        hasSubmittedOnce.value = true;
        initialSubmittedTime.value = formatNowTimeOnly();
        isEditedSubmission.value = false;
      } else {
        isEditedSubmission.value = true;
      }

      submitted.value = true;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    submitError.value =
      err instanceof Error
        ? err.message
        : 'Нет подключения к интернету. Проверьте сеть и попробуйте ещё раз.';
  } finally {
    submitting.value = false;
  }
}

function resetSent(): void {
  submitted.value = false;
  step.value = 1;
}

watch(
  () => route.hash,
  (newHash) => {
    if (newHash) {
      applyHashState(newHash);
    }
  },
);

onMounted(() => {
  captureRefFromSearch(window.location.search);
  refCode.value = readPartnerRef();
  applyHashState(window.location.hash);
  window.addEventListener('keydown', onKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown);
});
</script>

<template>
  <div class="intake-shell">
    <div class="intake-page">
      <header class="top-bar">
        <button
          type="button"
          class="brand-btn"
          aria-label="На главную 0err.ru"
          @click="goHome"
        >
          <span class="brand-mark-wrap" aria-hidden="true">
            <HonestMark size="100%" />
          </span>
          <span class="brand-name">Честная цифра</span>
        </button>

        <div class="top-actions">
          <div class="market-switch" role="group" aria-label="Регион компании">
            <button
              v-for="m in TRACK_MARKETS"
              :key="m.id"
              type="button"
              class="market-pill"
              :class="{ 'is-active': market === m.id }"
              @click="selectMarket(m.id)"
            >
              {{ m.short }}
            </button>
          </div>

          <button type="button" class="close-btn" @click="goHome">
            <span>Закрыть</span>
            <span class="close-x" aria-hidden="true">×</span>
          </button>
        </div>
      </header>

      <main v-if="!submitted" class="main-col">
        <section class="hero-block">
          <div class="ticket-row">
            <span class="ticket-pill">Талон {{ ticketId }}</span>
            <span v-if="hasSubmittedOnce" class="slot-pill is-editing">
              Редактирование заявки
            </span>
            <span v-else class="slot-pill">Слот открыт</span>
          </div>
          <h1 class="hero-title">Заявка на чекап</h1>
          <p class="hero-sub">
            {{ heroSubhead }}
          </p>
        </section>

        <section class="block" aria-labelledby="intent-heading">
          <div class="block-head">
            <h2 id="intent-heading" class="block-title">Сценарий</h2>
          </div>

          <div class="intent-grid">
            <button
              v-for="sc in INTENT_SCENARIOS"
              :key="sc.id"
              type="button"
              class="intent-card"
              :class="{
                'is-selected': intent === sc.id,
                'is-flagship': sc.id === 'masterplan',
              }"
              @click="selectIntent(sc.id)"
            >
              <span class="intent-top">
                <span class="intent-title">{{ sc.title }}</span>
                <span class="intent-sub">{{ sc.subtitle }}</span>
              </span>
              <span class="intent-check" aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3.5 8.5L6.5 11.5L12.5 4.5"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
            </button>
          </div>
        </section>

        <section class="block" aria-labelledby="modules-heading">
          <div class="block-head">
            <h2 id="modules-heading" class="block-title">
              Архитектура решения
            </h2>
          </div>

          <div class="arch-columns-head" aria-hidden="true">
            <span class="arch-col-tag">Забираем</span>
            <span class="arch-col-spacer"></span>
            <span class="arch-col-tag">Доставляем</span>
          </div>

          <div class="arch-rows">
            <div
              v-for="(mod, idx) in SCENARIO_MODULES"
              :key="mod.id"
              class="arch-pair"
            >
              <span class="arch-mobile-tag" aria-hidden="true">Забираем</span>
              <button
                type="button"
                class="arch-card arch-card--input"
                @click="openModule(mod)"
              >
                <div class="arch-card-top">
                  <span class="arch-kicker">Модуль {{ idx + 1 }}</span>
                  <span class="arch-arrow" aria-hidden="true">↗</span>
                </div>
                <div class="arch-name">{{ mod.title }}</div>
                <p class="arch-lead">{{ mod.lead }}</p>
              </button>

              <div class="arch-connector" aria-hidden="true">
                <svg viewBox="0 0 24 14" fill="none">
                  <path
                    d="M1 7H22M22 7L16.5 2M22 7L16.5 12"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </div>

              <span class="arch-mobile-tag" aria-hidden="true">Доставляем</span>
              <button
                type="button"
                class="arch-card arch-card--output"
                @click="openModule(mod)"
              >
                <div class="arch-card-top">
                  <span class="arch-kicker">{{ mod.outputTag }}</span>
                  <span class="arch-arrow" aria-hidden="true">↗</span>
                </div>
                <div class="arch-name">{{ mod.outputTitle }}</div>
                <p class="arch-lead">{{ mod.outputLead }}</p>
              </button>
            </div>
          </div>

          <div class="arch-summary-banner">
            <div class="arch-summary-text">
              <div class="arch-summary-title">
                Всё готово. Остаётся только
                <button
                  type="button"
                  class="inline-doc-link"
                  @click="openChecklist"
                >
                  запустить
                </button>.
              </div>
              <p class="arch-summary-sub">
                Пройдите 5-минутный тест на готовность бизнеса к чекапу.
              </p>
            </div>
            <button
              type="button"
              class="arch-summary-cta"
              @click="openChecklist"
            >
              Проверить готовность
            </button>
          </div>
        </section>

        <section
          id="apply-form"
          class="block form-card"
          aria-labelledby="params-heading"
        >
          <div class="form-card-head">
            <h2 id="params-heading" class="block-title">Параметры</h2>
            <button
              type="button"
              class="details-link-btn"
              @click="openSheet"
            >
              <span>Подробности</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>

          <div class="field-group">
            <span class="field-label">Отрасль</span>
            <div class="pill-wrap">
              <button
                v-for="v in currentVerticals"
                :key="v.id"
                type="button"
                class="choice-pill"
                :class="{ 'is-active': form.vertical === v.id }"
                @click="form.vertical = v.id"
              >
                {{ v.label }}
              </button>
            </div>
          </div>

          <div class="field-group">
            <span class="field-label">Годовая выручка</span>
            <div class="pill-wrap">
              <button
                v-for="t in DEFAULT_TERMS"
                :key="t.id"
                type="button"
                class="choice-pill"
                :class="{ 'is-active': form.turnover === t.id }"
                @click="form.turnover = t.id"
              >
                {{ t.label }}
              </button>
            </div>
          </div>

          <div class="field-group">
            <span class="field-label">Срок исполнения</span>
            <div class="term-toggle-row">
              <button
                type="button"
                class="term-toggle-btn"
                :class="{ 'is-urgent': isUrgent }"
                @click="toggleTerm"
              >
                <span class="term-toggle-icon" aria-hidden="true">
                  <svg viewBox="0 0 18 18" fill="none">
                    <path
                      d="M4 6.5H13.5M13.5 6.5L10.8 3.8M13.5 6.5L10.8 9.2"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M14 11.5H4.5M4.5 11.5L7.2 8.8M4.5 11.5L7.2 14.2"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </span>
                <span class="term-toggle-text">{{ termSummaryLabel }}</span>
              </button>
              <span class="term-dates-meta">
                {{ termRangeLabel }} · {{ deliveryDateLabel }}
              </span>
            </div>
          </div>

          <div class="price-box">
            <div class="price-box-top">
              <span class="price-box-kicker">Полный цикл чекапа</span>
              <span class="price-accuracy-badge">Погрешность ≤ 5%</span>
            </div>

            <div class="price-main-line">
              <div class="price-main-left">
                <span class="price-value">
                  {{ quote ? quote.totalFormatted : '—' }}
                </span>
                <span class="price-included-note">
                  25 000 ₽ включено в итоговую сумму
                </span>
              </div>
              <button
                type="button"
                class="price-breakdown-btn"
                @click="openSheet"
              >
                Расчёты ↗
              </button>
            </div>

            <p class="price-footnote">
              Сегодня фиксируется обработка запроса и спецификация — 10 000 ₽.
              Остаток вносится после утверждения периметра проверки.
            </p>
          </div>

          <div class="divider-line"></div>

          <div class="contacts-head">
            <h3 class="contacts-title">Контакты и формат оплаты</h3>
          </div>

          <div class="inputs-grid">
            <label class="input-field">
              <span class="input-label">Имя</span>
              <input
                v-model="form.contactName"
                type="text"
                class="text-input"
                :class="{ 'has-error': showNameError }"
                placeholder="Как к вам обращаться"
                autocomplete="name"
                @blur="touched.contactName = true"
              />
              <span v-if="showNameError" class="input-error">
                Укажите имя (минимум 2 символа)
              </span>
            </label>

            <label class="input-field">
              <span class="input-label">Телефон или мессенджер</span>
              <input
                :value="form.contactPhone"
                type="tel"
                class="text-input"
                :class="{ 'has-error': showPhoneError }"
                placeholder="+7 (999) 000-00-00"
                autocomplete="tel"
                @input="onPhoneInput"
                @blur="touched.contactPhone = true"
              />
              <span v-if="showPhoneError" class="input-error">
                Проверьте номер телефона (минимум 10 цифр)
              </span>
            </label>
          </div>

          <div class="field-group payer-group">
            <span class="field-label">Плательщик</span>
            <div class="pill-wrap">
              <button
                v-for="pm in PAYMENT_METHODS"
                :key="pm.id"
                type="button"
                class="choice-pill"
                :class="{ 'is-active': form.paymentMethod === pm.id }"
                @click="form.paymentMethod = pm.id"
              >
                {{ pm.label }}
              </button>
            </div>

            <div v-if="isCompanyPayment" class="inn-wrap">
              <label class="input-field">
                <span class="input-label">ИНН компании или ИП</span>
                <input
                  :value="form.companyInn"
                  type="text"
                  inputmode="numeric"
                  class="text-input"
                  :class="{ 'has-error': showInnError }"
                  placeholder="10 или 12 цифр"
                  @input="onInnInput"
                  @blur="touched.companyInn = true"
                />
                <span v-if="showInnError" class="input-error">
                  ИНН должен содержать 10 цифр (ООО) или 12 цифр (ИП)
                </span>
              </label>
            </div>

            <p class="payment-note">
              {{ selectedPayment.note }}
            </p>
          </div>

          <label class="consent-row">
            <input
              v-model="consent"
              type="checkbox"
              class="consent-checkbox"
            />
            <span class="consent-text">
              Принимаю
              <RouterLink
                :to="legalDocPath('terms')"
                target="_blank"
                rel="noopener"
                class="legal-link"
                @click.stop
              >условия использования</RouterLink>,
              <RouterLink
                :to="legalDocPath('offer')"
                target="_blank"
                rel="noopener"
                class="legal-link"
                @click.stop
              >оферту</RouterLink>,
              <RouterLink
                :to="legalDocPath('policy')"
                target="_blank"
                rel="noopener"
                class="legal-link"
                @click.stop
              >политику конфиденциальности</RouterLink>
              и даю
              <RouterLink
                :to="legalDocPath('consent')"
                target="_blank"
                rel="noopener"
                class="legal-link"
                @click.stop
              >согласие на обработку персональных данных</RouterLink>.
            </span>
          </label>

          <p v-if="submitError" class="submit-error" role="alert">
            {{ submitError }}
          </p>
        </section>

        <section class="block roadmap-block" aria-labelledby="roadmap-heading">
          <div class="roadmap-head">
            <h2 id="roadmap-heading" class="roadmap-title">Карта чекапа</h2>
            <p class="roadmap-sub">Маршрут от заявки до результата</p>
          </div>

          <div class="roadmap-list">
            <template v-for="(st, index) in RETRO_STEPS" :key="st.id">
              <div
                class="roadmap-item"
                :class="{ 'is-active': index === 0 }"
              >
                <div class="roadmap-card">
                  <div class="roadmap-card-top">
                    <span class="roadmap-num">{{ st.num }}</span>
                    <span class="roadmap-tag">{{ st.tag }}</span>
                  </div>
                  <div class="roadmap-name">{{ st.title }}</div>
                  <p class="roadmap-desc">{{ st.desc }}</p>
                </div>
              </div>

              <div
                v-if="index < RETRO_STEPS.length - 1"
                class="roadmap-arrow"
                aria-hidden="true"
              >
                <span class="roadmap-arrow-line"></span>
                <svg
                  class="roadmap-arrow-tip"
                  viewBox="0 0 12 8"
                  fill="none"
                >
                  <path
                    d="M1 1.5L6 6.5L11 1.5"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </div>
            </template>
          </div>
        </section>

        <section class="transparency-wrap" aria-label="Прозрачность работы">
          <Transparent />
        </section>
      </main>

      <main v-else class="main-col">
        <section class="sent-card" aria-live="polite">
          <div class="ticket-row">
            <span class="ticket-pill">Талон {{ ticketId }}</span>
            <span class="slot-pill">{{ ticketTimestamp }}</span>
          </div>

          <h1 class="sent-title">
            {{ isEditedSubmission ? 'Параметры заявки обновлены' : 'Заявка принята в работу' }}
          </h1>
          <p class="sent-sub">
            {{
              isEditedSubmission
                ? `Обновили данные по талону ${ticketId}. Ведущий аналитик учтёт новые параметры перед 30-минутным телемостом.`
                : `Зафиксировали запрос по талону ${ticketId}. Ведущий аналитик свяжется с вами в MAX или по телефону, чтобы согласовать время 30-минутного телемоста.`
            }}
          </p>

          <div class="sent-summary">
            <div class="sent-row">
              <span class="sent-k">Запрос</span>
              <span class="sent-v">{{ confirmedScenarioLabel }}</span>
            </div>
            <div class="sent-row">
              <span class="sent-k">Оплата сегодня</span>
              <span class="sent-v">{{ PACK_SUMMARY }}</span>
            </div>
            <div class="sent-row">
              <span class="sent-k">Плательщик</span>
              <span class="sent-v">{{ confirmedPaymentLabel }}</span>
            </div>
          </div>

          <div class="sent-actions">
            <button type="button" class="primary-pill-btn" @click="goHome">
              Вернуться на главную
            </button>
            <button type="button" class="ghost-pill-btn" @click="resetSent">
              Изменить параметры
            </button>
          </div>
        </section>
      </main>
    </div>

    <div v-if="!submitted" class="sticky-bar" role="region" aria-label="Итог заявки">
      <div class="sticky-inner">
        <button
          type="button"
          class="sticky-quote-btn"
          aria-label="Открыть расчёт стоимости"
          @click="openSheet"
        >
          <span class="sticky-price">
            {{ quote ? quote.totalFormatted : '—' }}
          </span>
          <span class="sticky-meta">
            {{ termRangeLabel }} · {{ deliveryDateLabel }}
          </span>
        </button>

        <button
          type="button"
          class="sticky-submit-btn"
          :class="{
            'is-ready': formReady && !submitting,
            'is-muted': !formReady && !submitting,
          }"
          :disabled="submitting"
          @click="submitForm"
        >
          <svg
            v-if="formReady && !submitting"
            class="sticky-submit-icon"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3.2 8.4L6.3 11.5L12.8 4.6"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span>
            {{
              submitting
                ? 'Отправляем…'
                : hasSubmittedOnce
                  ? 'Обновить заявку'
                  : 'Отправить заявку'
            }}
          </span>
        </button>
      </div>
    </div>

    <div
      v-if="activeModule"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="`mod-title-${activeModule.id}`"
      @click.self="closeModule"
    >
      <div class="modal-card">
        <div class="modal-head">
          <div>
            <span class="modal-kicker">{{ activeModule.kicker }}</span>
            <h2 :id="`mod-title-${activeModule.id}`" class="modal-title">
              {{ activeModule.title }}
            </h2>
          </div>
          <button
            type="button"
            class="modal-close"
            aria-label="Закрыть окно"
            @click="closeModule"
          >
            ×
          </button>
        </div>

        <p class="modal-lead">{{ activeModule.lead }}</p>

        <div class="modal-result-box">
          <div class="modal-result-head">
            <span class="modal-result-kicker">Результат модуля</span>
            <span class="modal-result-tag">{{ activeModule.outputTag }}</span>
          </div>
          <div class="modal-result-title">
            {{ activeModule.outputTitle }}
          </div>
          <p class="modal-result-lead">{{ activeModule.outputLead }}</p>
          <ul class="modal-result-list">
            <li
              v-for="item in activeModule.deliverables"
              :key="item"
              class="modal-result-item"
            >
              <svg
                class="modal-check-icon"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3.2 8.4L6.3 11.5L12.8 4.6"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>

        <div v-if="activeModule.protocols?.length" class="protocols-section">
          <div class="protocols-head">
            <span class="protocols-label">Методология и протоколы</span>
          </div>

          <div class="protocol-pills" role="tablist">
            <button
              v-for="pr in activeModule.protocols"
              :key="pr.id"
              type="button"
              role="tab"
              class="protocol-pill"
              :aria-selected="activeProtocol?.id === pr.id"
              :class="{ 'is-active': activeProtocol?.id === pr.id }"
              @click="selectProtocol(pr.id)"
            >
              {{ pr.badge }}
            </button>
          </div>

          <div v-if="activeProtocol" class="protocol-card">
            <div class="protocol-card-title">{{ activeProtocol.title }}</div>
            <p class="protocol-card-desc">{{ activeProtocol.desc }}</p>
          </div>
        </div>

        <div class="modal-foot">
          <button
            type="button"
            class="primary-pill-btn modal-done-btn"
            @click="closeModule"
          >
            Понятно
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="checklistOpen"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checklist-modal-title"
      @click.self="closeChecklist"
    >
      <div class="modal-card">
        <div class="modal-head">
          <div>
            <span class="modal-kicker">Чек-лист перед стартом</span>
            <h2 id="checklist-modal-title" class="modal-title">
              {{ LAUNCH_CHECKLIST.title }}
            </h2>
          </div>
          <button
            type="button"
            class="modal-close"
            aria-label="Закрыть чек-лист"
            @click="closeChecklist"
          >
            ×
          </button>
        </div>

        <p class="modal-lead">{{ LAUNCH_CHECKLIST.lead }}</p>

        <ul class="checklist-items">
          <li
            v-for="item in LAUNCH_CHECKLIST.items"
            :key="item.id"
            class="checklist-item"
          >
            <span class="checklist-item-title">{{ item.title }}</span>
            <span class="checklist-item-detail">{{ item.detail }}</span>
          </li>
        </ul>

        <div class="modal-foot">
          <button
            type="button"
            class="primary-pill-btn modal-done-btn"
            @click="closeChecklist"
          >
            Готово к запуску
          </button>
        </div>
      </div>
    </div>

    <IntakeSheet
      :open="sheetOpen"
      :ticket-id="ticketId"
      :intent="intent"
      :quote="quote"
      :summary="summary"
      :term="term"
      :term-range-label="termRangeLabel"
      :delivery-date-label="deliveryDateLabel"
      @close="closeSheet"
      @toggle-term="toggleTerm"
    />
  </div>
</template>
<style scoped>
.intake-shell {
  min-height: 100vh;
  background: var(--light-field, #ebf1e5);
  color: var(--light-ink, #171d14);
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter',
    system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  padding-bottom: 104px;
}

.intake-page {
  max-width: 780px;
  margin: 0 auto;
  padding: 20px 18px 36px;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 26px;
}

.brand-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  border: none;
  background: transparent;
  padding: 4px 0;
  cursor: pointer;
  color: var(--light-ink, #171d14);
}

.brand-mark-wrap {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.brand-name {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.market-switch {
  display: inline-flex;
  align-items: center;
  background: var(--light-paper, #ffffff);
  border: 1px solid var(--light-line, rgba(23, 29, 20, 0.1));
  border-radius: 999px;
  padding: 3px;
  gap: 2px;
}

.market-pill {
  border: none;
  background: transparent;
  color: var(--light-muted, #5c6654);
  font-size: 12px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.market-pill.is-active {
  background: var(--light-ink, #171d14);
  color: var(--light-on-ink, #f7faf3);
}

.close-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--light-line, rgba(23, 29, 20, 0.1));
  background: var(--light-paper, #ffffff);
  color: var(--light-ink, #171d14);
  font-size: 13px;
  font-weight: 500;
  padding: 7px 13px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.16s ease;
}

.close-btn:hover {
  background: var(--light-plate, #e1e9d9);
}

.close-x {
  font-size: 16px;
  line-height: 1;
  color: var(--light-muted, #5c6654);
}

.main-col {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.hero-block {
  padding-top: 4px;
}

.ticket-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.ticket-pill {
  display: inline-flex;
  align-items: center;
  background: var(--light-ink, #171d14);
  color: var(--light-on-ink, #f7faf3);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.01em;
  padding: 5px 12px;
  border-radius: 999px;
}

.slot-pill {
  display: inline-flex;
  align-items: center;
  background: var(--light-paper, #ffffff);
  border: 1px solid var(--light-line, rgba(23, 29, 20, 0.1));
  color: var(--light-muted, #5c6654);
  font-size: 12px;
  font-weight: 500;
  padding: 5px 12px;
  border-radius: 999px;
}

.slot-pill.is-editing {
  background: #3b4d2b;
  border-color: #3b4d2b;
  color: #ebf1e5;
  font-weight: 600;
}

.hero-title {
  margin: 0 0 10px;
  font-size: clamp(30px, 5vw, 42px);
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.08;
}

.hero-sub {
  margin: 0;
  font-size: 16px;
  line-height: 1.52;
  color: var(--light-muted, #5c6654);
  max-width: 640px;
}

.block {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.block-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.block-title {
  margin: 0;
  font-size: clamp(19px, 2.5vw, 23px);
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--light-ink, #171d14);
}

.intent-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.intent-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  background: var(--light-paper, #ffffff);
  border: 1px solid var(--light-line, rgba(23, 29, 20, 0.1));
  border-radius: 18px;
  padding: 16px 16px 17px;
  cursor: pointer;
  transition: border-color 0.18s ease, background-color 0.18s ease,
    transform 0.15s ease;
}

.intent-card:hover {
  border-color: rgba(23, 29, 20, 0.28);
}

.intent-card.is-selected {
  background: var(--light-ink, #171d14);
  border-color: var(--light-ink, #171d14);
  color: var(--light-on-ink, #f7faf3);
}

.intent-top {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.intent-title {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.015em;
  line-height: 1.25;
}

.intent-sub {
  font-size: 13px;
  line-height: 1.4;
  color: var(--light-muted, #5c6654);
}

.intent-card.is-selected .intent-sub {
  color: rgba(247, 250, 243, 0.72);
}

.intent-check {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  border: 1px solid var(--light-line, rgba(23, 29, 20, 0.16));
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: transparent;
  margin-top: 1px;
}

.intent-check svg {
  width: 13px;
  height: 13px;
}

.intent-card.is-selected .intent-check {
  background: #3b4d2b;
  border-color: #3b4d2b;
  color: #ebf1e5;
}

.arch-columns-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 28px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  padding: 0 4px;
}

.arch-col-tag {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--light-muted, #5c6654);
}

.arch-mobile-tag {
  display: none;
}

.arch-rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.arch-pair {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 28px minmax(0, 1fr);
  align-items: stretch;
  gap: 10px;
}

.arch-card {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  text-align: left;
  background: var(--light-paper, #ffffff);
  border: 1px solid var(--light-line, rgba(23, 29, 20, 0.1));
  border-radius: 18px;
  padding: 15px 16px 16px;
  cursor: pointer;
  transition: border-color 0.18s ease, background-color 0.18s ease;
}

.arch-card:hover {
  border-color: rgba(23, 29, 20, 0.28);
}

.arch-card--output {
  background: var(--light-plate, #e1e9d9);
  border-color: transparent;
}

.arch-card--output:hover {
  border-color: rgba(23, 29, 20, 0.22);
}

.arch-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.arch-kicker {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--light-muted, #5c6654);
}

.arch-arrow {
  font-size: 13px;
  color: var(--light-muted, #5c6654);
  line-height: 1;
}

.arch-name {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--light-ink, #171d14);
  margin-bottom: 4px;
}

.arch-lead {
  margin: 0;
  font-size: 13px;
  line-height: 1.42;
  color: var(--light-muted, #5c6654);
}

.arch-connector {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--light-muted, #5c6654);
}

.arch-connector svg {
  width: 22px;
  height: 14px;
}

.arch-summary-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background: var(--light-paper, #ffffff);
  border: 1px solid var(--light-line, rgba(23, 29, 20, 0.1));
  border-radius: 18px;
  padding: 16px 18px;
  margin-top: 2px;
}

.arch-summary-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.arch-summary-title {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--light-ink, #171d14);
}

.inline-doc-link {
  border: none;
  background: transparent;
  padding: 0;
  font: inherit;
  color: #3b4d2b;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.arch-summary-sub {
  margin: 0;
  font-size: 13px;
  line-height: 1.4;
  color: var(--light-muted, #5c6654);
}

.arch-summary-cta {
  border: none;
  background: var(--light-ink, #171d14);
  color: var(--light-on-ink, #f7faf3);
  font-size: 13px;
  font-weight: 600;
  padding: 10px 16px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: opacity 0.16s ease;
}

.arch-summary-cta:hover {
  opacity: 0.9;
}

.form-card {
  background: var(--light-paper, #ffffff);
  border: 1px solid var(--light-line, rgba(23, 29, 20, 0.1));
  border-radius: 24px;
  padding: 22px 20px 24px;
  gap: 18px;
}

.form-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.details-link-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: none;
  background: var(--light-field, #ebf1e5);
  color: var(--light-ink, #171d14);
  font-size: 13px;
  font-weight: 600;
  padding: 7px 13px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.16s ease;
}

.details-link-btn:hover {
  background: var(--light-plate, #e1e9d9);
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.field-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--light-muted, #5c6654);
}

.pill-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.choice-pill {
  border: none;
  background: var(--light-field, #ebf1e5);
  color: var(--light-ink, #171d14);
  font-size: 13px;
  font-weight: 500;
  padding: 9px 14px;
  border-radius: 12px;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.choice-pill:hover {
  background: var(--light-plate, #e1e9d9);
}

.choice-pill.is-active {
  background: var(--light-ink, #171d14);
  color: var(--light-on-ink, #f7faf3);
  font-weight: 600;
}

.term-toggle-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 14px;
}

.term-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: none;
  background: var(--light-field, #ebf1e5);
  color: var(--light-ink, #171d14);
  font-size: 13px;
  font-weight: 600;
  padding: 9px 14px;
  border-radius: 12px;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.term-toggle-btn.is-urgent {
  background: var(--light-ink, #171d14);
  color: var(--light-on-ink, #f7faf3);
}

.term-toggle-icon {
  width: 16px;
  height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.term-toggle-icon svg {
  width: 16px;
  height: 16px;
}

.term-dates-meta {
  font-size: 13px;
  font-weight: 500;
  color: var(--light-muted, #5c6654);
}

.price-box {
  background: var(--light-field, #ebf1e5);
  border-radius: 18px;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.price-box-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.price-box-kicker {
  font-size: 12px;
  font-weight: 600;
  color: var(--light-muted, #5c6654);
}

.price-accuracy-badge {
  display: inline-flex;
  align-items: center;
  background: #3b4d2b;
  color: #ebf1e5;
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
}

.price-main-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.price-main-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.price-value {
  font-size: clamp(24px, 4vw, 30px);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: var(--light-ink, #171d14);
}

.price-included-note {
  font-size: 12px;
  font-weight: 500;
  color: #3b4d2b;
}

.price-breakdown-btn {
  border: none;
  background: var(--light-paper, #ffffff);
  color: var(--light-ink, #171d14);
  font-size: 13px;
  font-weight: 600;
  padding: 8px 14px;
  border-radius: 999px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.16s ease;
}

.price-breakdown-btn:hover {
  background: var(--light-plate, #e1e9d9);
}

.price-footnote {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--light-muted, #5c6654);
}

.divider-line {
  height: 1px;
  background: var(--light-line, rgba(23, 29, 20, 0.1));
  margin: 2px 0;
}

.contacts-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.contacts-title {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.inputs-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.input-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.input-label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--light-muted, #5c6654);
}

.text-input {
  width: 100%;
  box-sizing: border-box;
  border: none;
  background: var(--light-field, #ebf1e5);
  color: var(--light-ink, #171d14);
  font-size: 15px;
  font-weight: 500;
  padding: 12px 14px;
  border-radius: 13px;
  outline: none;
  transition: box-shadow 0.16s ease, background-color 0.16s ease;
}

.text-input::placeholder {
  color: rgba(92, 102, 84, 0.65);
}

.text-input:focus {
  box-shadow: 0 0 0 2px rgba(23, 29, 20, 0.25);
}

.text-input.has-error {
  box-shadow: 0 0 0 2px #b42318;
}

.input-error {
  font-size: 12px;
  color: #b42318;
}

.payer-group {
  margin-top: 2px;
}

.inn-wrap {
  margin-top: 4px;
  max-width: 340px;
}

.payment-note {
  margin: 2px 0 0;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--light-muted, #5c6654);
}

.consent-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
  margin-top: 2px;
}

.consent-checkbox {
  width: 17px;
  height: 17px;
  margin-top: 2px;
  accent-color: var(--light-ink, #171d14);
  flex-shrink: 0;
  cursor: pointer;
}

.consent-text {
  font-size: 12.5px;
  line-height: 1.48;
  color: var(--light-muted, #5c6654);
}

.legal-link {
  color: var(--light-ink, #171d14);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.legal-link:hover {
  color: #3b4d2b;
}

.submit-error {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  color: #b42318;
  background: rgba(180, 35, 24, 0.08);
  padding: 10px 14px;
  border-radius: 12px;
}

.roadmap-block {
  gap: 16px;
}

.roadmap-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.roadmap-title {
  margin: 0;
  font-size: clamp(19px, 2.5vw, 23px);
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--light-ink, #171d14);
}

.roadmap-sub {
  margin: 0;
  font-size: clamp(19px, 2.5vw, 23px);
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--light-muted, #5c6654);
}

.roadmap-list {
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.roadmap-card {
  background: var(--light-paper, #ffffff);
  border: 1px solid var(--light-line, rgba(23, 29, 20, 0.1));
  border-radius: 18px;
  padding: 16px 18px;
}

.roadmap-item.is-active .roadmap-card {
  background: var(--light-field, #ebf1e5);
  border-color: rgba(23, 29, 20, 0.18);
}

.roadmap-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 6px;
}

.roadmap-num {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--light-ink, #171d14);
}

.roadmap-tag {
  font-size: 12px;
  font-weight: 500;
  color: var(--light-muted, #5c6654);
}

.roadmap-name {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.015em;
  margin-bottom: 4px;
}

.roadmap-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--light-muted, #5c6654);
}

.roadmap-arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 26px;
  color: var(--light-muted, #5c6654);
}

.roadmap-arrow-line {
  width: 1.5px;
  flex: 1;
  background: currentColor;
  opacity: 0.55;
}

.roadmap-arrow-tip {
  width: 12px;
  height: 8px;
  flex-shrink: 0;
  margin-top: -2px;
}

.transparency-wrap {
  margin-top: 4px;
}

.sent-card {
  background: var(--light-paper, #ffffff);
  border: 1px solid var(--light-line, rgba(23, 29, 20, 0.1));
  border-radius: 24px;
  padding: 26px 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sent-title {
  margin: 0;
  font-size: clamp(26px, 4.5vw, 34px);
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.12;
}

.sent-sub {
  margin: 0;
  font-size: 15px;
  line-height: 1.5;
  color: var(--light-muted, #5c6654);
  max-width: 600px;
}

.sent-summary {
  background: var(--light-field, #ebf1e5);
  border-radius: 16px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sent-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 14px;
  font-size: 13.5px;
}

.sent-k {
  color: var(--light-muted, #5c6654);
}

.sent-v {
  font-weight: 600;
  text-align: right;
  color: var(--light-ink, #171d14);
}

.sent-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
}

.primary-pill-btn {
  border: none;
  background: var(--light-ink, #171d14);
  color: var(--light-on-ink, #f7faf3);
  font-size: 14px;
  font-weight: 600;
  padding: 12px 20px;
  border-radius: 999px;
  cursor: pointer;
  transition: opacity 0.16s ease;
}

.primary-pill-btn:hover {
  opacity: 0.9;
}

.ghost-pill-btn {
  border: none;
  background: var(--light-field, #ebf1e5);
  color: var(--light-ink, #171d14);
  font-size: 14px;
  font-weight: 600;
  padding: 12px 20px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.16s ease;
}

.ghost-pill-btn:hover {
  background: var(--light-plate, #e1e9d9);
}

.sticky-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px));
  background: linear-gradient(
    to top,
    rgba(235, 241, 229, 0.96) 72%,
    rgba(235, 241, 229, 0)
  );
  pointer-events: none;
}

.sticky-inner {
  max-width: 780px;
  margin: 0 auto;
  background: var(--light-ink, #171d14);
  color: var(--light-on-ink, #f7faf3);
  border-radius: 20px;
  padding: 10px 12px 10px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-shadow: 0 14px 32px rgba(23, 29, 20, 0.22);
  pointer-events: auto;
}

.sticky-quote-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  border: none;
  background: transparent;
  padding: 2px 0;
  color: inherit;
  cursor: pointer;
  text-align: left;
  min-width: 0;
}

.sticky-price {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.15;
}

.sticky-meta {
  font-size: 12px;
  color: rgba(247, 250, 243, 0.72);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.sticky-submit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  border: none;
  border-radius: 14px;
  padding: 12px 18px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  background: rgba(247, 250, 243, 0.14);
  color: rgba(247, 250, 243, 0.62);
  transition: background-color 0.22s ease, color 0.22s ease,
    transform 0.15s ease, box-shadow 0.22s ease;
}

.sticky-submit-btn.is-muted {
  background: rgba(247, 250, 243, 0.14);
  color: rgba(247, 250, 243, 0.62);
}

.sticky-submit-btn.is-ready {
  background: #ffffff;
  color: var(--light-ink, #171d14);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
}

.sticky-submit-btn.is-ready:hover {
  background: var(--light-field, #ebf1e5);
}

.sticky-submit-btn:disabled {
  opacity: 0.7;
  cursor: wait;
}

.sticky-submit-icon {
  width: 15px;
  height: 15px;
  color: #3b4d2b;
  flex-shrink: 0;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(23, 29, 20, 0.52);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.modal-card {
  width: 100%;
  max-width: 560px;
  max-height: 88vh;
  overflow-y: auto;
  background: var(--light-paper, #ffffff);
  color: var(--light-ink, #171d14);
  border-radius: 24px;
  padding: 22px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: 0 24px 60px rgba(23, 29, 20, 0.28);
}

.modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.modal-kicker {
  display: block;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--light-muted, #5c6654);
  margin-bottom: 4px;
}

.modal-title {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.modal-close {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 999px;
  background: var(--light-field, #ebf1e5);
  color: var(--light-ink, #171d14);
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.modal-lead {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.5;
  color: var(--light-muted, #5c6654);
}

.modal-result-box {
  background: var(--light-ink, #171d14);
  color: var(--light-on-ink, #f7faf3);
  border-radius: 18px;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.modal-result-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.modal-result-kicker {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #c8d9b8;
}

.modal-result-tag {
  font-size: 11px;
  font-weight: 600;
  color: rgba(247, 250, 243, 0.72);
}

.modal-result-title {
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.modal-result-lead {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.45;
  color: rgba(247, 250, 243, 0.78);
}

.modal-result-list {
  list-style: none;
  margin: 6px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.modal-result-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13.5px;
  line-height: 1.4;
  color: #c8d9b8;
}

.modal-check-icon {
  width: 15px;
  height: 15px;
  margin-top: 2px;
  flex-shrink: 0;
  color: #c8d9b8;
}

.protocols-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.protocols-label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--light-muted, #5c6654);
}

.protocol-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.protocol-pill {
  border: none;
  background: var(--light-plate, #e1e9d9);
  color: var(--light-ink, #171d14);
  font-size: 12px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.protocol-pill.is-active {
  background: #3b4d2b;
  color: #ebf1e5;
}

.protocol-card {
  background: var(--light-plate, #e1e9d9);
  border-radius: 14px;
  padding: 13px 15px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.protocol-card-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--light-ink, #171d14);
}

.protocol-card-desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--light-muted, #5c6654);
}

.checklist-items {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.checklist-item {
  background: var(--light-field, #ebf1e5);
  border-radius: 14px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.checklist-item-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--light-ink, #171d14);
}

.checklist-item-detail {
  font-size: 13px;
  line-height: 1.42;
  color: var(--light-muted, #5c6654);
}

.modal-foot {
  display: flex;
  justify-content: flex-end;
  margin-top: 2px;
}

.modal-done-btn {
  width: 100%;
}

@media (max-width: 640px) {
  .intake-page {
    padding: 14px 14px 28px;
  }

  .top-bar {
    margin-bottom: 20px;
  }

  .brand-name {
    font-size: 15px;
  }

  .close-btn span:first-child {
    display: none;
  }

  .close-btn {
    padding: 7px 11px;
  }

  .intent-grid {
    grid-template-columns: 1fr;
  }

  .arch-columns-head {
    display: none;
  }

  .arch-pair {
    grid-template-columns: 1fr;
    gap: 8px;
    padding-bottom: 8px;
  }

  .arch-mobile-tag {
    display: block;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--light-muted, #5c6654);
    margin-top: 4px;
    padding-left: 2px;
  }

  .arch-connector {
    transform: rotate(90deg);
    height: 18px;
  }

  .arch-summary-banner {
    flex-direction: column;
    align-items: flex-start;
  }

  .arch-summary-cta {
    width: 100%;
  }

  .form-card {
    padding: 18px 15px 20px;
    border-radius: 20px;
  }

  .inputs-grid {
    grid-template-columns: 1fr;
  }

  .sent-row {
    flex-direction: column;
    gap: 2px;
  }

  .sent-v {
    text-align: left;
  }

  .sent-actions {
    flex-direction: column;
  }

  .primary-pill-btn,
  .ghost-pill-btn {
    width: 100%;
  }

  .sticky-inner {
    padding: 9px 10px 9px 14px;
    border-radius: 18px;
  }

  .sticky-price {
    font-size: 16px;
  }

  .sticky-submit-btn {
    padding: 11px 14px;
    font-size: 13.5px;
  }
}
</style>
