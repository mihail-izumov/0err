import { parseApplyHash, type IntentId } from '../../shared/apply-request'
import type { TrackMarketId } from '../../shared/market-choice'
import { formatSum, MAX_RUBLES } from '../../shared/rubles'

export const MAIL = 'mikhail@gderost.ru'

export const PACK_TITLE = '10 000 ₽'
export const PACK_VAT = 'Без НДС'
export const PACK_SUBTITLE = 'Сбор за обработку запроса · 100% в зачёт чекапа'
export const PACK_SUMMARY =
  '10 000 ₽ (обработка запроса, телемост 30 мин. и Спецификация исходных данных; 10 000 + 15 000 ₽ засчитываются в полный цикл чекапа от 350 000 ₽)'

export const PREMISES = [
  'Аренда (ТРЦ / стрит-ритейл)',
  'В собственности',
  'Онлайн / без помещения',
  'Смешанный формат',
] as const

export const CHECKS = [
  'Подтвердить реальную прибыль',
  'Условия аренды и договоры',
  'Зависимость от собственника',
  'Юридические и налоговые риски',
  'Обосновать цену и вычеты для торга',
] as const

export const GOALS = [
  'Вырасти в 1,5 раза',
  'Удвоить (×2)',
  'Вырасти в 3+ раза',
  'Нужен расчет потенциала',
] as const

export const LIMITS = [
  'Всё держится на собственнике',
  'Не хватает трафика и продаж',
  'Не хватает команды / найма',
  'Низкая маржа / высокие расходы',
  'Нужна реновация / инвестиции',
] as const

export const ROLES = [
  'Собственник / Партнер',
  'Покупатель / Инвестор',
  'Представитель / Брокер',
] as const

export const CHANNELS = ['MAX', 'Telegram', 'Звонок'] as const
export type Channel = (typeof CHANNELS)[number]

export const PAYMENT_METHODS = [
  { id: 'card', label: 'Онлайн' },
  { id: 'invoice', label: 'Счёт для юрлица или ИП' },
] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]['id']

export interface ScopeCard {
  id: string
  badge: string
  title: string
  summary: string
  details: readonly string[]
  output?: string
}

export interface ScenarioCopy {
  takeLead: string
  deliverLead: string
  take: readonly ScopeCard[]
  deliver: readonly ScopeCard[]
  taskPlaceholder: string
  linkPlaceholder: string
}

