// constants.js

export const COLORS = {
  primary: '#ebf1e5',
  primaryDark: '#c5d0bc',
  primaryBright: '#ffffff',
  secondary: '#3B82F6',
  accent: '#8B5CF6',
  warning: '#F5C542',
  error: '#E8192C',
  success: '#10B981',
  gold: '#FFD700',
  text: '#fff',
  textMuted: '#aaa',
  textDim: '#777',
}

export const TOOLTIPS = {
  targetYield: 'Цель 20%+ годовых — ориентир для сбалансированного портфеля коммерческой недвижимости. Optima Space позволяет достичь этой цели за счёт доходности 36% с гарантией обратного выкупа.',
  autoDistribute: 'Авто-распределение автоматически распределит средства по выбранной стратегии до 100%. Алгоритм учитывает риск-профиль и оптимальное соотношение активов.',
  buybackGuarantee: `<strong>Гарантия обратного выкупа</strong>

Через 4,5 года (55 месяцев) основатель проекта обязуется выкупить ваши акции по формуле:

<span style= "color:#ebf1e5">Цена выкупа = 1000₽ − выплаченные дивиденды</span>
(минимум 500₽ за акцию)

✓ Юридически закреплено в опционном договоре
✓ Залог: 1044 кв.м недвижимости (~104 млн ₽)
✓ Минимальная гарантированная доходность: 22,2% годовых`,
  minInvestment: 'Минимальная сумма инвестиций в Optima Space — 500 000 ₽ (1000 акций по 500₽). Для неквалифицированных инвесторов действует ограничение 600 000 ₽.',
}

export const OPTIMA_SPACE = {
  name: 'Optima Space',
  location: 'Самара<br>Самара-Сити',
  buildingClass: 'А',
  minInvestment: 500000,
  totalShares: 288000,
  shareNominal: 500,
  totalBudget: 144000000,
  investorsShare: 120000000,
  founderShare: 24000000,
  rounds: [
    { id: 1, price: 500, date: 'окт 2025', volume: 30000000, roi: 36, shares: 60000 },
    { id: 2, price: 550, date: 'дек 2025', volume: 39600000, roi: 32.8, shares: 72000 },
    { id: 3, price: 600, date: 'фев 2026', volume: 50400000, roi: 30, shares: 84000 }
  ],
  buybackPrice: 1000,
  buybackMinPrice: 500,
  buybackMonths: 55,
  paybackMonths: 29,
  collateral: 1044,
  collateralValue: 104000000,
  monthlyRevenue: 10748430,
  monthlyExpenses: 4751000,
  monthlyProfit: 5997000,
  yearlyRevenue: 122000000,
  profitability: 40,
  workplaces: 409,
  pricePerWorkplace: 25000,
  pricePerSqm: 5700,
  area: 1880,
  rentPerSqm: 1000,
  launchDate: '2026-06-01',
  constructionMonths: 6,
  dividendPeriod: 'ежеквартально',
  profitDistribution: { untilPayback: 100, afterPayback: 44 },
  team: [
    { name: 'Виталий Паймуков', role: 'Основатель', exp: '16 лет инвестиций в офисы' },
    { name: 'Павел Залогин', role: 'Соучредитель', exp: '11 лет руководства ГК "Аник"' },
    { name: 'Елена Никулина', role: 'Управляющий', exp: '10 лет в продажах, рост выручки 50%+' },
    { name: 'Дмитрий Мелихов', role: 'Руководитель проекта', exp: '5+ лет запуска объектов' },
    { name: 'Дамира Утарбаева', role: 'Глава УК', exp: '15 лет, 60 объектов в управлении' },
  ],
  marketAnalytics: {
    totalOfficeArea: 594429,
    classAArea: 72474,
    classBArea: 521955,
    classAVacancy: 4,
    classBVacancy: 28,
    projectShare: 2.6,
    medianRentClassA: 287880,
    competitors: [
      { name: 'Profit Rooms', city: 'Самара', class: 'В+', rent: 276000, vacancy: 10 },
      { name: 'SOK', city: 'Екатеринбург', class: 'А', rent: 287880, vacancy: 0 },
      { name: 'SOK Казань', city: 'Казань', class: 'А', rent: 287880, vacancy: 0 },
    ]
  },
  contacts: {
    telegram: '@VitaliiPaimukov',
    website: 'profitrooms.ru',
    address: 'г. Самара, Московское шоссе 4, к. 4, офис 404'
  }
}

