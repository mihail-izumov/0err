import { parseApplyHash, type IntentId } from '../../shared/apply-request'
import type { TrackMarketId } from '../../shared/market-choice'
import { formatSum, MAX_RUBLES } from '../../shared/rubles'

export const MAIL = 'mikhail@gderost.ru'

export const PACK_TITLE = '10 000 ₽'
export const PACK_VAT = 'Без НДС'
export const PACK_SUBTITLE = 'Сбор за обработку запроса'
export const PACK_SUBTITLE_NOTE = '100% в зачёт чекапа'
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

export type MethodId = 'DMAIC' | 'OKR' | 'SWOT' | 'SCORE'

export interface MethodProtocol {
  id: MethodId
  title: string
  subtitle: string
  steps: readonly string[]
  outcome: string
}

export const METHOD_PROTOCOLS: Record<MethodId, MethodProtocol> = {
  DMAIC: {
    id: 'DMAIC',
    title: 'DMAIC — Поиск потерь и узких мест в бизнес-процессах',
    subtitle: 'Инженерный цикл устранения потерь и контроля исполнения',
    steps: [
      'Определяем критические процессы (Define), от которых напрямую зависит выручка и маржа.',
      'Измеряем фактическую пропускную способность (Measure): конверсии, время цикла, загрузку мощностей и стоимость операций.',
      'Находим причины потерь (Analyze): где компания теряет деньги, клиентов или время при росте нагрузки.',
      'Проектируем улучшения (Improve) и точки контроля (Control), закрепляя один показатель и одного ответственного на задачу.',
    ],
    outcome:
      'План роста опирается на реальную пропускную способность процессов, а не сгорает в узких горлышках и перерасходе бюджета.',
  },
  OKR: {
    id: 'OKR',
    title: 'OKR — Привязка плана к измеримым целям команды',
    subtitle: 'Синхронизация показателей года с квартальными и месячными задачами',
    steps: [
      'Переводим годовой Мастерплан в фокусированные квартальные цели (Objectives) по каждому направлению.',
      'Задаём для каждой цели 2–4 жёстких измеримых индикатора (Key Results): цифры продаж, маржи, юнит-экономики и сроков.',
      'Синхронизируем ключевые результаты с графиком ресурсов и зонами ответственности руководителей.',
    ],
    outcome:
      'Прозрачный поэтапный план исполнения: каждый руководитель видит свои контрольные точки и прямую связь действий с итоговой цифрой года.',
  },
  SWOT: {
    id: 'SWOT',
    title: 'SWOT — Стресс-тест преимуществ и карта рисков',
    subtitle: 'Оцифровка уязвимостей и защитных сценариев до старта периода',
    steps: [
      'Отделяем реальные конкурентные преимущества (Strengths) от деклараций, не подтверждённых цифрами.',
      'Фиксируем внутренние уязвимости (Weaknesses): нехватку компетенций, узкие места или зависимость от одного канала.',
      'Оцениваем рыночные возможности (Opportunities) и внешние угрозы (Threats) в деньгах: как изменение спроса, ставок или цен повлияет на модель.',
      'Формируем матрицу решений: как усилить сильные стороны и закрыть критические риски заранее.',
    ],
    outcome:
      'Вы получаете просчитанные ответы на жёсткие сценарии рынка и защищаете плановую прибыль от непредвиденных провалов.',
  },
  SCORE: {
    id: 'SCORE',
    title: 'SCORE — Оценка потенциала и достаточности ресурсов',
    subtitle: 'Проверка реалистичности целей по деньгам, людям и мощностям',
    steps: [
      'Фиксируем исходную точку бизнеса (Situation) на основе очищенного факта и реальной базы клиентов.',
      'Выявляем барьеры и ограничения (Causes): что мешает расти без кассовых разрывов и где скрыты главные тормоза.',
      'Оцифровываем целевой результат (Outcomes): к каким показателям выручки и чистой прибыли компания придёт за период.',
      'Проверяем достаточность ресурсов (Resources) и внешние эффекты (Effects): хватит ли бюджета, команды и времени, чтобы дойти до цели.',
    ],
    outcome:
      'Чёткая логика «было → станет» на языке цифр: каждый рубль планового роста обоснован конкретными рычагами и ресурсами.',
  },
}

