// metrika-goals.js — цели Яндекс Метрики Ультры (UL-23, UD-207; gderost D-1426).
//
// Слово Михаила 27.10.2026: «на /join и /live нет целей Метрики, поэтому не будет видно, где люди
// уходят — исправь и сделай как надо… я планирую дать трафик на тест-драйв фокуса».
//
// Один список на всех (Н-44 gderost). Его читают трое:
//   · `track.ts` — `track(имя, поля)` ставит цели этого списка, когда страница пишет событие;
//   · `tests/metrika-goals.test.mjs` — у каждой цели есть живое событие в коде страниц;
//   · gderost `tools/мастерплан.py` — часовой прогон мака находит цели в счётчике по `id`
//     и пишет их визиты за неделю в `docs/мастерплан/ЗАМЕРЫ.md` строками с ключом `key`.
// Поэтому формат строгий: одна цель — одна строка `{ id: '…', key: '…', name: '…', event: '…' }`,
// поле `when` — необязательное, в той же строке.
//
// `id` — идентификатор цели «JavaScript-событие» в счётчике 113084253: заводится в Метрике руками
// по этому списку (Настройки → Цели → «JavaScript-событие», идентификатор = `id`, имя = `name`).
// Цель, которой в счётчике нет, просто не считается; часовой прогон называет такие цели строкой.
// `start_track_click` заведена Павлом 28.09 (ID 664004367) и остаётся как была.
//
// Страница-ссылка `/launch` (UL-24, UD-240…UD-243; gderost D-1453…D-1461) — открытие и нажатие каждого из пяти
// действий: событие одно, `launch-door`, действие — полем `door`; метка источника едет полем `from` параметром цели.
//
// Метрика включается только после «Принять все» в окне про cookies (UL-14), поэтому цели видят
// тех, кто согласился. Заявки считает сервер gderost без согласия на cookies: в админке их число
// верное, в Метрике — доля.

export const GOALS = [
  { id: 'start_track_click', key: 'ultra-в-трек', name: 'Переход на Runscale Track', event: 'cta' },
  { id: 'start_click', key: 'ultra-старт', name: 'Главная: нажали «Старт»', event: 'start' },
  { id: 'join_open', key: 'join-открыли', name: '/join: открыли', event: 'fokus-open' },
  { id: 'join_setup', key: 'join-шаг-2', name: '/join: шаг 2, настройка', event: 'fokus-step', when: { step: 'setup' } },
  { id: 'join_order', key: 'join-шаг-3', name: '/join: шаг 3, заявка', event: 'fokus-step', when: { step: 'order' } },
  { id: 'join_send', key: 'join-отправили', name: '/join: нажали «Отправить заявку»', event: 'fokus-request' },
  { id: 'join_sent', key: 'join-принято', name: '/join: заявка принята сервером', event: 'fokus-request-done' },
  { id: 'testdrive_sent', key: 'тест-драйв-принято', name: 'Тест-драйв Фокуса: заявка принята', event: 'fokus-request-done', when: { loop: 'f1' } },
  { id: 'join_send_fail', key: 'join-не-дошло', name: '/join: заявка не дошла до сервера', event: 'fokus-request-wait' },
  { id: 'join_tg', key: 'join-телеграм', name: '/join: написать Павлу в Telegram', event: 'fokus-tg' },
  { id: 'live_open', key: 'live-открыли', name: '/live: открыли', event: 'live-view' },
  { id: 'live_start', key: 'live-начали', name: '/live: нажали «Начать»', event: 'live-start' },
  { id: 'live_send', key: 'live-отправили', name: '/live: отправили заявку', event: 'live-request' },
  { id: 'live_sent', key: 'live-принято', name: '/live: заявка принята сервером', event: 'live-request-done' },
  { id: 'live_tour', key: 'live-экскурсия', name: '/live: открыли экскурсию', event: 'live-open' },
  { id: 'launch_open', key: 'launch-открыли', name: '/launch: открыли', event: 'launch-open' },
  { id: 'launch_focus', key: 'launch-фокус', name: '/launch: сценарий «Тест-драйв»', event: 'launch-door', when: { door: 'focus' } },
  { id: 'launch_track', key: 'launch-трек', name: '/launch: сценарий «Бесплатно», Трек', event: 'launch-door', when: { door: 'track' } },
  { id: 'launch_ultra', key: 'launch-ультра', name: '/launch: «Посмотреть Ранскеил», главная Ультры', event: 'launch-door', when: { door: 'ultra' } },
  { id: 'launch_live', key: 'launch-экскурсия', name: '/launch: экскурсия в доказательстве', event: 'launch-door', when: { door: 'live' } },
  { id: 'launch_trends', key: 'launch-тренды', name: '/launch: «Тренды на моём рынке»', event: 'launch-door', when: { door: 'trends' } },
  { id: 'blitz_open', key: 'blitz-открыли', name: '/blitz: открыли', event: 'blitz-open' },
  { id: 'blitz_invite', key: 'blitz-инвайт', name: '/blitz: открыли приглашение', event: 'invite_open', when: { place: 'blitz' } },
]

/** Цели, которые ставит событие страницы `name` с полями `props`. */
export function goalsFor(name, props) {
  const p = props || {}
  return GOALS
    .filter((g) => g.event === name && (!g.when || Object.entries(g.when).every(([k, v]) => String(p[k] ?? '') === v)))
    .map((g) => g.id)
}