export const SCENARIO_CONTENT: Record<IntentId, ScenarioCopy> = {
  sell: {
    takeLead: 'Управленческий учёт, операционка, команда и юрконтур актива.',
    deliverLead: 'Архив расчётов и 3 готовых модуля для подготовки к сделке (7–14 раб. дней).',
    take: [
      {
        id: 'sell-take-1',
        badge: 'Модуль 1',
        title: 'Финансы и выручка',
        summary: 'Управленческие отчёты, кассовые разрывы, структура затрат и маржа по продуктам.',
        details: [
          'Выгрузка ДДС, ОПиУ и управленческого баланса за 12–24 месяца без доступа к 1С на старте.',
          'Реестр разовых доходов, личных расходов собственника и нерыночных операций.',
          'Расшифровка дебиторской, кредиторской задолженности и кредитной нагрузки.',
        ],
        output: 'Реестр исходных данных по Спецификации',
      },
      {
        id: 'sell-take-2',
        badge: 'Модуль 2',
        title: 'Продажи, процессы и команда',
        summary: 'Воронка продаж, загрузка ключевых ролей и степень участия собственника.',
        details: [
          'Оргструктура, матрица ответственности и зависимость выручки от конкретных людей.',
          'Показатели удержания клиентов, повторных продаж и стоимости привлечения.',
          'Регламенты ключевых процессов и узкие места в передаче дел покупателю.',
        ],
        output: 'Карта операционной автономности',
      },
      {
        id: 'sell-take-3',
        badge: 'Модуль 3',
        title: 'Юрблок, аренда и активы',
        summary: 'Договоры аренды, права на бренд, лицензии и чистота владения.',
        details: [
          'Условия и сроки договоров аренды, риски досрочного расторжения или индексации.',
          'Права на товарные знаки, домены, ПО, оборудование и ключевые контракты.',
          'Проверка корпоративной структуры и потенциальных претензий контрагентов.',
        ],
        output: 'Реестр юридических и имущественных рисков',
      },
    ],
    deliver: [
      {
        id: 'sell-del-1',
        badge: 'Модуль 1',
        title: 'Правда о цифрах и готовности',
        summary: 'Подтверждённая чистая прибыль, реестр узких мест и индекс автономности.',
        details: [
          'Нормализованная EBITDA и чистая прибыль с документальным подтверждением каждой корректировки.',
          'Индекс автономности бизнеса: какие функции встанут при выходе собственника.',
          'Перечень критичных замечаний, которые покупатель использует для снижения цены.',
        ],
        output: 'Отчёт о подтверждённой экономике (PDF + расчётная модель)',
      },
      {
        id: 'sell-del-2',
        badge: 'Модуль 2',
        title: 'Что мешает сделке (Светофор)',
        summary: 'Сравнительная финмодель на год и решение: держать, усилить или продавать.',
        details: [
          'Классификация рисков по зонам (красная / жёлтая / зелёная) с оценкой влияния на сделку.',
          'План устранения стоп-факторов до выхода на рынок с расчётом срока и затрат.',
          'Сравнение денежного потока при удержании актива и при продаже сейчас.',
        ],
        output: 'Матрица рисков и сценариев сделки',
      },
      {
        id: 'sell-del-3',
        badge: 'Модуль 3',
        title: 'Деньги и аргументы для торга',
        summary: 'Вилка справедливой цены (запрос / защищаемая / минимальная) и защита от дисконта.',
        details: [
          'Обоснование мультипликатора и вилки стоимости на базе подтверждённых цифр.',
          'Аргументация для переговоров по спорным статьям расходов и оборотного капитала.',
          'Расчёт точек отсечения, ниже которых сделка теряет экономический смысл.',
        ],
        output: 'Паспорт оценки и переговорная позиция',
      },
    ],
    taskPlaceholder: 'Например: планируем продажу в 1–2 квартале, важно защитить мультипликатор',
    linkPlaceholder: 'Сайт, Яндекс.Карты или папка на Диске (без 1С на первом шаге)',
  },
  buy: {
    takeLead: 'Управленческие отчёты продавца, воронка продаж и операционная структура.',
    deliverLead: 'Архив расчётов и 3 готовых модуля для решения по сделке (7–14 раб. дней).',
    take: [
      {
        id: 'buy-take-1',
        badge: 'Модуль 1',
        title: 'Отчётность и денежный поток',
        summary: 'Выручка, себестоимость, реальная маржа и скрытые обязательства актива.',
        details: [
          'Сверка управленческих отчётов продавца с банковскими выписками и кассой.',
          'Выявление разовых поступлений, искусственно завышающих прибыль перед продажей.',
          'Анализ оборотного капитала: сколько денег придётся доложить после закрытия сделки.',
        ],
        output: 'Проверенный массив финансовых вводных',
      },
      {
        id: 'buy-take-2',
        badge: 'Модуль 2',
        title: 'Продажи, команда и зависимость',
        summary: 'Устойчивость клиентской базы, ключевые сотрудники и роль продавца.',
        details: [
          'Концентрация выручки на крупных клиентах, каналах трафика или личных связях владельца.',
          'Фактические условия мотивации команды и риск ухода ключевых людей после смены собственника.',
          'Проверка загрузки мощностей и реальной пропускной способности бизнеса.',
        ],
        output: 'Оценка операционной устойчивости актива',
      },
      {
        id: 'buy-take-3',
        badge: 'Модуль 3',
        title: 'Условия сделки и расчёты продавца',
        summary: 'Оферта, финмодель продавца, мультипликатор и структура платежей.',
        details: [
          'Проверка допущений в презентации и финансовой модели, по которой продавец оценивает бизнес.',
          'Анализ оборотных средств и товарных остатков на дату передачи актива.',
          'Выявление статей, по которым можно обоснованно снизить цену или привязать выплату к KPI.',
        ],
        output: 'Реестр параметров для корректировки цены',
      },
    ],
    deliver: [
      {
        id: 'buy-del-1',
        badge: 'Модуль 1',
        title: 'Правда о реальной прибыли и долгах',
        summary: 'Очистка выручки от разовых поступлений и фактический денежный поток.',
        details: [
          'Расчёт очищенной чистой прибыли, которую актив способен генерировать без текущего владельца.',
          'Реестр неучтённых обязательств, отложенных платежей и кассовых разрывов.',
          'Сверка заявленных продавцом показателей с фактическими данными.',
        ],
        output: 'Заключение о реальной доходности актива',
      },
      {
        id: 'buy-del-2',
        badge: 'Модуль 2',
        title: 'Что мешает после покупки',
        summary: 'Зависимость от собственника, риски ключевых ролей и контрактов.',
        details: [
          'Карта критических зависимостей: что произойдёт в первые 90 дней после передачи управления.',
          'Оценка затрат на замену собственника наёмным руководителем и закрытие кадровых дыр.',
          'Условия сохранения ключевых контрактов и клиентской базы после смены бенефициара.',
        ],
        output: 'Карта пост-сделочных рисков и план первых 90 дней',
      },
      {
        id: 'buy-del-3',
        badge: 'Модуль 3',
        title: 'Деньги и обоснование дисконта',
        summary: 'Срок окупаемости на твёрдых цифрах и список вычетов для снижения цены входа.',
        details: [
          'Пересчёт срока окупаемости сделки по консервативному и базовому сценариям.',
          'Постатейный реестр вычетов из цены предложения с опорой на расхождения в цифрах.',
          'Рекомендации по структуре платежей и привязке части суммы к подтверждению показателей.',
        ],
        output: 'Таблица корректировки цены и условий входа',
      },
    ],
    taskPlaceholder: 'Например: смотрим покупку доли или 100% актива, нужно проверить реальную маржу',
    linkPlaceholder: 'Презентация, объявление, сайт или папка на Диске (если есть)',
  },
  boost: {
    takeLead: 'Экономика направлений, воронка продаж, загрузка команды и целевые планы.',
    deliverLead: 'Архив расчётов и 3 готовых модуля для роста чистой прибыли (7–14 раб. дней).',
    take: [
      {
        id: 'boost-take-1',
        badge: 'Модуль 1',
        title: 'Юнит-экономика и расходы',
        summary: 'Маржинальность продуктов, структура постоянных и переменных затрат.',
        details: [
          'Декомпозиция выручки и маржи по продуктам, филиалам и каналам продаж.',
          'Поиск направлений с отрицательной или околонулевой реальной рентабельностью.',
          'Анализ структуры ФОТ, маркетинга и операционных расходов на рубль выручки.',
        ],
        output: 'Матрица рентабельности направлений',
      },
      {
        id: 'boost-take-2',
        badge: 'Модуль 2',
        title: 'Продажи, процессы и управление',
        summary: 'Конверсии воронки, узкие места производства и ручное управление.',
        details: [
          'Аудит узких горлышек: где теряются лиды, снижается средний чек или падает скорость.',
          'Оценка загрузки руководителей и список решений, замкнутых на собственнике.',
          'Проверка связки между планами продаж, системой мотивации и фактическим результатом.',
        ],
        output: 'Карта ограничений масштабирования',
      },
      {
        id: 'boost-take-3',
        badge: 'Модуль 3',
        title: 'Цели, гипотезы и ресурсы роста',
        summary: 'Текущие планы на год, бюджет маркетинга и производственные мощности.',
        details: [
          'Сбор гипотез собственника и руководителей по точкам кратного роста прибыли.',
          'Оценка запаса прочности по людям, трафику и оборотным средствам под масштабирование.',
          'Фиксация целевой планки чистой прибыли и ограничений по срокам.',
        ],
        output: 'Реестр гипотез и ресурсных ограничений',
      },
    ],
    deliver: [
      {
        id: 'boost-del-1',
        badge: 'Модуль 1',
        title: 'Правда о текущей экономике',
        summary: 'Где реально зарабатываются и где теряются деньги по направлениям и каналам.',
        details: [
          'Точный расчёт вклада каждого продукта и канала в итоговую чистую прибыль.',
          'Перечень точек утечки маржи: неэффективные скидки, перерасход ФОТ и убыточные сегменты.',
          'Базовая финансовая модель текущего состояния бизнеса без искажений.',
        ],
        output: 'Диагностическая карта экономики бизнеса',
      },
      {
        id: 'boost-del-2',
        badge: 'Модуль 2',
        title: 'Что мешает масштабированию',
        summary: 'Узкие места в пропускной способности, ручном управлении и мотивации.',
        details: [
          'Ранжированный список ограничений по силе влияния на рост прибыли.',
          'Решения по разгрузке собственника и пересборке зон ответственности ключевых ролей.',
          'Требования к управленческому контуру для кратного роста без потери управляемости.',
        ],
        output: 'Реестр системных ограничений и решений',
      },
      {
        id: 'boost-del-3',
        badge: 'Модуль 3',
        title: 'Деньги и план на 12 месяцев',
        summary: 'Приоритетные рычаги роста прибыли с оцифрованным эффектом и графиком.',
        details: [
          'Расчёт финансового эффекта от каждого рычага: цены, конверсия, средний чек, косты.',
          'Пошаговый план внедрения на 4 квартала с ответственными и контрольными метриками.',
          'Прогнозная финмодель роста чистой прибыли при выполнении плана.',
        ],
        output: 'Дорожная карта роста прибыли на 12 месяцев',
      },
    ],
    taskPlaceholder: 'Например: оборот растет, но чистая прибыль стоит на месте или все замкнуто на мне',
    linkPlaceholder: 'Сайт или ссылка на материалы (без выгрузки 1С на первом шаге)',
  },
  retro: {
    takeLead: 'Факт 2026 года, стратегия и бюджет 2027, материалы стратсессий и контекст команды.',
    deliverLead: 'Формула «3 в 1»: Аналитика + Мастерплан 2027 + Буткемп с командой (7–14 раб. дней).',
    take: [
      {
        id: 'retro-take-1',
        badge: 'Модуль 1',
        title: 'Факт 2026: финансы, продажи и итоги года',
        summary: 'Управленческий факт 2026 без доступов к системам, план-факт и материалы ретроспектив.',
        details: [
          'Управленческие отчёты за 2026 год (ДДС, ОПиУ, план-факт продаж и маржи) без доступа к 1С на старте.',
          'Артефакты внутренних разборов и ретроспектив: что сработало, что буксовало и где были потери.',
          'Сверка управленческой прибыли с реальным остатком денег и изменением обязательств за год.',
        ],
        output: 'Очищенный факт и «честная цифра» 2026 года',
      },
      {
        id: 'retro-take-2',
        badge: 'Модуль 2',
        title: 'Стратегия, бюджет 2027 и материалы стратсессий',
        summary: 'Проект плана на 2027 год, презентации руководителей, реестр инициатив и допущений.',
        details: [
          'Черновик бюджета 2027 года, целевые метрики по отделам и презентации с прошедших стратсессий.',
          'Реестр стратегических гипотез, драйверов роста и допущений, заложенных в план.',
          'Данные о пропускной способности, лимитах ФОТ, маркетинга и оборотного капитала на 2027 год.',
        ],
        output: 'Реестр целей, гипотез и допущений 2027',
      },
      {
        id: 'retro-take-3',
        badge: 'Модуль 3',
        title: 'Команда, роли и живой контекст сессии',
        summary: 'Оргструктура, мотивация, загрузка ключевых ролей, а также предложения и оценки с разбора.',
        details: [
          'Матрица ответственности, KPI руководителей и узкие места в исполнении задач за 2026 год.',
          'Весь живой контекст Буткемпа: предложения, возражения, оценки рисков и аргументы команды на разборе.',
          'Сопоставление инициатив топов с твёрдыми ограничениями из аналитики первых двух модулей.',
        ],
        output: 'Контекст команды для пересборки Мастерплана',
      },
    ],
    deliver: [
      {
        id: 'retro-del-1',
        badge: 'Модуль 1 · Аналитика',
        title: 'Сверка факта 2026 и разбор отклонений',
        summary: 'Очищенная «честная цифра» по 4 контурам: финансы, продажи, команда и процессы.',
        details: [
          'Расчёт реальной чистой прибыли и денежного потока 2026 года без бумажных искажений.',
          'Диагностика причин выполнения или провала показателей: что дало факт роста, а что тормозило.',
          'Фиксация реальной отправной точки, с которой компания входит в 2027 год.',
        ],
        output: 'Аналитический отчёт «Честная цифра 2026»',
      },
      {
        id: 'retro-del-2',
        badge: 'Модуль 2 · Мастерплан',
        title: 'Мастерплан 2027 (интерактивная HTML-модель)',
        summary: 'Проверка плана 2027 по 4 методам (DMAIC, OKR, SWOT, SCORE): прогноз, разрыв и риски.',
        details: [
          'Стресс-тест бюджета и гипотез 2027 через 4 методологии анализа: DMAIC, OKR, SWOT и SCORE.',
          'Интерактивная HTML-модель: декомпозиция цели на год, 3 месяца, месяц и недели с расчётом разрыва.',
          'Карта рисков и ресурсных ограничений (люди, бюджет, мощность) по каждому драйверу роста.',
        ],
        output: 'Интерактивный HTML-Мастерплан 2027 + карта рисков',
      },
      {
        id: 'retro-del-3',
        badge: 'Модуль 3 · Буткемп',
        title: 'Буткемп: согласованный Мастерплан и спринт 90 дней',
        summary: 'Наложение контекста сессии на аналитику, пересчёт Мастерплана и план на 3 месяца по DMAIC.',
        details: [
          'Проведение Буткемпа с командой: защита узлов Мастерплана 2027 по жёсткому инженерному регламенту.',
          'Пересборка Мастерплана после сессии: наложение предложений и оценок команды на аналитику.',
          'План исполнения на ближайшие 3 месяца по методу DMAIC: один ответственный, срок и показатель на задачу.',
        ],
        output: 'Согласованный Мастерплан 2027 + спринт 90 дней (DMAIC)',
      },
    ],
    taskPlaceholder: 'Например: подвести честные итоги 2026, собрать Мастерплан 2027 и согласовать его с командой на Буткемпе',
    linkPlaceholder: 'Сайт или ссылка на материалы (без выгрузки 1С и счетов на старте)',
  },
}