export interface RetroStep {
  title: string
  text: string
}

export const RETRO_FRAMEWORK: readonly RetroStep[] = [
  {
    title: 'Что решили',
    text: 'Решения из архива прошлого разбора полётов и что с ними реально стало в деньгах',
  },
  {
    title: 'Что прошло хорошо',
    text: 'Подтверждённый факт роста — был ли рост, где именно и за счёт каких рычагов',
  },
  {
    title: 'Что мешало',
    text: 'Что тормозило рост с прошлого разбора и где возникли потери маржи или времени',
  },
  {
    title: 'Что меняем',
    text: 'Конкретные предложения аналитика к разбору полётов и пересборке плана на 2027 год',
  },
] as const

export interface ScopeCard {
  id: string
  badge: string
  deliverPill: string
  title: string
  summary: string
  details: readonly string[]
  output?: string
  results: readonly string[]
  guaranteeBadge?: string
  methods?: readonly MethodId[]
  hasRetroFramework?: boolean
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
    deliverLead: 'Архив расчётов и 3 готовых модуля для подготовки к сделке.',
    take: [
      {
        id: 'sell-take-1',
        badge: 'Модуль 1',
        deliverPill: 'Финансы',
        title: 'Финансы и выручка',
        summary: 'Управленческие отчёты, кассовые разрывы, структура затрат и маржа по продуктам.',
        details: [
          'Выгрузка ДДС, ОПиУ и управленческого баланса за 12–24 месяца без доступа к 1С на старте.',
          'Реестр разовых доходов, личных расходов собственника и нерыночных операций.',
          'Расшифровка дебиторской, кредиторской задолженности и кредитной нагрузки.',
        ],
        output: 'Реестр исходных данных по Спецификации',
        results: ['Реестр исходных данных по Спецификации'],
      },
      {
        id: 'sell-take-2',
        badge: 'Модуль 2',
        deliverPill: 'Операционка',
        title: 'Продажи, процессы и команда',
        summary: 'Воронка продаж, загрузка ключевых ролей и степень участия собственника.',
        details: [
          'Оргструктура, матрица ответственности и зависимость выручки от конкретных людей.',
          'Показатели удержания клиентов, повторных продаж и стоимости привлечения.',
          'Регламенты ключевых процессов и узкие места в передаче дел покупателю.',
        ],
        output: 'Карта операционной автономности',
        results: ['Карта операционной автономности'],
      },
      {
        id: 'sell-take-3',
        badge: 'Модуль 3',
        deliverPill: 'Юрконтур',
        title: 'Юрблок, аренда и активы',
        summary: 'Договоры аренды, права на бренд, лицензии и чистота владения.',
        details: [
          'Условия и сроки договоров аренды, риски досрочного расторжения или индексации.',
          'Права на товарные знаки, домены, ПО, оборудование и ключевые контракты.',
          'Проверка корпоративной структуры и потенциальных претензий контрагентов.',
        ],
        output: 'Реестр юридических и имущественных рисков',
        results: ['Реестр юридических и имущественных рисков'],
      },
    ],
    deliver: [
      {
        id: 'sell-del-1',
        badge: 'Модуль 1',
        deliverPill: 'Аналитика',
        title: 'Правда о цифрах и готовности',
        summary: 'Подтверждённая чистая прибыль, реестр узких мест и индекс автономности.',
        details: [
          'Нормализованная EBITDA и чистая прибыль с документальным подтверждением каждой корректировки.',
          'Индекс автономности бизнеса: какие функции встанут при выходе собственника.',
          'Перечень критичных замечаний, которые покупатель использует для снижения цены.',
        ],
        output: 'Отчёт о подтверждённой экономике',
        results: [
          'Отчёт о подтверждённой экономике (PDF + расчётная модель)',
          'Индекс операционной автономности бизнеса',
        ],
      },
      {
        id: 'sell-del-2',
        badge: 'Модуль 2',
        deliverPill: 'Светофор рисков',
        title: 'Что мешает сделке (Светофор)',
        summary: 'Сравнительная финмодель на год и решение: держать, усилить или продавать.',
        details: [
          'Классификация рисков по зонам (красная / жёлтая / зелёная) с оценкой влияния на сделку.',
          'План устранения стоп-факторов до выхода на рынок с расчётом срока и затрат.',
          'Сравнение денежного потока при удержании актива и при продаже сейчас.',
        ],
        output: 'Матрица рисков и сценариев сделки',
        results: [
          'Матрица рисков и сценариев сделки',
          'План закрытия стоп-факторов до выхода на рынок',
        ],
      },
      {
        id: 'sell-del-3',
        badge: 'Модуль 3',
        deliverPill: 'Оценка и торг',
        title: 'Деньги и аргументы для торга',
        summary: 'Вилка справедливой цены (запрос / защищаемая / минимальная) и защита от дисконта.',
        details: [
          'Обоснование мультипликатора и вилки стоимости на базе подтверждённых цифр.',
          'Аргументация для переговоров по спорным статьям расходов и оборотного капитала.',
          'Расчёт точек отсечения, ниже которых сделка теряет экономический смысл.',
        ],
        output: 'Паспорт оценки и переговорная позиция',
        results: [
          'Паспорт оценки с вилкой справедливой стоимости',
          'Переговорная позиция для защиты от дисконта',
        ],
      },
    ],
    taskPlaceholder: 'Например: планируем продажу в 1–2 квартале, важно защитить мультипликатор',
    linkPlaceholder: 'Сайт, Яндекс.Карты или папка на Диске (без 1С на первом шаге)',
  },
  buy: {
    takeLead: 'Управленческие отчёты продавца, воронка продаж и операционная структура.',
    deliverLead: 'Архив расчётов и 3 готовых модуля для решения по сделке.',
    take: [
      {
        id: 'buy-take-1',
        badge: 'Модуль 1',
        deliverPill: 'Отчётность',
        title: 'Отчётность и денежный поток',
        summary: 'Выручка, себестоимость, реальная маржа и скрытые обязательства актива.',
        details: [
          'Сверка управленческих отчётов продавца с банковскими выписками и кассой.',
          'Выявление разовых поступлений, искусственно завышающих прибыль перед продажей.',
          'Анализ оборотного капитала: сколько денег придётся доложить после закрытия сделки.',
        ],
        output: 'Проверенный массив финансовых вводных',
        results: ['Проверенный массив финансовых вводных'],
      },
      {
        id: 'buy-take-2',
        badge: 'Модуль 2',
        deliverPill: 'Команда',
        title: 'Продажи, команда и зависимость',
        summary: 'Устойчивость клиентской базы, ключевые сотрудники и роль продавца.',
        details: [
          'Концентрация выручки на крупных клиентах, каналах трафика или личных связях владельца.',
          'Фактические условия мотивации команды и риск ухода ключевых людей после смены собственника.',
          'Проверка загрузки мощностей и реальной пропускной способности бизнеса.',
        ],
        output: 'Оценка операционной устойчивости актива',
        results: ['Оценка операционной устойчивости актива'],
      },
      {
        id: 'buy-take-3',
        badge: 'Модуль 3',
        deliverPill: 'Условия сделки',
        title: 'Условия сделки и расчёты продавца',
        summary: 'Оферта, финмодель продавца, мультипликатор и структура платежей.',
        details: [
          'Проверка допущений в презентации и финансовой модели, по которой продавец оценивает бизнес.',
          'Анализ оборотных средств и товарных остатков на дату передачи актива.',
          'Выявление статей, по которым можно обоснованно снизить цену или привязать выплату к KPI.',
        ],
        output: 'Реестр параметров для корректировки цены',
        results: ['Реестр параметров для корректировки цены'],
      },
    ],
    deliver: [
      {
        id: 'buy-del-1',
        badge: 'Модуль 1',
        deliverPill: 'Аналитика',
        title: 'Правда о реальной прибыли и долгах',
        summary: 'Очистка выручки от разовых поступлений и фактический денежный поток.',
        details: [
          'Расчёт очищенной чистой прибыли, которую актив способен генерировать без текущего владельца.',
          'Реестр неучтённых обязательств, отложенных платежей и кассовых разрывов.',
          'Сверка заявленных продавцом показателей с фактическими данными.',
        ],
        output: 'Заключение о реальной доходности актива',
        results: [
          'Заключение о реальной доходности актива',
          'Реестр скрытых обязательств и кассовых разрывов',
        ],
      },
      {
        id: 'buy-del-2',
        badge: 'Модуль 2',
        deliverPill: 'Карта рисков',
        title: 'Что мешает после покупки',
        summary: 'Зависимость от собственника, риски ключевых ролей и контрактов.',
        details: [
          'Карта критических зависимостей: что произойдёт в первые 90 дней после передачи управления.',
          'Оценка затрат на замену собственника наёмным руководителем и закрытие кадровых дыр.',
          'Условия сохранения ключевых контрактов и клиентской базы после смены бенефициара.',
        ],
        output: 'Карта пост-сделочных рисков и план первых 90 дней',
        results: [
          'Карта пост-сделочных рисков',
          'План первых 90 дней после передачи управления',
        ],
      },
      {
        id: 'buy-del-3',
        badge: 'Модуль 3',
        deliverPill: 'Дисконт и вход',
        title: 'Деньги и обоснование дисконта',
        summary: 'Срок окупаемости на твёрдых цифрах и список вычетов для снижения цены входа.',
        details: [
          'Пересчёт срока окупаемости сделки по консервативному и базовому сценариям.',
          'Постатейный реестр вычетов из цены предложения с опорой на расхождения в цифрах.',
          'Рекомендации по структуре платежей и привязке части суммы к подтверждению показателей.',
        ],
        output: 'Таблица корректировки цены и условий входа',
        results: [
          'Таблица постатейных вычетов для снижения цены входа',
          'Модель срока окупаемости по сценариям',
        ],
      },
    ],
    taskPlaceholder: 'Например: смотрим покупку доли или 100% актива, нужно проверить реальную маржу',
    linkPlaceholder: 'Презентация, объявление, сайт или папка на Диске (если есть)',
  },
  boost: {
    takeLead: 'Экономика направлений, воронка продаж, загрузка команды и целевые планы.',
    deliverLead: 'Архив расчётов и 3 готовых модуля для роста чистой прибыли.',
    take: [
      {
        id: 'boost-take-1',
        badge: 'Модуль 1',
        deliverPill: 'Юнит-экономика',
        title: 'Юнит-экономика и расходы',
        summary: 'Маржинальность продуктов, структура постоянных и переменных затрат.',
        details: [
          'Декомпозиция выручки и маржи по продуктам, филиалам и каналам продаж.',
          'Поиск направлений с отрицательной или околонулевой реальной рентабельностью.',
          'Анализ структуры ФОТ, маркетинга и операционных расходов на рубль выручки.',
        ],
        output: 'Матрица рентабельности направлений',
        results: ['Матрица рентабельности направлений'],
      },
      {
        id: 'boost-take-2',
        badge: 'Модуль 2',
        deliverPill: 'Процессы',
        title: 'Продажи, процессы и управление',
        summary: 'Конверсии воронки, узкие места производства и ручное управление.',
        details: [
          'Аудит узких горлышек: где теряются лиды, снижается средний чек или падает скорость.',
          'Оценка загрузки руководителей и список решений, замкнутых на собственнике.',
          'Проверка связки между планами продаж, системой мотивации и фактическим результатом.',
        ],
        output: 'Карта ограничений масштабирования',
        results: ['Карта ограничений масштабирования'],
      },
      {
        id: 'boost-take-3',
        badge: 'Модуль 3',
        deliverPill: 'Гипотезы роста',
        title: 'Цели, гипотезы и ресурсы роста',
        summary: 'Текущие планы на год, бюджет маркетинга и производственные мощности.',
        details: [
          'Сбор гипотез собственника и руководителей по точкам кратного роста прибыли.',
          'Оценка запаса прочности по людям, трафику и оборотным средствам под масштабирование.',
          'Фиксация целевой планки чистой прибыли и ограничений по срокам.',
        ],
        output: 'Реестр гипотез и ресурсных ограничений',
        results: ['Реестр гипотез и ресурсных ограничений'],
      },
    ],
    deliver: [
      {
        id: 'boost-del-1',
        badge: 'Модуль 1',
        deliverPill: 'Аналитика',
        title: 'Правда о текущей экономике',
        summary: 'Где реально зарабатываются и где теряются деньги по направлениям и каналам.',
        details: [
          'Точный расчёт вклада каждого продукта и канала в итоговую чистую прибыль.',
          'Перечень точек утечки маржи: неэффективные скидки, перерасход ФОТ и убыточные сегменты.',
          'Базовая финансовая модель текущего состояния бизнеса без искажений.',
        ],
        output: 'Диагностическая карта экономики бизнеса',
        results: [
          'Диагностическая карта экономики бизнеса',
          'Реестр точек утечки маржи по каналам и продуктам',
        ],
      },
      {
        id: 'boost-del-2',
        badge: 'Модуль 2',
        deliverPill: 'Узкие места',
        title: 'Что мешает масштабированию',
        summary: 'Узкие места в пропускной способности, ручном управлении и мотивации.',
        details: [
          'Ранжированный список ограничений по силе влияния на рост прибыли.',
          'Решения по разгрузке собственника и пересборке зон ответственности ключевых ролей.',
          'Требования к управленческому контуру для кратного роста без потери управляемости.',
        ],
        output: 'Реестр системных ограничений и решений',
        results: [
          'Реестр системных ограничений и решений',
          'Матрица разгрузки собственника и ролей',
        ],
      },
      {
        id: 'boost-del-3',
        badge: 'Модуль 3',
        deliverPill: 'План роста',
        title: 'Деньги и план на 12 месяцев',
        summary: 'Приоритетные рычаги роста прибыли с оцифрованным эффектом и графиком.',
        details: [
          'Расчёт финансового эффекта от каждого рычага: цены, конверсия, средний чек, косты.',
          'Пошаговый план внедрения на 4 квартала с ответственными и контрольными метриками.',
          'Прогнозная финмодель роста чистой прибыли при выполнении плана.',
        ],
        output: 'Дорожная карта роста прибыли на 12 месяцев',
        results: [
          'Дорожная карта роста прибыли на 12 месяцев',
          'Прогнозная финмодель по рычагам роста',
        ],
      },
    ],
    taskPlaceholder: 'Например: оборот растет, но чистая прибыль стоит на месте или все замкнуто на мне',
    linkPlaceholder: 'Сайт или ссылка на материалы (без выгрузки 1С на первом шаге)',
  },
  masterplan: {
    takeLead: 'Факт 2026 года, стратегия и бюджет 2027, материалы разборов и структура ролей.',
    deliverLead: 'Система «3 в 1»: Аналитика + Живой Мастерплан 2027 + Буткемп 120 минут.',
    take: [
      {
        id: 'masterplan-take-1',
        badge: 'Модуль 1',
        deliverPill: 'Факт 2026',
        title: 'Факт 2026: финансы, продажи и итоги года',
        summary: 'Управленческий факт 2026 без доступов к системам, план-факт и материалы ретроспектив.',
        details: [
          'Управленческие отчёты за 2026 год (ДДС, ОПиУ, план-факт продаж и маржи) без доступа к 1С на старте.',
          'Артефакты внутренних разборов полётов и ретроспектив: принятые решения, успехи и потери года.',
          'Сверка управленческой прибыли с реальным остатком денег и изменением обязательств за год.',
        ],
        output: 'Очищенный факт и Честная цифра 2026 года',
        results: ['Очищенный факт и Честная цифра 2026 года'],
      },
      {
        id: 'masterplan-take-2',
        badge: 'Модуль 2',
        deliverPill: 'План 2027',
        title: 'Стратегия, бюджет 2027 и материалы разборов',
        summary: 'Проект плана на 2027 год, презентации руководителей, реестр драйверов и допущений.',
        details: [
          'Черновик бюджета 2027 года, целевые метрики по отделам и материалы прошедших разборов.',
          'Реестр гипотез, драйверов роста и допущений, заложенных руководителями в план.',
          'Данные о пропускной способности, лимитах ФОТ, маркетинга и оборотного капитала на 2027 год.',
        ],
        output: 'Реестр целей, драйверов и допущений 2027',
        results: ['Реестр целей, драйверов и допущений 2027'],
      },
      {
        id: 'masterplan-take-3',
        badge: 'Модуль 3',
        deliverPill: 'Команда',
        title: 'Команда, роли и контекст для Буткемпа',
        summary: 'Оргструктура, мотивация ключевых ролей и вопросы для поминутного сценария на 120 минут.',
        details: [
          'Матрица ответственности, KPI руководителей и узкие места в исполнении задач за 2026 год.',
          'Живой контекст Буткемпа: предложения, возражения, оценки рисков и аргументы команды на встрече.',
          'Сопоставление инициатив руководителей с твёрдыми ограничениями из аналитики первых двух модулей.',
        ],
        output: 'Контекст команды и повестка Буткемпа на 120 минут',
        results: ['Контекст команды и повестка Буткемпа на 120 минут'],
      },
    ],
    deliver: [
      {
        id: 'masterplan-del-1',
        badge: 'Модуль 1',
        deliverPill: 'Аналитика',
        title: 'Сверка факта 2026 и разбор отклонений',
        summary: 'Очищенная Честная цифра 2026 и ретроспектива по 4 шагам: решения, рост, тормоза и изменения.',
        details: [
          'Расчёт реальной чистой прибыли и денежного потока 2026 года без бумажных искажений.',
          'Разбор 2026 года по 4 управленческим вопросам: что решили, что прошло хорошо, что мешало и что меняем.',
          'Подготовка сжатой доказательной базы для 120-минутного Буткемпа, чтобы команда не спорила о цифрах.',
        ],
        output: 'Аналитический отчёт Честная цифра 2026',
        results: [
          'Очищенный факт и Честная цифра 2026 года',
          'Ретроспектива 2026: Что решили / Что прошло хорошо / Что мешало / Что меняем',
        ],
        hasRetroFramework: true,
      },
      {
        id: 'masterplan-del-2',
        badge: 'Модуль 2',
        deliverPill: 'Мастерплан',
        title: 'Живой Мастерплан 2027 и контур драйверов',
        summary: 'Песочница планирования 2027 (база + драйверы роста) с проверкой по DMAIC, OKR, SWOT и SCORE.',
        details: [
          'Сборка Живого Мастерплана 2027: разделение плана на базовый прогноз, драйверы роста и допущения с проверкой «за цифрой».',
          'Контур драйверов роста: мера успеха, сила подтверждения и доля в плане (70–95% базы + 5–30% драйверов), чтобы сразу видеть, за счёт чего выполнится цель и где остались дыры.',
          'Калибровка модели на статистике 2026 года (точность исполнения план/факт > 95%) и аудит по 4 протоколам: DMAIC, OKR, SWOT и SCORE.',
        ],
        output: 'Живой Мастерплан 2027',
        results: [
          'Живой Мастерплан 2027',
          'Контур драйверов роста и закрытие разрыва до цели',
          'Карта рисков и сценариев',
        ],
        guaranteeBadge: 'Погрешность ≤ 5%',
        methods: ['DMAIC', 'OKR', 'SWOT', 'SCORE'],
      },
      {
        id: 'masterplan-del-3',
        badge: 'Модуль 3',
        deliverPill: 'Буткемп',
        title: 'Буткемп 120 минут и гибкий план на год',
        summary: 'Строго 120 минут по готовой повестке, пересчёт Мастерплана после встречи и спринт на 90 дней.',
        details: [
          'Инженерная подготовка к Буткемпу: ужимаем всю аналитику в поминутный план (кто, какой вопрос и какую цифру защищает) — команда приходит с готовым планом и идёт строго по нему.',
          'Проведение Буткемпа за 120 минут: синхронизация по ключевым развилкам, проверка допущений и защита драйверов в Живом Мастерплане 2027.',
          'Пост-обработка и гибкость на весь год: перерабатываем итоги обсуждения, пересчитываем Мастерплан 2027 и спринт на 90 дней (DMAIC) — при любых изменениях на рынке план можно пересобрать за одну 120-минутную встречу.',
        ],
        output: 'Мастерплан 2027 согласован командой, спринт 90 дней (DMAIC)',
        results: [
          'Мастерплан 2027 согласован командой, спринт 90 дней (DMAIC)',
          'Готовый сценарий и повестка Буткемпа на 120 минут',
          'Гибкая модель для быстрой пересборки плана в течение года',
        ],
      },
    ],
    taskPlaceholder:
      'Например: подвести честные итоги 2026, собрать Живой Мастерплан 2027 и согласовать его с командой за 120 минут на Буткемпе',
    linkPlaceholder: 'Сайт или ссылка на материалы (без выгрузки 1С и счетов на старте)',
  },
}

