
Страница сертификата `0err.ru/id-8492` должна выглядеть не как скучный PDF-договор, а как **лабораторный бланк анализов «Хеликса» или «Ситилаба», скрещенный с современным финтех-дашбордом**.
Главная цель этой страницы — за 5 секунд убедить партнера, банка-кредитора или инвестора, что перед ним живой, прозрачный бизнес без «рисованных» цифр.

**Архитектура страницы-сертификата (6 ключевых блоков)**

**1. Шапка-паспорт (Штамп верификации)**
- **Визуал:** Ваш анимированный логотип «Честная цифра», крупный статус `0ERR • ДАННЫЕ ПОДТВЕРЖДЕНЫ` и QR-код на эту же страницу (для проверки печатной версии).
- **Реквизиты протокола:** Уникальный номер (`ID-8492`), дата и точное время последнего автообновления (например, _«Синхронизировано 14 минут назад по API»_), срок действия слепка.

**2. Интегральный индекс здоровья (Аналог «Группы крови» или общего балла)**
- Крупный, безапелляционный показатель: например, **98 / 100** или статус **«Эталонный профиль (А+)»**.
- Короткое резюме в одну строку: _«Расхождений между управленческим учетом, банковскими выписками и ФНС не выявлено (погрешность 0.0%)»_.

**3. Панель «Анализов» бизнеса (4 базовых направления скоринга)**
Как в лабораторном бланке, где каждый показатель идет с пометкой «Норма / Референс», разбиваем проверку на 4 модульных блока:

**Направление скоринга**
**Что именно проверено (источники)**
**Статус на бланке**
**Финансы и касса**
Сверка банковских выписок (API банков) с управленческим отчетом (ДДС / ОПиУ)
`0ERR • Сошлось 100%`
**Налоги и ФНС**
Сальдо ЕНС, отсутствие блокировок счетов, сдача отчетности, налоговая нагрузка
`0ERR • Чисто`
**Юридический контур**
Арбитраж, исполнительные производства ФССП, массовость директоров, связи
`0ERR • Рисков нет`
**Операционная динамика**
Реальность выручки, отсутствие «накруток» и технических транзакций между своими юрлицами
`0ERR • Подтверждено`

**4. Таблица «Референсных значений» (Лабораторный срез)**
Вместо разглашения коммерческой тайны (абсолютных сумм выручки, если компания не хочет их светить) показываем **проверенные коэффициенты и темпы роста** в формате «Значение → Референс отрасли»:
- **Рентабельность по EBITDA:** `24.5%` _(Референс отрасли: 15–22% — Выше нормы)_
- **Долговая нагрузка (Debt/EBITDA):** `0.8x` _(Референс: < 2.5x — Низкий риск)_
- **Кассовая дисциплина (сходимость данных):** `100.0%` _(Погрешность: 0.00%)_

**5. Журнал аудита (Хронология проверок)**
Небольшая лента в стиле Git/логов, показывающая, что компания не просто один раз купила бейдж, а находится под постоянным мониторингом:
`	•	25.11.2026 18:10` — Автосверка банковских API: расхождений нет (`0ERR`).
`	•	01.11.2026 09:00` — Ежемесячный скоринг ФНС и арбитража пройден (`0ERR`).

**6. Кнопки действия для проверяющего (Конверсия в новых клиентов)**
- **«Скачать подписанный PDF-протокол»** — с цифровой подписью «Честной цифры» для прикрепления к тендерной заявке или кредитному досье.
- **«Проверить свою компанию»** — нативная воронка: каждый партнер или инвестор, который зашел посмотреть чужой сертификат, видит кнопку получения такого же знака качества для своего бизнеса.

—

**Как это связывается с вашей экосистемой (**`runscale.ru`**)**
В подвале сертификата можно аккуратно поставить техническую подпись: _«Протокол скоринга разработан на базе архитектуры Модуля Роста (runscale.ru)»_ — это сразу свяжет новый сервис с вашим уже работающим брендом и добавит веса на старте.