export function scenarioContent(intent: IntentId | ''): ScenarioCopy {
  if (intent && intent in SCENARIO_CONTENT) {
    return SCENARIO_CONTENT[intent]
  }
  return SCENARIO_CONTENT.retro
}

export const DOCS = SCENARIO_CONTENT.sell.deliver
export const OFFER = SCENARIO_CONTENT.sell.deliverLead

export interface BreakdownRow {
  step: string
  sum: string
  term: string
  text: string
  tag?: string
}

export const BREAKDOWN: readonly BreakdownRow[] = [
  {
    step: '1. Обработка запроса',
    sum: '10 000 ₽',
    term: '30 мин.',
    text: 'Телемост с ведущим экспертом: фиксируем задачу, периметр проверки и выпускаем Спецификацию исходных данных.',
    tag: 'оплата после заявки',
  },
  {
    step: '2. Карта чекапа',
    sum: '15 000 ₽',
    term: '3 раб. дня',
    text: 'Проверка полноты и читаемости присланных файлов (без глубокого аудита цифр) и выпуск Карты чекапа.',
    tag: 'данные получены',
  },
  {
    step: '3. Полный цикл чекапа',
    sum: 'от 350 000 ₽',
    term: '7–14 раб. дней',
    text: 'Расчёт показателей по зафиксированным контурам, сборка Мастерплана и проведение Буткемпа. 25 000 ₽ идут в зачёт.',
    tag: '25 000 ₽ идут в зачёт',
  },
]