export function scenarioContent(intent: IntentId | ''): ScenarioCopy {
  if (intent && intent in SCENARIO_CONTENT) {
    return SCENARIO_CONTENT[intent]
  }
  return SCENARIO_CONTENT.masterplan
}

export const DOCS = SCENARIO_CONTENT.sell.deliver
export const OFFER = SCENARIO_CONTENT.sell.deliverLead

export interface BreakdownRow {
  step: string
  sum: string
  term: string
  businessDays?: number
  text: string
  tag?: string
}

export const BREAKDOWN: readonly BreakdownRow[] = [
  {
    step: '1. Обработка запроса',
    sum: '10 000 ₽',
    term: '30 мин.',
    text: 'Телемост с ведущим экспертом: фиксируем задачу, периметр работ и выпускаем Спецификацию исходных данных.',
    tag: 'оплата после заявки',
  },
  {
    step: '2. Карта чекапа',
    sum: '15 000 ₽',
    term: '3 раб. дня',
    businessDays: 3,
    text: 'Контроль качества данных в присланных файлах (без глубокого аудита цифр) и выпуск Карты чекапа.',
    tag: 'данные получены',
  },
  {
    step: '3. Полный цикл чекапа',
    sum: 'от 350 000 ₽',
    term: '7–14 раб. дней',
    businessDays: 14,
    text: 'Расчёт показателей по зафиксированным контурам, сборка Живого Мастерплана 2027 и Буткемп 120 мин. 25 000 ₽ идут в зачёт.',
    tag: '25 000 ₽ идут в зачёт',
  },
]

