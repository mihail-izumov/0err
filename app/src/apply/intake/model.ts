import {
  APPLY_INTENTS,
  type ApplyIntent,
  type ApplyRequestPayload,
} from '../../shared/apply-request';

export type { ApplyIntent };
export type ContactMethod = 'max' | 'telegram' | 'call';
export type PaymentMethod = 'card' | 'invoice';
export type SheetKey =
  | 'terms'
  | 'privacy'
  | 'security'
  | 'cookies'
  | 'price'
  | 'amount';

export interface IntakeFormState {
  intent: ApplyIntent;
  market: string;
  amount: string;
  share: string;
  urgent: string;
  note: string;
  link: string;
  name: string;
  role: string;
  phone: string;
  contact: ContactMethod;
  email: string;
  payment: PaymentMethod;
  inn: string;
  agree: boolean;
}

export interface OfferConfig {
  head: string;
  items: [string, string, string];
}

export interface DocMeta {
  title: string;
  sub: string;
}

export interface PriceBreakdownRow {
  step: string;
  fee: string;
  term: string;
  result: string;
  note?: string;
}

export const INTENTS: readonly { key: ApplyIntent; label: string }[] = [
  { key: 'sell', label: 'Продать бизнес' },
  { key: 'buy', label: 'Купить бизнес' },
  { key: 'boost', label: 'Усилить бизнес' },
  { key: 'retro', label: 'Ретро-чекап 2026/2027' },
];

export const OFFER: Record<ApplyIntent, OfferConfig> = {
  sell: {
    head: '30 рабочих дней независимой проверки и 3 документа для переговоров и сделки:',
    items: [
      '<strong>Запрос 1. Потенциал рынка</strong> — ёмкость ниши, динамика сегмента и место компании среди конкурентов.',
      '<strong>Запрос 2. Реальная экономика</strong> — чистая прибыль без кассовых разрывов, скрытые обязательства и риски собственника.',
      '<strong>Запрос 3. План роста на 12 месяцев</strong> — пошаговая дорожная карта увеличения выручки и капитализации.',
    ],
  },
  buy: {
    head: '30 рабочих дней независимой проверки актива до сделки. На выходе — архив расчётов и 3 документа:',
    items: [
      '<strong>Потенциал рынка</strong> — реальный спрос, позиция актива среди конкурентов и риски сжатия ниши.',
      '<strong>Проверка цифр продавца</strong> — подтверждённая чистая прибыль, скрытые долги и зависимость от текущего владельца.',
      '<strong>План после покупки</strong> — какие точки роста дадут окупаемость и сколько потребуют вложений в первый год.',
    ],
  },
  boost: {
    head: '30 рабочих дней глубокого разбора операционки, финансов и команды. На выходе — архив расчётов и 3 документа для роста прибыли:',
    items: [
      '<strong>Правда о текущей экономике</strong> — где реально зарабатываются и где теряются деньги по направлениям, продуктам и каналам.',
      '<strong>Что мешает масштабированию</strong> — узкие места в пропускной способности, ручном управлении и мотивации ключевых ролей.',
      '<strong>Деньги и план на 12 месяцев</strong> — приоритетные рычаги роста чистой прибыли с оцифрованным эффектом и графиком внедрения.',
    ],
  },
  retro: {
    head: '30 рабочих дней сверки итогов 2026 года и сборки плана на 2027 год без иллюзий. На выходе — 4 модуля для собственника и команды:',
    items: [
      '<strong>Модуль А — Сверка факта 2026 года</strong> — очистка итогов года от «бумажной» прибыли по контурам: финансы, продажи, команда и процессы.',
      '<strong>Модуль Б — Мастер-план 2027 года</strong> — матрица реалистичности целей: разделение твёрдых факторов, реальных драйверов и опасных допущений.',
      '<strong>Модули В и Г — «Разбор полётов» и Лист задач</strong> — сценарий 2-часовой сессии с командой, фиксация договорённостей и таблица контроля исполнения.',
    ],
  },
};

export const MARKETS: readonly string[] = [
  'Все рынки',
  'Производство',
  'Розница и e-com',
  'Общепит и HoReCa',
  'Развлечения и парки',
  'Медицина и клиники',
  'Услуги и B2B',
  'Строительство',
  'Логистика и транспорт',
  'IT и SaaS',
  'Агро',
  'Другое',
];

export const ROLES: readonly string[] = [
  'Собственник / Партнёр',
  'Покупатель / Инвестор',
  'Представитель / Брокер',
];