// Proof of Concept
export const PROFIT_ROOMS = {
  name: 'Profit Rooms',
  area: 1495,
  buildingClass: 'А',
  location: 'Центр Самары',
  occupancy: 97,
  monthlyProfit: 2300000,
  monthlyRevenue: 4700000,
  avgPricePerSeat: 20777,
  launchYear: 2021
}

// Данные о группе компаний
export const ANIK_GROUP = {
  name: 'ГК "Аник"',
  yearsOnMarket: 15,
  cities: 7,
  objects: 56,
  clientBase: 5170,
  rentClients: 1183,
  revenue2024: 140000000,
  profit2024: 48000000,
  valuation: { min: 144000000, max: 242000000 },
  creditHistory: 'Отличная (Сбербанк, Т-Банк)'
}

// Риски и решения
export const PROJECT_RISKS = [
  { type: 'Финансовые', risk: 'Превышение сметы', solution: 'Аукционы, проверенные поставщики', icon: '💰' },
  { type: 'Финансовые', risk: 'Задержка оплаты арендаторами', solution: 'Работа с корпоративными клиентами', icon: '💰' },
  { type: 'Юридические', risk: 'Рост арендной ставки', solution: 'Фиксация в договоре на 5 лет', icon: '⚖️' },
  { type: 'Юридические', risk: 'Расторжение договора', solution: 'Пункт о нерасторжимости 5 лет', icon: '⚖️' },
  { type: 'Операционные', risk: 'Срыв сроков подрядчиками', solution: 'Поэтапная оплата, запасные подрядчики', icon: '⚙️' },
  { type: 'Операционные', risk: 'Низкая заполняемость', solution: 'Pipeline 700+ мест, сдача без сервиса', icon: '⚙️' },
]

// Этапы реализации
export const PROJECT_STAGES = [
  { name: 'Тестирование спроса и рынка', status: 'done', date: null },
  { name: 'Предварительный договор аренды', status: 'done', date: null },
  { name: 'Дизайн-проект', status: 'done', date: null },
  { name: 'Заключение договоров с клиентами', status: 'progress', date: null },
  { name: 'Поиск подрядчиков', status: 'progress', date: null },
  { name: 'Сдача здания', status: 'pending', date: 'Ноябрь 2025' },
  { name: 'Ремонт и оснащение', status: 'pending', date: 'Ноя 2025 – Май 2026' },
  { name: 'Торжественное открытие', status: 'pending', date: 'Май 2026' },
  { name: '90% загрузка арендаторами', status: 'pending', date: 'Ноябрь 2026' },
]

// Защита инвестора
export const INVESTOR_PROTECTION = [
  { icon: '🔒', title: 'Обратный выкуп', desc: 'Гарантия выкупа по 1000₽ − дивиденды (мин. 500₽) через 4,5 года' },
  { icon: '🛡', title: 'Право экстренной продажи', desc: 'Продажа основателю по цене покупки с 4-го года' },
  { icon: '📊', title: 'Прозрачная отчётность', desc: 'План-факт, ежемесячная управленческая, ежеквартальная бухгалтерская' },
  { icon: '🤝', title: 'Встречи с основателем', desc: 'Ежемесячные онлайн-встречи' },
  { icon: '📜', title: 'Акционерное соглашение', desc: 'Управленческие рычаги влияния' },
]

// Преимущества проекта
export const PROJECT_ADVANTAGES = [
  { icon: '📍', title: 'Локация', desc: 'Лучшая в Самаре — Самара-Сити' },
  { icon: '🏗', title: 'Здание', desc: 'Новое, класс А, современные инженерные системы' },
  { icon: '🅿️', title: 'Парковка', desc: 'Большая парковка' },
  { icon: '🚇', title: 'Доступность', desc: 'Отличная транспортная инфраструктура' },
  { icon: '🔧', title: 'Гибкость', desc: 'Гибкие планировки, офис с сервисом' },
  { icon: '📈', title: 'Доходность', desc: '36% годовых — выше рынка' },
  { icon: '⚡', title: 'Окупаемость', desc: '29 месяцев' },
  { icon: '🤝', title: 'Спрос', desc: 'Pipeline 700+ рабочих мест' },
]

