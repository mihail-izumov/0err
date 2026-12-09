/**
 * Приём заявки с https://0err.ru/apply в таблицу и в Telegram.
 * Таблица: https://docs.google.com/spreadsheets/d/156qo9gkl-cVV8Q0soPKoGYaRaPVKo72OqqTnyY1jorw/edit
 *
 * Как включить:
 * 1. Расширения → Apps Script у этой таблицы (или отдельный проект). Вставьте этот файл.
 * 2. Свойства скрипта, без кавычек:
 *    TELEGRAM_TOKEN — токен бота от @BotFather
 *    TELEGRAM_CHAT_ID — чат, куда писать
 * 3. Развернуть → Веб-приложение. Запуск от вашего имени. Доступ: все.
 * 4. URL развёртывания вставьте в app/src/apply/intake/sheet.ts, константа APPLY_SHEET_URL.
 *
 * Токен в репозиторий не класть. Проверка бота из редактора: probe().
 */

var SHEET_ID = '156qo9gkl-cVV8Q0soPKoGYaRaPVKo72OqqTnyY1jorw'
var CHAT_ID = '7999126446'
var TOKEN = ''

var HEAD = [
  'Время',
  'Запрос',
  'Цель',
  'Рынок',
  'Помещение',
  'Что проверить',
  'Ссылка',
  'Цель на 12 месяцев',
  'Ограничители',
  'Ссылка на проект',
  'Имя',
  'Роль',
  'Телефон',
  'Канал',
  'Почта',
  'Партнёр (ref)',
  'ИНН',
]

function doPost(e) {
  var data = JSON.parse(e.postData.contents)
  var sheet = bookSheet_()
  ensureHeader_(sheet)
  sheet.appendRow([
    new Date(),
    text_(data.deal),
    text_(data.price),
    text_(data.market),
    text_(data.premises),
    text_(data.checks),
    text_(data.link),
    text_(data.goal),
    text_(data.limits),
    text_(data.growthLink),
    text_(data.name),
    text_(data.role),
    phoneCell_(data.phone),
    text_(data.channel),
    text_(data.email),
    text_(data.partnerRef),
    text_(data.inn),
  ])
  sendTelegram_(data)
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON)
}

function doGet() {
  return ContentService.createTextOutput('ok')
}

function probe() {
  var data = {
    deal: 'Проверка',
    price: '—',
    market: '—',
    premises: '',
    checks: '',
    link: '',
    goal: '',
    limits: '',
    growthLink: '',
    name: 'Скрипт',
    role: '—',
    phone: '+7 (999) 123-45-67',
    channel: '—',
    email: 'test@example.com',
    partnerRef: '',
    inn: '',
  }
  var sheet = bookSheet_()
  ensureHeader_(sheet)
  sheet.appendRow([
    new Date(),
    text_(data.deal),
    text_(data.price),
    text_(data.market),
    text_(data.premises),
    text_(data.checks),
    text_(data.link),
    text_(data.goal),
    text_(data.limits),
    text_(data.growthLink),
    text_(data.name),
    text_(data.role),
    phoneCell_(data.phone),
    text_(data.channel),
    text_(data.email),
    text_(data.partnerRef),
    text_(data.inn),
  ])
  sendTelegram_(data)
}

function bookSheet_() {
  var book = SpreadsheetApp.openById(SHEET_ID)
  return book.getSheetById(0) || book.getSheets()[0]
}

function ensureHeader_(sheet) {
  if (sheet.getLastRow() > 0) return
  sheet.appendRow(HEAD)
  sheet.setFrozenRows(1)
}

function sendTelegram_(data) {
  var props = PropertiesService.getScriptProperties()
  var token = TOKEN || props.getProperty('TELEGRAM_TOKEN')
  var chat = CHAT_ID || props.getProperty('TELEGRAM_CHAT_ID')
  if (!token || !chat) throw new Error('Нет токена или чата')
  var lines = [
    'Заявка на чекап',
    'Запрос: ' + text_(data.deal),
    'Цель: ' + text_(data.price),
    'Рынок: ' + text_(data.market),
    'Помещение: ' + text_(data.premises),
    'Что проверить: ' + text_(data.checks),
    'Ссылка: ' + text_(data.link),
    'Цель на 12 месяцев: ' + text_(data.goal),
    'Ограничители: ' + text_(data.limits),
    'Ссылка на проект: ' + text_(data.growthLink),
    'Имя: ' + text_(data.name),
    'Роль: ' + text_(data.role),
    'Телефон: ' + text_(data.phone),
    'Канал: ' + text_(data.channel),
    'Почта: ' + text_(data.email),
    'Партнёр (ref): ' + text_(data.partnerRef),
    'ИНН: ' + text_(data.inn),
  ]
  var response = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ chat_id: chat, text: lines.join('\n') }),
    muteHttpExceptions: true,
  })
  if (response.getResponseCode() !== 200) {
    throw new Error('Telegram ' + response.getResponseCode())
  }
}

function text_(value) {
  return value == null ? '' : String(value)
}

/** Телефон с + не ломается как формула в ячейке Google Таблицы. */
function phoneCell_(value) {
  var s = text_(value)
  if (s && /^[=+\-@]/.test(s)) return "'" + s
  return s
}