export const SHARE: readonly string[] = [
  '100%',
  'Контрольный (50%+)',
  'Миноритарный',
  'Обсуждается',
];

export const URGENT: readonly string[] = [
  'Как можно быстрее',
  'В этом квартале',
  'Готовлюсь заранее',
];

export const AMOUNT_PRESETS: readonly string[] = [
  'до 50 млн ₽',
  '50–150 млн ₽',
  '150–500 млн ₽',
  '500 млн – 1 млрд ₽',
  'более 1 млрд ₽',
];

export const DOCS: Record<'terms' | 'privacy' | 'security' | 'cookies', DocMeta> = {
  terms: {
    title: 'Условия использования',
    sub: 'Что значит запрос и кто за что отвечает',
  },
  privacy: {
    title: 'Соглашение о конфиденциальности (NDA)',
    sub: 'Как бережём сведения о бизнесе до и после оплаты',
  },
  security: {
    title: 'Защита данных',
    sub: 'Куда идут файлы, кто видит и сколько храним',
  },
  cookies: {
    title: 'Cookies и метрика',
    sub: 'Какие данные собирает сайт и как отключить',
  },
};

export const BENEFIT: readonly { title: string; sub: string }[] = [
  {
    title: 'Без доступа к 1С и счетам на старте',
    sub: 'На телемосте разбираем задачу и смотрим, какие данные есть в учёте',
  },
  {
    title: 'Первичные данные: чек-лист сразу после звонка',
    sub: 'Короткий список файлов без лишней выгрузки — вы решаете, идти ли дальше',
  },
  {
    title: '100% оплат идут в зачёт чекапа',
    sub: 'Первые 10 000 ₽ и 15 000 ₽ вычитаются из суммы основного договора',
  },
];

export const BREAKDOWN_ROWS: readonly PriceBreakdownRow[] = [
  {
    step: '1. Телемост',
    fee: '10 000 ₽',
    term: '30 мин.',
    result: 'Уточняем запрос + выдаём Первичные данные: чек-лист',
    note: 'оплачивается сейчас',
  },
  {
    step: '2. Карта чекапа',
    fee: '15 000 ₽',
    term: '1–2 раб. дня',
    result: 'Проверка вводных + Карта чекапа с точной суммой и графиком',
    note: 'после сбора чек-листа',
  },
  {
    step: '3. Основной чекап',
    fee: 'от 350 000 ₽',
    term: '30 раб. дней',
    result: 'Проверка по периметру и передача итоговых документов',
    note: '25 000 ₽ уже в зачёте',
  },
];

export const CARD_ARTIFACT_SECTIONS: readonly { code: string; title: string; sub: string }[] = [
  {
    code: '01',
    title: 'Запрос и периметр проверки',
    sub: 'Фиксация цели, границ контуров и вопросов собственника',
  },
  {
    code: '02',
    title: 'Проверенные первичные данные',
    sub: 'Сверка полноты вводных по чек-листу и список файлов 1-го дня',
  },
  {
    code: '03',
    title: 'Твёрдая смета и график 30 раб. дней',
    sub: 'Точная стоимость (минус 25 000 ₽ зачёта) и состав итоговых документов',
  },
];

export function isSellIntent(intent: ApplyIntent): boolean {
  return intent === 'sell';
}

export function getStepCount(intent: ApplyIntent): number {
  return isSellIntent(intent) ? 3 : 2;
}

export function getStepLabels(intent: ApplyIntent): string[] {
  return isSellIntent(intent) ? ['Старт', 'Параметры', 'Контакты'] : ['Старт', 'Контакты'];
}

export function getAmountLabel(intent: ApplyIntent): string {
  switch (intent) {
    case 'sell':
      return 'Цена бизнеса';
    case 'buy':
      return 'Бюджет сделки';
    case 'boost':
      return 'Цель';
    case 'retro':
      return 'Масштаб (оборот)';
  }
}

export function getAmountPlaceholder(intent: ApplyIntent): string {
  switch (intent) {
    case 'sell':
      return 'Например: 120 млн ₽';
    case 'buy':
      return 'Например: до 200 млн ₽';
    case 'boost':
      return 'Например: чистая прибыль х2 за год';
    case 'retro':
      return 'Например: оборот 300 млн ₽ / год';
  }
}

export function getAmountHint(intent: ApplyIntent): string {
  switch (intent) {
    case 'sell':
      return 'Примерный ориентир оценки бизнеса — уточним на телемосте';
    case 'buy':
      return 'Ориентир бюджета или масштаба цели — уточним на телемосте';
    case 'boost':
      return 'Целевой ориентир по выручке или прибыли — уточним на телемосте';
    case 'retro':
      return 'Годовой масштаб бизнеса — поможет подобрать формат сессии';
  }
}