// Расходы проекта
export const PROJECT_EXPENSES = {
  rent: 1880000,
  utilities: 320000,
  staff: 192000,
  service: 1175000,
  tax: 645000,
  management: 537000,
  total: 4751000
}

export const ASSET_TOOLTIPS = {
  optima: `<strong>Optima Space — сервисные офисы с обратным выкупом</strong>

Долевые инвестиции в сервисный офис класса А в Самаре. Минимум 500 000₽. Обратный выкуп через 4,5 года.

<span style= "color:#ebf1e5">Почему РЕКОМЕНДУЕМ:</span>
✓ Доходность 36% годовых — выше депозитов и ЗПИФ
✓ Гарантия обратного выкупа по 1000₽/акция
✓ Залог 1044 кв.м недвижимости (~104 млн ₽)`,

  warehouse: `<strong>Складская логистика — ЗПИФ на складскую недвижимость</strong>

Инвестиции в склады через закрытые паевые инвестиционные фонды. Дефицит складов в РФ составляет 1.5%.

<span style= "color:#3B82F6">Почему СТАБИЛЬНО:</span>
✓ Низкая волатильность — склады всегда нужны
✓ Долгосрочные договоры аренды (5-10 лет)
✓ Рост e-commerce увеличивает спрос`,

  streetretail: `<strong>Street-retail — торговые помещения на первых этажах</strong>

Инвестиции в торговые помещения на первых этажах жилых домов. Вакансия 4-5% — высокий спрос.

<span style= "color:#06B6D4">Почему ЛИКВИДНО:</span>
✓ Высокая ликвидность — легко продать
✓ Стабильный арендный поток
✓ Рост стоимости недвижимости`,

  bonds: `<strong>Облигации — корпоративные и государственные (ОФЗ)</strong>

Долговые ценные бумаги с фиксированной доходностью. Надёжный инструмент для консервативной части портфеля.

<span style= "color:#8B5CF6">Почему УМЕРЕННО:</span>
✓ Предсказуемый доход
✓ Высокая надёжность эмитентов
✓ Ликвидность на бирже`,

  dividends: `<strong>Дивидендные акции — голубые фишки российского рынка</strong>

Акции крупнейших компаний РФ с регулярными дивидендными выплатами: Сбер, Газпром, Лукойл и др.

<span style= "color:#FF7A45">Почему ДОХОДНО:</span>
✓ Высокие дивиденды 12-15% годовых
✓ Потенциал роста стоимости акций
✓ Участие в прибыли компаний`,

  deposits: `<strong>Резерв (депозиты) — банковские вклады с гарантией АСВ</strong>

Банковские депозиты со страхованием до 1.4 млн ₽. Ликвидный резерв для непредвиденных ситуаций.

<span style= "color:#10B981">Почему ЗАЩИТА:</span>
✓ Гарантия АСВ до 1.4 млн ₽
✓ Мгновенная ликвидность
✓ Отсутствие рыночного риска`
}

export const ASSET_CLASSES = [
  { id: 'optima', name: 'Optima Space', minYield: 31, maxYield: 36, risk: 4, color: COLORS.primary, tag: 'РЕКОМЕНДУЕМ', tagColor: COLORS.primary, description: 'Сервисные офисы с обратным выкупом', tooltip: ASSET_TOOLTIPS.optima, minAmount: 500000 },
  { id: 'warehouse', name: 'Складская логистика', minYield: 11, maxYield: 13, risk: 3, color: '#3B82F6', tag: 'СТАБИЛЬНО', tagColor: '#3B82F6', description: 'ЗПИФ, дефицит 1.5%', tooltip: ASSET_TOOLTIPS.warehouse },
  { id: 'streetretail', name: 'Street-retail', minYield: 9, maxYield: 16, risk: 3, color: '#06B6D4', tag: 'ЛИКВИДНО', tagColor: '#06B6D4', description: 'Первые этажи, вакансия 4-5%', tooltip: ASSET_TOOLTIPS.streetretail },
  { id: 'bonds', name: 'Облигации', minYield: 10, maxYield: 13, risk: 2, color: '#8B5CF6', tag: 'УМЕРЕННО', tagColor: '#8B5CF6', description: 'Корпоративные и ОФЗ', tooltip: ASSET_TOOLTIPS.bonds },
  { id: 'dividends', name: 'Дивидендные акции', minYield: 12, maxYield: 15, risk: 5, color: '#FF7A45', tag: 'ДОХОДНО', tagColor: '#FF7A45', description: 'Голубые фишки', tooltip: ASSET_TOOLTIPS.dividends },
  { id: 'deposits', name: 'Резерв (депозиты)', minYield: 18, maxYield: 20, risk: 1, color: '#10B981', tag: 'ЗАЩИТА', tagColor: '#10B981', description: 'АСВ до 1.4 млн', tooltip: ASSET_TOOLTIPS.deposits },
]