export const BENEFIT =
  'Буткемп с ведущим экспертом Честной цифры (модерация 120 мин. сессии и пересборка Мастерплана).'

export interface CardArtifactSection {
  code: string
  sum: string
  pill: string
  term: string
  title: string
  text: string
  status: 'active' | 'next' | 'upcoming'
}

export const CARD_ARTIFACT_SECTIONS: readonly CardArtifactSection[] = [
  {
    code: '01',
    sum: '10 000 ₽',
    pill: 'Обработка запроса → Спецификация данных',
    term: '30 мин. телемост',
    title: 'Запрос и периметр проверки',
    text: 'Границы контуров проверки, контрольные вопросы собственника и реестр исходных данных',
    status: 'active',
  },
  {
    code: '02',
    sum: '15 000 ₽',
    pill: 'Карта чекапа и проверка данных',
    term: '3 раб. дня',
    title: 'Проверка полноты и Карта чекапа',
    text: 'Аудит принятых файлов, точная стоимость (минус 25 000 ₽ зачёта) и график работ',
    status: 'next',
  },
  {
    code: '03',
    sum: 'от 350 000 ₽',
    pill: 'Полный цикл чекапа',
    term: '7–14 раб. дней',
    title: 'Отчёты, Мастерплан 2027 и Буткемп',
    text: 'Расчёт показателей, интерактивный HTML-Мастерплан и командный Буткемп по DMAIC',
    status: 'upcoming',
  },
] as const

