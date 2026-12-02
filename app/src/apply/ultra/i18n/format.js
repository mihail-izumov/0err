// ⚠ КОПИЯ из gderost (`app/src/i18n/format.js`) от 02.10.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03).
// Локализованный вывод (ru-RU): неразрывный пробел в разрядах и перед знаком
// валюты, запятая в дробных, типографский минус. Везде null/NaN → прочерк «—»:
// ни нуля, ни пустой строки, ни «N/A» — пусто и ноль это разные вещи.

const NBSP = ' '
export const DASH = '—'

function safeNum(v) {
  if (v === null || v === undefined) return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

export function formatInt(n) {
  const v = safeNum(n)
  if (v === null) return DASH
  return Math.round(v).toLocaleString('ru-RU').replace(/\s/g, NBSP)
}

export function formatRub(n) {
  const v = safeNum(n)
  if (v === null) return DASH
  return `${formatInt(v)}${NBSP}₽`
}

export function formatPct(n, digits = 1) {
  const v = safeNum(n)
  if (v === null) return DASH
  return `${v.toFixed(digits).replace('.', ',')}${NBSP}%`
}

// Отклонение от плана: +12,3 % / −5,1 %. На вход доля, не проценты.
export function formatGrowth(n, digits = 1) {
  const v = safeNum(n)
  if (v === null) return DASH
  const p = v * 100
  const sign = p > 0.05 ? '+' : p < -0.05 ? '−' : ''
  return `${sign}${Math.abs(p).toFixed(digits).replace('.', ',')}${NBSP}%`
}

// Вилка денег одной строкой: «420–570 тыс ₽», «2,1–2,9 млн ₽». Единица пишется
// один раз, когда у обоих концов она одна; иначе оба конца полностью (GR-56).
export function formatRubRange(a, b) {
  const x = formatRubCompact(a)
  const y = formatRubCompact(b)
  for (const unit of [`${NBSP}млн${NBSP}₽`, `${NBSP}тыс${NBSP}₽`]) {
    if (x.endsWith(unit) && y.endsWith(unit)) return `${x.slice(0, -unit.length)}–${y}`
  }
  return `${x}–${y}`
}

// Компактные деньги для подписей: 5,9 млн ₽ / 750 тыс ₽ / 900 ₽.
export function formatRubCompact(n) {
  const v = safeNum(n)
  if (v === null) return DASH
  const abs = Math.abs(v)
  if (abs >= 1_000_000) return `${(v / 1_000_000).toFixed(1).replace('.', ',')}${NBSP}млн${NBSP}₽`
  if (abs >= 1_000) return `${Math.round(v / 1_000)}${NBSP}тыс${NBSP}₽`
  return `${formatInt(v)}${NBSP}₽`
}

// Плотные деньги для плиток и таблиц: 412k · 1,2 млн · 900 ₽.
// Латинская «k» взята из рабочего Ранскеила: в колонке из восьми чисел
// «412 тыс ₽» ломает ряд, а «412k» держит ширину и читается с одного взгляда.
export function formatK(n) {
  const v = safeNum(n)
  if (v === null) return DASH
  const abs = Math.abs(v)
  const sign = v < 0 ? '−' : ''
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1).replace('.', ',')}${NBSP}млн`
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}k`
  return `${sign}${formatInt(abs)}`
}

// Деньги для карточек-виджетов: «₽15,4 млн» — знак валюты впереди, как
// в рабочем Ранскеиле, где эти карточки и живут.
export function formatRubBig(n) {
  const v = safeNum(n)
  if (v === null) return DASH
  const abs = Math.abs(v)
  const sign = v < 0 ? '−' : ''
  if (abs >= 1_000_000) return `${sign}₽${(abs / 1_000_000).toFixed(1).replace('.', ',')}${NBSP}млн`
  if (abs >= 1_000) return `${sign}₽${Math.round(abs / 1_000)}${NBSP}тыс`
  return `${sign}₽${formatInt(abs)}`
}

// «17,70 млн» — крупные числа шапки контроля дня, два знака после запятой.
export function formatMln(n) {
  const v = safeNum(n)
  if (v === null) return DASH
  return `${(v / 1_000_000).toFixed(2).replace('.', ',')}${NBSP}млн`
}

// 'YYYY-MM-DD' → '12.08.2026'. Дата среза данных печатается цифрами:
// подпись под заголовком читают взглядом, а не вслух.
export function stampISO(iso) {
  if (typeof iso !== 'string') return DASH
  const [y, m, d] = iso.split('-')
  if (!y || !m || !d) return iso
  return `${d}.${m}.${y}`
}

const MONTH_RU = [
  'январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
  'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь',
]
const MONTH_RU_OF = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
]

// 'YYYY-MM' → 'август 2026'
export function monthLabel(ym) {
  if (typeof ym !== 'string') return DASH
  const [y, m] = ym.split('-')
  const mi = Number(m)
  if (!Number.isFinite(mi) || mi < 1 || mi > 12) return ym
  return `${MONTH_RU[mi - 1]} ${y}`
}