—
<!DOCTYPE html>
<html lang=«ru»>
<head>
<meta charset=«UTF-8»>
<meta name=«viewport» content=«width=device-width, initial-scale=1.0»>
<title>Протокол верификации ID-8492 | Честная цифра (0err.ru)</title>
<style>
  :root {
    —bg-main: #090B0E;
    —bg-card: #11141A;
    —bg-card-hover: #161A22;
    —border: #222733;
    —text-primary: #F8FAFC;
    —text-secondary: #8E98A8;
    —accent-green: #00E599;
    —accent-green-bg: rgba(0, 229, 153, 0.1);
    —accent-amber: #FFB800;
    —mono: «JetBrains Mono», «Fira Code», ui-monospace, SFMono-Regular, Menlo, monospace;
    —sans: -apple-system, BlinkMacSystemFont, «Inter», «Segoe UI», Roboto, sans-serif;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    background-color: var(—bg-main);
    color: var(—text-primary);
    font-family: var(—sans);
    line-height: 1.5;
    padding: 24px 16px 64px;
    -webkit-font-smoothing: antialiased;
  }

  .container {
    max-width: 880px;
    margin: 0 auto;
  }

  /* Верхняя навигация реестра */
  .topbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 24px;
    margin-bottom: 24px;
    border-bottom: 1px solid var(—border);
    flex-wrap: wrap;
    gap: 16px;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 12px;
    text-decoration: none;
    color: var(—text-primary);
  }

  .chc-logo {
    width: 38px;
    height: 38px;
  }

  .cutout {
    transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .brand-name {
    font-weight: 700;
    font-size: 17px;
    letter-spacing: -0.02em;
  }

  .brand-sub {
    font-family: var(--mono);
    font-size: 11px;
    color: var(--text-secondary);
  }

  .protocol-url {
    font-family: var(--mono);
    font-size: 13px;
    background: var(--bg-card);
    border: 1px solid var(--border);
    padding: 6px 12px;
    border-radius: 8px;
    color: var(--text-secondary);
  }

  .protocol-url span {
    color: var(--accent-green);
    font-weight: 600;
  }

  /* Главный паспорт компании */
  .passport-card {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 28px;
    margin-bottom: 20px;
    position: relative;
    overflow: hidden;
  }

  .passport-card::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: var(--accent-green);
  }

  .passport-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 20px;
    flex-wrap: wrap;
    margin-bottom: 24px;
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: var(--accent-green-bg);
    color: var(--accent-green);
    font-family: var(--mono);
    font-size: 12px;
    font-weight: 700;
    padding: 6px 12px;
    border-radius: 6px;
    letter-spacing: 0.04em;
    margin-bottom: 12px;
  }

  .pulse-dot {
    width: 8px;
    height: 8px;
    background: var(--accent-green);
    border-radius: 50%;
    box-shadow: 0 0 8px var(--accent-green);
  }

  .company-title {
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.03em;
    margin-bottom: 4px;
  }

  .company-meta {
    font-family: var(--mono);
    font-size: 13px;
    color: var(--text-secondary);
  }

  .score-box {
    background: #0B0D11;
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 16px 22px;
    text-align: right;
    min-width: 190px;
  }

  .score-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-secondary);
    margin-bottom: 4px;
  }

  .score-value {
    font-family: var(--mono);
    font-size: 32px;
    font-weight: 700;
    color: var(--accent-green);
    line-height: 1.1;
  }

  .score-value span {
    font-size: 16px;
    color: var(--text-secondary);
  }

  .score-grade {
    font-size: 12px;
    color: var(--text-primary);
    margin-top: 4px;
  }

  .verdict-banner {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 14px 18px;
    font-size: 14px;
    color: #CBD5E1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
  }

  .sync-time {
    font-family: var(—mono);
    font-size: 12px;
    color: var(—text-secondary);
  }

  /* Секции */
  .section-title {
    font-size: 13px;
    font-family: var(—mono);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(—text-secondary);
    margin: 28px 0 12px;
  }

  /* 4 блока анализов */
  .grid-4 {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
    gap: 14px;
  }

  @media (max-width: 600px) {
    .grid-4 { grid-template-columns: 1fr; }
    .score-box { text-align: left; width: 100%; }
  }

  .module-card {
    background: var(—bg-card);
    border: 1px solid var(—border);
    border-radius: 12px;
    padding: 18px 20px;
    transition: background 0.2s;
  }

  .module-card:hover {
    background: var(—bg-card-hover);
  }

  .module-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .module-name {
    font-weight: 600;
    font-size: 15px;
  }

  .module-badge {
    font-family: var(—mono);
    font-size: 11px;
    font-weight: 700;
    color: var(—accent-green);
    background: var(—accent-green-bg);
    padding: 3px 8px;
    border-radius: 4px;
  }

  .module-desc {
    font-size: 13px;
    color: var(—text-secondary);
  }

  /* Лабораторная таблица референсов */
  .lab-table-wrap {
    background: var(—bg-card);
    border: 1px solid var(—border);
    border-radius: 12px;
    overflow: hidden;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-size: 14px;
  }

  th {
    font-family: var(—mono);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(—text-secondary);
    padding: 14px 20px;
    border-bottom: 1px solid var(—border);
    background: rgba(255, 255, 255, 0.01);
  }

  td {
    padding: 14px 20px;
    border-bottom: 1px solid var(—border);
  }

  tr:last-child td {
    border-bottom: none;
  }

  .val-mono {
    font-family: var(—mono);
    font-weight: 600;
    color: var(—text-primary);
  }

  .ref-mono {
    font-family: var(—mono);
    font-size: 13px;
    color: var(—text-secondary);
  }

  .norm-ok {
    font-family: var(—mono);
    font-size: 12px;
    color: var(—accent-green);
  }

  /* Журнал проверок */
  .log-box {
    background: var(—bg-card);
    border: 1px solid var(—border);
    border-radius: 12px;
    padding: 16px 20px;
    font-family: var(—mono);
    font-size: 12px;
  }

  .log-item {
    display: flex;
    gap: 14px;
    padding: 6px 0;
    color: var(—text-secondary);
  }

  .log-time {
    color: #64748B;
    flex-shrink: 0;
  }

  .log-code {
    color: var(—accent-green);
    font-weight: 600;
  }

  /* Кнопки действий */
  .actions {
    display: flex;
    gap: 12px;
    margin-top: 28px;
    flex-wrap: wrap;
  }

  .btn {
    padding: 12px 20px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: all 0.2s;
    border: none;
  }

  .btn-primary {
    background: var(—accent-green);
    color: #051B11;
  }

  .btn-primary:hover {
    filter: brightness(1.08);
  }

  .btn-secondary {
    background: var(—bg-card);
    color: var(—text-primary);
    border: 1px solid var(—border);
  }

  .btn-secondary:hover {
    border-color: #475569;
  }

  /* Подвал */
  .footer {
    margin-top: 48px;
    padding-top: 20px;
    border-top: 1px solid var(—border);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12px;
    color: var(—text-secondary);
    flex-wrap: wrap;
    gap: 12px;
  }

  .footer a {
    color: var(—text-primary);
    text-decoration: none;
    border-bottom: 1px dashed #475569;
  }