export const REASSURANCE_ITEMS = [
  'Без доступа к 1С и расчётным счетам на старте',
  'После телемоста — Спецификация исходных данных (вы решаете, идти ли дальше)',
  'Все 25 000 ₽ (10 000 + 15 000 ₽) полностью засчитываются в полный цикл чекапа',
] as const

export function generateTicketMeta(now: Date = new Date()): { id: string; timestamp: string } {
  const num = 810 + ((now.getHours() * 17 + now.getMinutes() * 3 + now.getSeconds()) % 180)
  const dd = String(now.getDate()).padStart(2, '0')
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const hh = String(now.getHours()).padStart(2, '0')
  const min = String(now.getMinutes()).padStart(2, '0')
  return {
    id: `PS-${num}`,
    timestamp: `${dd}.${mm}, ${hh}:${min}`,
  }
}

/** Нужен ли отдельный шаг «Параметры актива» (оставляем только для продажи бизнеса). */
export function hasParamsStep(intent: IntentId | ''): boolean {
  return intent === 'sell'
}

/** Нужен ли выбор роли на шаге контактов (скрываем для ретро-чекапа). */
export function hasRoleField(intent: IntentId | ''): boolean {
  return intent !== 'retro'
}

/** Число с точкой или запятой — миллионы (`70.1` → 70,1 млн ₽). Целое — рубли. */
export function parseQueryAmount(raw: string | null | undefined): number | null {
  if (!raw) return null
  const text = raw.trim().replace(/[\s\u00a0]/g, '').replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(text)) return null
  const value = Number(text)
  if (!Number.isFinite(value) || value <= 0) return null
  const rubles = text.includes('.') ? Math.round(value * 1_000_000) : Math.round(value)
  if (rubles <= 0 || rubles > MAX_RUBLES) return null
  return rubles
}