// 'YYYY-MM' → 'август' — имя месяца без года. Год в сообщении, которое человек
// отправляет в тот же месяц, лишний: он и так знает, какой сейчас год.
export function monthName(ym) {
  if (typeof ym !== 'string') return DASH
  const mi = Number(ym.split('-')[1])
  if (!Number.isFinite(mi) || mi < 1 || mi > 12) return ym
  return MONTH_RU[mi - 1]
}

// 'YYYY-MM' → 'августа' — для подписей вида «перенесено из августа»
export function monthOf(ym) {
  if (typeof ym !== 'string') return DASH
  const mi = Number(ym.split('-')[1])
  if (!Number.isFinite(mi) || mi < 1 || mi > 12) return ym
  return MONTH_RU_OF[mi - 1]
}

// 'YYYY-MM-DD' → '11 августа'
export function dayLabel(iso) {
  if (typeof iso !== 'string') return DASH
  const [, m, d] = iso.split('-')
  const mi = Number(m)
  if (!Number.isFinite(mi) || mi < 1 || mi > 12) return iso
  return `${Number(d)} ${MONTH_RU_OF[mi - 1]}`
}

// 'YYYY-MM-DD' → '12 ноября 2025' — год печатается только когда он отличается
// от года дня `todayISO`: на вкладке «Драйверы» старт прошлого года без года
// читался бы этим годом (совет шести, блок 4 GR-60).
export function dayLabelFar(iso, todayISO) {
  const label = dayLabel(iso)
  if (typeof iso !== 'string' || typeof todayISO !== 'string') return label
  const y = iso.slice(0, 4)
  return y && y !== todayISO.slice(0, 4) ? `${label} ${y}` : label
}

// 'YYYY-MM-DD' → '10.09.2026' (правка Михаила 10.09).
//
// Рядом с `dayLabel` и не вместо него: словом день называют там, где человек
// живёт своим месяцем и год очевиден. У заявки год важен — она стоит в списке
// рядом с теми, что были раньше, и «10 сентября» без года в этом ряду
// перестаёт указывать на конкретный день.
export function dateLabel(iso) {
  if (typeof iso !== 'string') return DASH
  // Полная метка времени сервера тоже читается: хранилище режет её до дня,
  // но старая запись на устройстве могла лечь целиком.
  const [y, m, d] = iso.slice(0, 10).split('-')
  const mi = Number(m)
  const di = Number(d)
  if (!Number.isFinite(mi) || mi < 1 || mi > 12 || !Number.isFinite(di) || di < 1 || di > 31) return iso
  return `${String(di).padStart(2, '0')}.${String(mi).padStart(2, '0')}.${y}`
}

// 'YYYY-MM-DD' → '10.09' (правка Михаила 10.09).
//
// Короткая форма для капсулы в шапке: там стоит дата отправки заявки, и год
// в ней лишний — заявка в пути живёт днями, а место в строке навигации
// считается по знакам.
export function dayMonthLabel(iso) {
  const полная = dateLabel(iso)
  return полная.length === 10 ? полная.slice(0, 5) : полная
}

const DOW_RU_FULL = [
  'Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота',
]

// Род дня недели: воскресенье среднего, среда/пятница/суббота женского,
// остальные мужского. Без этого выходит «Суббота закрыт».
const DOW_CLOSED = ['закрыто', 'закрыт', 'закрыт', 'закрыта', 'закрыт', 'закрыта', 'закрыта']

// 'YYYY-MM-DD' → 'Вторник'. Подтверждение ввода называет день словом: «Вторник
// закрыт» человек прочитывает без сверки с календарём, «12.08 закрыт» — нет.
export function dowFullLabel(iso) {
  if (typeof iso !== 'string') return DASH
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return DASH
  const dt = new Date(y, m - 1, d)
  if (Number.isNaN(dt.getTime())) return DASH
  return DOW_RU_FULL[dt.getDay()]
}

/** 'YYYY-MM-DD' → 'Суббота закрыта' — со склонением по роду дня недели. */
export function dayClosedLabel(iso) {
  if (typeof iso !== 'string') return DASH
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return DASH
  const dt = new Date(y, m - 1, d)
  if (Number.isNaN(dt.getTime())) return DASH
  return `${DOW_RU_FULL[dt.getDay()]} ${DOW_CLOSED[dt.getDay()]}`
}

const MONTH_RU_ABBR = [
  'янв', 'фев', 'мар', 'апр', 'мая', 'июн',
  'июл', 'авг', 'сен', 'окт', 'ноя', 'дек',
]
const DOW_RU_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']

// «Ср, 12 авг.» — календарная часть живой строки.
export function stampDateLabel(d = new Date()) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return DASH
  return `${DOW_RU_SHORT[d.getDay()]},${NBSP}${d.getDate()}${NBSP}${MONTH_RU_ABBR[d.getMonth()]}.`
}