export const BENEFIT =
  'Буткемп с ведущим экспертом Честной цифры (модерация 120 мин. сессии и пересборка Мастерплана).'

export interface CardArtifactSection {
  code: string
  sum: string
  pillFrom: string
  pillTo?: string
  term: string
  businessDays?: number
  title: string
  text: string
  status: 'active' | 'next' | 'upcoming'
}

export const CARD_ARTIFACT_SECTIONS: readonly CardArtifactSection[] = [
  {
    code: '01',
    sum: '10 000 ₽',
    pillFrom: 'Обработка запроса',
    pillTo: 'Спецификация исходных данных',
    term: '30 мин. телемост',
    title: 'Запрос и периметр работ',
    text: 'Границы контуров проверки, контрольные вопросы собственника и Спецификация исходных данных',
    status: 'active',
  },
  {
    code: '02',
    sum: '15 000 ₽',
    pillFrom: 'Карта чекапа и контроль качества данных',
    term: '3 раб. дня',
    businessDays: 3,
    title: 'Контроль качества и Карта чекапа',
    text: 'Проверка входящих данных, точная стоимость (минус 25 000 ₽ зачёта) и график работ',
    status: 'next',
  },
  {
    code: '03',
    sum: 'от 350 000 ₽',
    pillFrom: 'Полный цикл чекапа',
    term: '7–14 раб. дней',
    businessDays: 14,
    title: 'Аналитика, Живой Мастерплан 2027 и Буткемп 120 мин.',
    text: 'Расчёт показателей, Живой Мастерплан 2027 с погрешностью ≤ 5% и командный Буткемп по DMAIC',
    status: 'upcoming',
  },
] as const