export const STRATEGIES = {
  conservative: { 
    name: 'Консервативная', 
    target: '14-16%', 
    description: 'Минимальный риск', 
    allocations: { optima: 10, warehouse: 25, streetretail: 15, bonds: 20, dividends: 15, deposits: 15 }, 
    tooltip: 'Приоритет — сохранение капитала.\n\n✓ Горизонт 3-5 лет\n✓ Просадка не более 10%\n✓ Стабильность важнее дохода' 
  },
  balanced: { 
    name: 'Сбалансированная', 
    target: '18-22%', 
    description: 'Баланс риска и доходности', 
    allocations: { optima: 20, warehouse: 25, streetretail: 15, bonds: 15, dividends: 15, deposits: 10 }, 
    tooltip: 'Оптимальное соотношение риск/доход.\n\n✓ Горизонт 5-10 лет\n✓ Готовы к просадкам 15-20%\n✓ Доход выше депозитов' 
  },
  growth: { 
    name: 'Рост капитала', 
    target: '22-28%', 
    description: 'Максимальная доходность', 
    allocations: { optima: 30, warehouse: 20, streetretail: 20, bonds: 10, dividends: 15, deposits: 5 }, 
    tooltip: 'Агрессивный рост капитала.\n\n✓ Горизонт 10+ лет\n✓ Готовы к волатильности 25-30%\n✓ Есть другие источники дохода' 
  },
  optimaOnly: { 
    name: 'Только Optima Space', 
    target: '36%', 
    description: 'Максимальный фокус', 
    allocations: { optima: 100, warehouse: 0, streetretail: 0, bonds: 0, dividends: 0, deposits: 0 }, 
    tooltip: 'Стратегия для уверенных в проекте.\n\n✓ Доходность 36% годовых\n✓ Гарантия обратного выкупа\n✓ Полный контроль\n\n⚠️ Нет диверсификации' 
  }
}

export const TIMELINE_TOOLTIPS = [
  'Покупка акций — вы приобретаете долю в АО "Оптима" через ВТБ Регистратор. Получаете официальную выписку.',
  'Запуск проекта — здание сдаётся, начинается ремонт и оснащение. Через 6 месяцев открытие Optima Space.',
  'Окупаемость — за 29 месяцев вы получите дивидендами сумму, равную вашей инвестиции (ROI 100%).',
  'Опцион на выкуп — через 55 месяцев основатель обязан выкупить акции по формуле: 1000₽ − дивиденды (мин. 500₽).'
]

export const QA_CATEGORIES = [
  { id: 'financial', name: 'Финансы', icon: 'Wallet' },
  { id: 'legal', name: 'Юридическое', icon: 'ScrollText' },
  { id: 'operational', name: 'Операционное', icon: 'Cog' },
  { id: 'risks', name: 'Риски', icon: 'TriangleAlert' },
  { id: 'exit', name: 'Выход', icon: 'SquareArrowRight' },
]