</style>
</head>
<body>

<div class=«container»>
  <!— Шапка —>
  <header class=«topbar»>
    <a href=«https://0err.ru» class=«brand»>
      <svg class=«chc-logo» viewBox=«0 0 96 96» fill=«none» xmlns=«http://w3.org»>
        <g fill=«#FFFFFF»>
          <rect x=«4» y=«4» width=«88» height=«4» rx=«1»/>
          <rect x=«4» y=«12» width=«88» height=«4» rx=«1»/>
          <rect x=«4» y=«20» width=«88» height=«4» rx=«1»/>
          <rect x=«4» y=«28» width=«88» height=«4» rx=«1»/>
          <rect x=«4» y=«36» width=«88» height=«4» rx=«1»/>
          <rect x=«4» y=«44» width=«88» height=«4» rx=«1»/>
          <rect x=«4» y=«52» width=«88» height=«4» rx=«1»/>
          <rect x=«4» y=«60» width=«88» height=«4» rx=«1»/>
          <rect x=«4» y=«68» width=«88» height=«4» rx=«1»/>
          <rect x=«4» y=«76» width=«88» height=«4» rx=«1»/>
          <rect x=«4» y=«84» width=«88» height=«4» rx=«1»/>
          <rect x=«4» y=«92» width=«88» height=«4» rx=«1»/>
        </g>
        <g fill=«#090B0E»>
          <rect id=«c1» class=«cutout» width=«22» height=«24» />
          <rect id=«c2» class=«cutout» width=«22» height=«24» />
          <rect id=«c3» class=«cutout» width=«22» height=«24» />
          <rect id=«c4» class=«cutout» width=«22» height=«24» />
          <rect id=«c5» class=«cutout» width=«22» height=«24» />
        </g>
      </svg>
      <div>
        <div class=«brand-name»>Честная цифра</div>
        <div class=«brand-sub»>ПРОТОКОЛ НУЛЕВОЙ ПОГРЕШНОСТИ</div>
      </div>
    </a>

    <div class=«protocol-url»>Реестр: <span>0err.ru/id-8492</span></div>
  </header>

  <!— Паспорт верификации —>
  <section class=«passport-card»>
    <div class=«passport-top»>
      <div>
        <div class=«status-pill»>
          <span class=«pulse-dot»></span>