export function getContactsStepTitle(): string {
  return 'Контакты и запись';
}

export function generateTicketMeta(now: Date = new Date()): { id: string; timestamp: string } {
  const num = 810 + ((now.getHours() * 17 + now.getMinutes() * 3 + now.getSeconds()) % 180);
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return {
    id: `PS-${num}`,
    timestamp: `${dd}.${mm}, ${hh}:${min}`,
  };
}

export function getIntentLabel(intent: ApplyIntent): string {
  return INTENTS.find((item) => item.key === intent)?.label ?? INTENTS[0].label;
}

export function createInitialForm(): IntakeFormState {
  return {
    intent: 'sell',
    market: 'Все рынки',
    amount: '',
    share: '100%',
    urgent: 'В этом квартале',
    note: '',
    link: '',
    name: '',
    role: 'Собственник / Партнёр',
    phone: '',
    contact: 'telegram',
    email: '',
    payment: 'card',
    inn: '',
    agree: true,
  };
}

export function formatRuPhone(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('8')) digits = '7' + digits.slice(1);
  if (digits && !digits.startsWith('7')) digits = '7' + digits;
  digits = digits.slice(0, 11);

  if (!digits) return '';
  let out = '+7';
  if (digits.length > 1) out += ' (' + digits.slice(1, 4);
  if (digits.length >= 4) out += ') ' + digits.slice(4, 7);
  if (digits.length >= 7) out += '-' + digits.slice(7, 9);
  if (digits.length >= 9) out += '-' + digits.slice(9, 11);
  return out;
}

export function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function cleanInn(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 12);
}

export function isValidInn(inn: string): boolean {
  const digits = cleanInn(inn);
  return digits.length === 10 || digits.length === 12;
}

export function isValidEmail(email: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
}

export function validateStep2(form: IntakeFormState): string {
  if (form.name.trim().length < 2) return 'Укажите имя, чтобы знали, как к вам обращаться';
  if (phoneDigits(form.phone).length < 11) return 'Проверьте номер телефона (нужны 11 цифр)';
  if (!isValidEmail(form.email)) return 'Нужен рабочий e-mail, чтобы отправить ссылку и чек-лист';
  if (form.payment === 'invoice' && !isValidInn(form.inn)) {
    return 'Укажите корректный ИНН (10 или 12 цифр) для выставления счёта';
  }
  if (!form.agree) return 'Подтвердите согласие с условиями, чтобы отправить запрос';
  return '';
}

export function buildPayload(form: IntakeFormState, ticketId?: string): ApplyRequestPayload {
  const sell = isSellIntent(form.intent);
  const paymentLine =
    form.payment === 'invoice'
      ? `Счёт на юрлицо / ИП (ИНН ${cleanInn(form.inn)})`
      : 'Картой онлайн';
  const ticketPrefix = ticketId ? `[${ticketId}] ` : '';
  const extraParts = [
    `${ticketPrefix}Оплата 10 000 ₽ (телемост): ${paymentLine}`,
    form.note.trim(),
  ].filter(Boolean);

  return {
    intent: form.intent,
    market: form.market,
    amount: form.amount.trim() || 'уточнить цифру',
    share: sell ? form.share : '',
    urgent: sell ? form.urgent : '',
    note: extraParts.join(' | '),
    link: form.link.trim(),
    name: form.name.trim(),
    role: form.role,
    phone: form.phone.trim(),
    contact: form.contact,
    email: form.email.trim(),
    agree: form.agree,
    page: typeof window !== 'undefined' ? window.location.pathname : '/apply/',
    submittedAt: new Date().toISOString(),
  };
}

export function applyQueryPrefill(form: IntakeFormState, search: string): void {
  const qs = new URLSearchParams(search);
  const rawIntent = (qs.get('intent') || qs.get('type') || '').toLowerCase() as ApplyIntent;
  if (APPLY_INTENTS.includes(rawIntent)) {
    form.intent = rawIntent;
  }

  const rawMarket = qs.get('market');
  if (rawMarket) {
    const found = MARKETS.find((m) => m.toLowerCase() === rawMarket.toLowerCase());
    if (found) form.market = found;
  }

  const rawAmount = qs.get('amount') || qs.get('price');
  if (rawAmount) {
    form.amount = rawAmount.trim();
  }
}