export const REASSURANCE_ITEMS = [
  'Без доступа к 1С и расчётным счетам на старте',
  'После телемоста — Спецификация исходных данных (вы решаете, идти ли дальше)',
  'Все 25 000 ₽ (10 000 + 15 000 ₽) полностью засчитываются в полный цикл чекапа',
] as const

const RU_MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
] as const

/** Прибавляет заданное число рабочих дней (пн–пт) к дате. */
export function addBusinessDays(start: Date, businessDays: number): Date {
  const date = new Date(start.getTime())
  let added = 0
  while (added < businessDays) {
    date.setDate(date.getDate() + 1)
    const day = date.getDay()
    if (day !== 0 && day !== 6) {
      added += 1
    }
  }
  return date
}

/** Форматирует расчётную дату отгрузки от текущей даты (например, «до 24 декабря»). */
export function formatDeliveryDate(businessDays: number, from: Date = new Date()): string {
  const target = addBusinessDays(from, businessDays)
  const day = target.getDate()
  const month = RU_MONTHS_GENITIVE[target.getMonth()] ?? ''
  return `до ${day} ${month}`
}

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

/** Нужен ли выбор роли на шаге контактов (скрываем для Мастерплана 2027). */
export function hasRoleField(intent: IntentId | ''): boolean {
  return intent !== 'masterplan'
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
  const validModes: readonly IntentId[] = ['sell', 'buy', 'boost', 'masterplan']
  const cleanMode = mode?.trim().toLowerCase() ?? ''
  const normalizedMode: IntentId | '' =
    cleanMode === 'retro' || cleanMode === 'retro-checkup'
      ? 'masterplan'
      : (validModes as readonly string[]).includes(cleanMode)
        ? (cleanMode as IntentId)
        : ''
  const intent = normalizedMode || parsed.intent
  const fromAmount = parseQueryAmount(amount)
  const rubles = amount ? (fromAmount ?? parsed.rubles) : parsed.rubles
  return { intent, rubles, niche: parsed.niche }
}

export const DEALS = [
  { id: 'sell', name: 'Продать бизнес' },
  { id: 'buy', name: 'Купить бизнес' },
  { id: 'boost', name: 'Усилить бизнес' },
  { id: 'masterplan', name: 'Мастерплан 2027' },
] as const

export function dealName(intent: IntentId | ''): string {
  return DEALS.find((item) => item.id === intent)?.name ?? ''
}

export function priceFace(rubles: number | null): string {
  return rubles ? formatSum(rubles) : 'уточнить цифру'
}

export function priceLabel(intent: IntentId | '' = ''): string {
  if (intent === 'masterplan') return 'Масштаб (оборот)'
  return 'Цель'
}

export function stepTitle(intent: IntentId | ''): string {
  if (intent === 'buy') return 'Параметры актива для проверки перед покупкой'
  if (intent === 'boost') return 'Точки роста и текущие показатели бизнеса'
  if (intent === 'masterplan') return 'Контур Мастерплана 2027'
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
  if (input.intent !== 'masterplan' && (name || input.rubles)) {
    rows.push({ label: priceLabel(input.intent), value: priceFace(input.rubles) })
  } else if (input.intent === 'masterplan' && input.rubles) {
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