// «Ср, 12» — та же строка без месяца (D-529).
//
// Месяц называет карточка месяца в двух сантиметрах ниже, и слово «сен.»
// стояло там дважды подряд. День недели и число при этом не повторяются
// нигде: день недели у нас работает множителем плана дня, и вычёркивать
// надо было именно месяц. Полная форма осталась там, где карточки месяца
// рядом нет, — на странице присланного месяца.
export function stampDayLabel(d = new Date()) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return DASH
  return `${DOW_RU_SHORT[d.getDay()]},${NBSP}${d.getDate()}`
}

// Версия приложения человеческим языком: «10.09, 22:41» (D-796).
//
// `BUILD_ID` — это `Date.now()` в момент сборки (`vite.config.js`), один
// на клиент и на обработчик. То есть подпись отвечает на вопрос «свежее ли
// у меня приложение» ФАКТОМ той сборки, которая сейчас открыта, а не датой
// последнего нажатия на кнопку: нажатие ничего не значит, если ставить было
// нечего, а сборка либо новая, либо нет.
//
// Год не пишется: версия живёт днями, как и заявка в пути.
// Мусор на входе даёт `DASH`, и место подписи тогда остаётся пустым —
// «Версия от —» хуже, чем отсутствие строки.
export function buildStampLabel(buildId) {
  const ms = Number(buildId)
  if (!Number.isFinite(ms) || ms <= 0) return DASH
  const d = new Date(ms)
  if (Number.isNaN(d.getTime())) return DASH
  const p = (n) => String(n).padStart(2, '0')
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}, ${p(d.getHours())}:${p(d.getMinutes())}`
}

// Часы и минуты порознь: двоеточие между ними живёт своей жизнью и пульсирует.
export function stampTimeParts(d = new Date()) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return { hh: '--', mm: '--' }
  const p = (n) => String(n).padStart(2, '0')
  return { hh: p(d.getHours()), mm: p(d.getMinutes()) }
}

// Диапазон недели: «10 — 16 августа», «27 июля — 2 августа», «29 декабря — 4 января».
// Месяц у первой даты печатается только когда он отличается от второго: неделя
// не должна стоять под шапкой месяца, которого в ней нет.
export function weekRangeLabel(fromISO, toISO) {
  if (typeof fromISO !== 'string' || typeof toISO !== 'string') return DASH
  const [, fm, fd] = fromISO.split('-')
  const [, tm, td] = toISO.split('-')
  const fi = Number(fm)
  const ti = Number(tm)
  if (!Number.isFinite(fi) || !Number.isFinite(ti) || fi < 1 || fi > 12 || ti < 1 || ti > 12) return DASH
  // Неделя в один день — не диапазон: «31 — 31 августа» читается как опечатка.
  if (fromISO === toISO) return `${Number(fd)} ${MONTH_RU_OF[fi - 1]}`
  const head = fi === ti ? `${Number(fd)}` : `${Number(fd)} ${MONTH_RU_OF[fi - 1]}`
  return `${head}${NBSP}—${NBSP}${Number(td)} ${MONTH_RU_OF[ti - 1]}`
}

// Две части диапазона дней для шаблона «{от}–{до}» (вкладка «Драйверы»,
// GR-60): месяц у первой части печатается только когда он отличается
// от второго — то же правило, что у `weekRangeLabel`, но склейку делает
// шаблон из файла-источника, а не код. «11»/«17 сентября», «28 сентября»/
// «4 октября».
export function dayRangeParts(fromISO, toISO) {
  if (typeof fromISO !== 'string' || typeof toISO !== 'string') return { from: DASH, to: DASH }
  const [, fm, fd] = fromISO.split('-')
  const [, tm, td] = toISO.split('-')
  const fi = Number(fm)
  const ti = Number(tm)
  if (!Number.isFinite(fi) || !Number.isFinite(ti) || fi < 1 || fi > 12 || ti < 1 || ti > 12) return { from: DASH, to: DASH }
  return {
    from: fi === ti ? `${Number(fd)}` : `${Number(fd)} ${MONTH_RU_OF[fi - 1]}`,
    to: `${Number(td)} ${MONTH_RU_OF[ti - 1]}`,
  }
}

// «5 дней» / «1 день» / «22 дня» — без этого подписи читаются как машинный вывод.
export function plural(n, one, few, many) {
  const v = Math.abs(Math.round(safeNum(n) ?? 0))
  const d10 = v % 10
  const d100 = v % 100
  if (d10 === 1 && d100 !== 11) return one
  if (d10 >= 2 && d10 <= 4 && (d100 < 12 || d100 > 14)) return few
  return many
}

export function daysWord(n) { return plural(n, 'день', 'дня', 'дней') }

/**
 * Строка состояния серии — одна на всё приложение (Н-44): её читают плашка
 * «Энергия роста» и ступень «Ранскеил Трек» в шкале энергии, зеркально
 * (правка Михаила 09.09, GR-46). Состояний три, и путать второе с третьим
 * нельзя (D-725): серия идёт → «6 дней подряд»; дни есть, серия нет →
 * «Серия прервана»; ни одного дня → «Ждём выручку».
 */
export function streakLine(days, closed) {
  if (days > 0) return `${days} ${daysWord(days)} подряд`
  return closed > 0 ? 'Серия прервана' : 'Ждём выручку'
}