export const ADVISOR_COMMENTS = {
  excellent_balanced: { condition: (m, a) => m.yield >= 20 && m.yield <= 25 && m.risk <= 4 && a.optima >= 15 && a.optima <= 30, text: '✓ Отличный баланс! Портфель диверсифицирован, риск умеренный, цель 20%+ достигнута.', type: 'success' },
  excellent_with_optima: { condition: (m, a) => m.yield >= 20 && a.optima >= 20 && a.deposits >= 10, text: '✓ Грамотная структура: Optima Space обеспечивает доходность, депозиты — ликвидный резерв.', type: 'success' },
  good_conservative: { condition: (m, a) => m.yield >= 15 && m.yield < 20 && m.risk <= 3, text: 'Консервативный подход. Для достижения 20%+ рассмотрите увеличение доли Optima Space.', type: 'info' },
  good_diversified: { condition: (m, a) => Object.values(a).filter(v => v > 0).length >= 4 && m.totalAllocation === 100, text: '✓ Хорошая диверсификация. Капитал распределён между несколькими классами активов.', type: 'success' },
  warning_low_optima: { condition: (m, a) => a.optima > 0 && a.optima < 10 && m.yield < 20, text: 'Доля Optima Space слишком мала для существенного влияния на доходность.', type: 'warning' },
  warning_high_risk: { condition: (m, a) => m.risk > 5, text: '⚠️ Повышенный риск портфеля. Рассмотрите добавление облигаций или депозитов.', type: 'warning' },
  warning_no_reserve: { condition: (m, a) => a.deposits === 0 && m.totalAllocation === 100, text: 'Рекомендуем сохранить 5-10% в депозитах как ликвидный резерв.', type: 'warning' },
  warning_below_goal: { condition: (m, a) => m.yield < 20 && m.yield > 0 && m.totalAllocation === 100, text: 'Цель 20%+ не достигнута. Увеличьте долю Optima Space для повышения доходности.', type: 'warning' },
  warning_optima_min: { condition: (m, a, capital) => a.optima > 0 && (capital * a.optima / 100) < 500000 && (capital * a.optima / 100) > 0, text: '⚠️ Минимальная инвестиция в Optima Space — 500 000 ₽. Увеличьте долю или уберите.', type: 'error' },
  optima_only_full: { condition: (m, a) => a.optima === 100, text: '🎯 Максимальный фокус на Optima Space. Доходность 36% с гарантией выкупа.', type: 'info' },
  optima_only_high: { condition: (m, a) => a.optima >= 50 && a.optima < 100, text: 'Высокая концентрация в Optima Space. Агрессивная стратегия с максимальной доходностью.', type: 'info' },
  error_not_distributed: { condition: (m, a) => m.totalAllocation < 100 && m.totalAllocation > 0, text: 'Распределите оставшийся капитал или используйте авто-распределение.', type: 'warning' },
  error_over_distributed: { condition: (m, a) => m.totalAllocation > 100, text: '⚠️ Превышение 100%. Скорректируйте доли активов.', type: 'error' },
  error_empty: { condition: (m, a) => m.totalAllocation === 0, text: 'Выберите стратегию или распределите капитал вручную.', type: 'neutral' },
  default: { condition: () => true, text: 'Настройте портфель под ваши цели.', type: 'neutral' }
}

export const COVERAGE_COMMENTS = {
  excellent: { min: 30, text: '✓ Отличное покрытие — залог многократно превышает инвестицию' },
  good: { min: 10, text: '✓ Хорошее покрытие — залог надёжно защищает инвестицию' },
  normal: { min: 3, text: '✓ Достаточное покрытие — стандартный уровень защиты' },
  minimum: { min: 1, text: 'Минимальное покрытие — рассмотрите уменьшение суммы' }
}

export const COMPARISON_COMMENTS = {
  optima: 'Высокая доходность с гарантией выкупа — оптимальный выбор для роста капитала',
  warehouse: 'Стабильный доход, низкая волатильность — для консервативной части',
  streetretail: 'Реальный актив, высокая ликвидность — можно продать в любой момент',
  bonds: 'Фиксированный купон, минимальный риск — защитная часть портфеля',
  dividends: 'Потенциал роста + дивиденды — для долгосрочных инвесторов',
  deposits: 'Гарантия АСВ, мгновенный доступ — резерв на непредвиденные расходы',
}

// Сценарии загрузки для BuybackGuarantee
export const OCCUPANCY_SCENARIOS = [
  { occupancy: 90, roi: 36, monthlyProfit: 5997000, label: 'Плановая' },
  { occupancy: 70, roi: 22, monthlyProfit: 3500000, label: 'Умеренная' },
  { occupancy: 50, roi: 12, monthlyProfit: 1800000, label: 'Низкая' },
]

// Фиксированные цены выкупа по сценариям
export const BUYBACK_SCENARIOS = {
  best: { occupancy: 90, buybackPrice: 500, totalReturn: 1000, description: 'Плановый сценарий' },
  normal: { occupancy: 70, buybackPrice: 720, totalReturn: 780, description: 'Умеренный сценарий' },
  worst: { occupancy: 50, buybackPrice: 500, totalReturn: 500, description: 'Худший сценарий (гарантия)' },
}