export function readRequest(
  hash: string,
  mode?: string | null,
  amount?: string | null,
  search = '',
): { intent: IntentId | ''; rubles: number | null; niche: TrackMarketId | '' } {
  const parsed = parseApplyHash(hash, search)
  const validModes: readonly IntentId[] = ['sell', 'buy', 'boost', 'retro']
  const intent =
    mode && (validModes as readonly string[]).includes(mode) ? (mode as IntentId) : parsed.intent
  const fromAmount = parseQueryAmount(amount)
  const rubles = amount ? (fromAmount ?? parsed.rubles) : parsed.rubles
  return { intent, rubles, niche: parsed.niche }
}

export const DEALS = [
  { id: 'sell', name: 'Продать бизнес' },
  { id: 'buy', name: 'Купить бизнес' },
  { id: 'boost', name: 'Усилить бизнес' },
  { id: 'retro', name: 'Ретро-чекап 2026/2027' },
] as const

export function dealName(intent: IntentId | ''): string {
  return DEALS.find((item) => item.id === intent)?.name ?? ''
}

export function priceFace(rubles: number | null): string {
  return rubles ? formatSum(rubles) : 'уточнить цифру'
}

export function priceLabel(intent: IntentId | '' = ''): string {
  if (intent === 'retro') return 'Масштаб (оборот)'
  return 'Цель'
}

export function stepTitle(intent: IntentId | ''): string {
  if (intent === 'buy') return 'Параметры актива для проверки перед покупкой'
  if (intent === 'boost') return 'Точки роста и текущие показатели бизнеса'
  if (intent === 'retro') return 'Контур Ретро-чекапа 2026/2027'
  return 'Параметры актива для подготовки к продаже'
}

export interface SummaryInput {
  intent: IntentId | ''
  rubles: number | null
  format: string
  premises: string
  checks: readonly string[]
  link: string
  goal: string
  limits: readonly string[]
  growthLink: string
  taskNote?: string
  paymentMethod?: PaymentMethod
}

export function paymentMethodLabel(method?: PaymentMethod): string {
  return method === 'invoice' ? 'Счёт для юрлица или ИП' : 'Онлайн'
}

export function summaryItems(input: SummaryInput): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = []
  const name = dealName(input.intent)
  if (name) rows.push({ label: 'Запрос', value: name })
  if (input.intent !== 'retro' && (name || input.rubles)) {
    rows.push({ label: priceLabel(input.intent), value: priceFace(input.rubles) })
  } else if (input.intent === 'retro' && input.rubles) {
    rows.push({ label: priceLabel(input.intent), value: priceFace(input.rubles) })
  }
  if (input.format) rows.push({ label: 'Рынок', value: input.format })
  if (input.intent === 'sell') {
    if (input.premises) rows.push({ label: 'Помещение', value: input.premises })
    if (input.checks.length) rows.push({ label: 'Приоритеты', value: input.checks.join(', ') })
    if (input.link.trim()) rows.push({ label: 'Ссылка', value: input.link.trim() })
  }
  rows.push({ label: 'Пакет', value: PACK_SUMMARY })
  return rows
}

export function phoneDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('8')) digits = `7${digits.slice(1)}`
  if (digits.startsWith('7')) digits = digits.slice(1)
  return digits.slice(0, 10)
}

export function formatPhone(raw: string): string {
  const digits = phoneDigits(raw)
  if (!digits) return ''
  const area = digits.slice(0, 3)
  const mid = digits.slice(3, 6)
  const pair = digits.slice(6, 8)
  const last = digits.slice(8, 10)
  let out = '+7'
  if (area) out += ` (${area}`
  if (area.length === 3) out += ')'
  if (mid) out += ` ${mid}`
  if (pair) out += `-${pair}`
  if (last) out += `-${last}`
  return out
}

/** Только цифры, не больше 12 — длина ИНН юрлица или физлица / ИП. */
export function innDigits(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 12)
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim())
}

function innCheckDigit(digits: number[], coeffs: number[]): number {
  let sum = 0
  for (let i = 0; i < coeffs.length; i++) sum += coeffs[i]! * digits[i]!
  let n = sum % 11
  if (n > 9) n %= 10
  return n
}

/** ИНН юрлица (10) или физлица / ИП (12) с контрольными цифрами. */
export function isInnValid(raw: string): boolean {
  const digits = innDigits(raw).split('').map((ch) => Number(ch))
  if (digits.length === 10) {
    const n = innCheckDigit(digits, [2, 4, 10, 3, 5, 9, 4, 6, 8])
    return n === digits[9]
  }
  if (digits.length === 12) {
    const n10 = innCheckDigit(digits, [7, 2, 4, 10, 3, 5, 9, 4, 6, 8])
    if (n10 !== digits[10]) return false
    const n11 = innCheckDigit(digits, [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8])
    return n11 === digits[11]
  }
  return false
}

export function contactError(input: {
  name: string
  role: string
  phone: string
  email: string
  consent: boolean
  paymentMethod?: PaymentMethod
  inn?: string
  requireRole?: boolean
}): string {
  if (!input.name.trim()) return 'Напишите, как к вам обращаться.'
  if (input.requireRole !== false && !input.role) return 'Выберите роль в сделке.'
  if (phoneDigits(input.phone).length !== 10) return 'Укажите телефон полностью: 10 цифр после +7.'
  const email = input.email.trim()
  if (!email) return 'Укажите e-mail.'
  if (!isEmail(email)) return 'Введите корректный e-mail.'
  if (input.paymentMethod === 'invoice') {
    const inn = innDigits(input.inn ?? '')
    if (!inn) return 'Укажите ИНН для выставления счёта юрлицу или ИП.'
    if (!isInnValid(inn)) return 'Проверьте ИНН: должно быть 10 или 12 цифр с верной контрольной суммой.'
  }
  if (!input.consent) return 'Нужно согласие с условиями и обработкой данных.'
  return ''
}

export function letterHref(
  rows: { label: string; value: string }[],
  extra: { label: string; value: string }[],
  subject = 'Запрос на чекап бизнеса',
): string {
  const body = [...rows, ...extra].map((row) => `${row.label}: ${row.value}`).join('\n')
  return `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
