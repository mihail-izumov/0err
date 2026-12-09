<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { buildDynamicPartner, IZUMOV, telegramUserpic, type InvitePartner } from '../invite/content'
import { readPartner } from '../invite/partner'
import InviteSheet from '../invite/InviteSheet.vue'

const fullName = ref('')
const tgUsername = ref('')
const copiedLink = ref(false)
const copiedPost = ref(false)
const showOfferModal = ref(false)
const invitePartner = shallowRef<InvitePartner | null>(null)
const previewPartner = ref<InvitePartner | null>(null)

const cleanTg = computed(() => tgUsername.value.trim().replace(/^@+/, ''))
const linkReady = computed(() => Boolean(fullName.value.trim() || cleanTg.value))
const displayName = computed(() => fullName.value.trim() || 'Алексей Смирнов')
const firstName = computed(() => displayName.value.split(/\s+/)[0])

const generatedUrl = computed(() => {
  const base = typeof window !== 'undefined' ? window.location.origin : 'https://0err.ru'
  const url = new URL('/', base)
  url.searchParams.set('from', 'partner')
  if (fullName.value.trim()) url.searchParams.set('name', fullName.value.trim())
  if (cleanTg.value) url.searchParams.set('tg', cleanTg.value)
  return url.toString()
})

const generatedPostText = computed(() =>
  `О чём говорят цифры бизнеса и как принять точное решение без лишних рисков?\n\nТеперь я провожу разборы и подготовку компаний к сделкам по стандарту «Честной цифры» на базе технологий Ранскеил. Подключаем коннекторы, проверяем реальную экономику и собираем живую мультиссылку для покупателей.\n\nПосмотреть, как это работает, и оставить заявку на разбор можно по моей персональной ссылке:\n${generatedUrl.value}`,
)

const telegramShareUrl = computed(
  () =>
    `https://t.me/share/url?url=${encodeURIComponent(generatedUrl.value)}&text=${encodeURIComponent(
      `Проверим цифры бизнеса по стандарту «Честной цифры» — ${firstName.value} из Честной цифры`,
    )}`,
)

const previewAvatar = computed(() => telegramUserpic(cleanTg.value || 'durov'))

async function copyText(text: string, target: 'link' | 'post') {
  try {
    await navigator.clipboard.writeText(text)
    if (target === 'link') {
      copiedLink.value = true
      setTimeout(() => { copiedLink.value = false }, 2200)
    } else {
      copiedPost.value = true
      setTimeout(() => { copiedPost.value = false }, 2200)
    }
  } catch {
    // clipboard blocked
  }
}

function openPartnerPreview() {
  previewPartner.value = buildDynamicPartner(displayName.value, cleanTg.value || 'durov')
}

function openFounderModal() {
  previewPartner.value = IZUMOV
}

function scrollToGenerator() {
  document.getElementById('generator')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(() => {
  document.title = 'Аналитикам — Честная цифра'
  invitePartner.value = readPartner()
  if (window.location.hash === '#generator') scrollToGenerator()
})
</script>

<template>
  <div class="pro-page">
    <main class="pro-container">
      <section class="pro-hero">
        <div class="pro-badge">СТАНДАРТ БИЗНЕС-АНАЛИТИКИ · 0ERR.RU</div>
        <h1 class="pro-h1">Аналитика может больше.</h1>
        <p class="pro-lead">
          Точная и быстрая аналитика Честной цифры стала стандартом рынка благодаря технологиям Ранскеил.
          Превратите свою экспертизу в статус <strong>«Проверено Честной цифрой»</strong> и зарабатывайте
          на сопровождении сделок M&amp;A с полной поддержкой нашего бэк-офиса.
        </p>
        <div class="pro-hero-actions">
          <button type="button" class="btn-primary" @click="scrollToGenerator">
            Получить ссылку партнёра
          </button>
          <button type="button" class="btn-secondary" @click="openFounderModal">
            Слово основателя
          </button>
        </div>
      </section>

      <section class="pro-metrics">
        <article class="metric-card">
          <div class="metric-value">1,5+ млн ₽</div>
          <div class="metric-title">Выплачено аналитикам в 2026 году</div>
          <p class="metric-desc">
            Живой счётчик, который растёт с каждым вашим проектом. Прозрачный трекинг каждой сделки
            и её юнит-экономики внутри системы.
          </p>
        </article>
        <article class="metric-card">
          <div class="metric-value">До 50%</div>
          <div class="metric-title">С каждого проведённого чекапа</div>
          <p class="metric-desc">
            Выбирайте процент от чека (35–50% в зависимости от глубины участия) или фиксированную
            ставку за этап разбора.
          </p>
        </article>
        <article class="metric-card">
          <div class="metric-value">До 15%</div>
          <div class="metric-title">От комиссии M&amp;A-сделки</div>
          <p class="metric-desc">
            Когда бизнес продаётся или покупается через мультиссылку, вы получаете долю от комиссии
            закрытой сделки без потолка по сумме.
          </p>
        </article>
      </section>

      <section class="pro-system">
        <div class="system-header">
          <h2>Вы отвечаете за суть. Мы берём на себя всё остальное.</h2>
          <p>
            Одиночкам с нейросетями всё сложнее продавать «просто отчёты». В Честной цифре клиент
            получает артефакт — мультиссылку для покупателей со знаком «Проверено Честной цифрой».
          </p>
        </div>
        <div class="system-grid">
          <article class="system-col">
            <span class="col-tag">Технологии Ранскеил</span>
            <h3>Коннекторы и единый стандарт</h3>
            <p>
              Забираем данные из учётных систем, работаем по отлаженным шаблонам и гарантируем скорость
              и точность каждой цифры без ручной рутины.
            </p>
          </article>
          <article class="system-col">
            <span class="col-tag">Бэк-офис под ключ</span>
            <h3>ПМ, юристы, IT и маркетинг</h3>
            <p>
              Проект-менеджеры ведут коммуникацию, юристы страхуют риски, команда упаковки превращает
              разбор в готовый инвестиционный тизер.
            </p>
          </article>
          <article class="system-col">
            <span class="col-tag">Сопровождение M&amp;A</span>
            <h3>Продаём дорого, покупаем безопасно</h3>
            <p>
              Не оставляем клиента с PDF. Выводим актив на покупателей, ведём переговоры и закрываем
              сделку под ключ.
            </p>
          </article>
        </div>
      </section>

      <section id="generator" class="pro-generator">
        <div class="gen-head">
          <div class="pro-badge">МГНОВЕННЫЙ СТАРТ БЕЗ СОБЕСЕДОВАНИЙ</div>
          <h2>Создайте вашу персональную ссылку</h2>
          <p>
            Введите имя и Telegram — система подтянет фото из профиля и соберёт персональное окно
            приветствия для клиентов.
          </p>
        </div>
        <div class="gen-layout">
          <div class="gen-form">
            <label class="field-label">
              Имя и фамилия
              <input v-model="fullName" class="field-input" type="text" autocomplete="name" placeholder="Алексей Смирнов" />
            </label>
            <label class="field-label">
              Telegram
              <input v-model="tgUsername" class="field-input" type="text" autocomplete="off" placeholder="@username" />
            </label>
            <div class="preview-card-mini">
              <img
                v-if="cleanTg || fullName.trim()"
                :src="previewAvatar"
                alt=""
                class="mini-avatar"
                @error="($event.target as HTMLImageElement).style.display = 'none'"
              >
              <div class="mini-info">
                <div class="mini-status">{{ firstName }} из Честной цифры</div>
                <div class="mini-sub">Так будет подписана карточка при переходе клиента</div>
              </div>
              <button type="button" class="btn-outline-sm" @click="openPartnerPreview">
                Предпросмотр модалки
              </button>
            </div>
          </div>
          <div class="gen-output">
            <div class="output-block">
              <div class="output-label">Ваша персональная ссылка</div>
              <p v-if="!linkReady" class="output-hint">
                Введите имя или @username слева, чтобы сформировать ссылку
              </p>
              <div v-else class="output-url-box">{{ generatedUrl }}</div>
              <div class="output-actions">
                <button
                  type="button"
                  class="btn-primary"
                  :disabled="!linkReady"
                  @click="copyText(generatedUrl, 'link')"
                >
                  {{ copiedLink ? 'Ссылка скопирована ✓' : 'Скопировать ссылку' }}
                </button>
                <a
                  class="btn-secondary link-like"
                  :class="{ 'is-disabled': !linkReady }"
                  :href="linkReady ? telegramShareUrl : undefined"
                  :tabindex="linkReady ? 0 : -1"
                  :aria-disabled="linkReady ? undefined : 'true'"
                  target="_blank"
                  rel="noopener noreferrer"
                  @click="!linkReady && $event.preventDefault()"
                >
                  Отправить в Telegram
                </a>
              </div>
            </div>
            <div class="output-block">
              <div class="output-label">Готовый пост для Telegram-канала или лички</div>
              <textarea class="output-textarea" :value="generatedPostText" rows="8" readonly />
              <button type="button" class="btn-outline-sm" @click="copyText(generatedPostText, 'post')">
                {{ copiedPost ? 'Текст скопирован ✓' : 'Скопировать текст поста' }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section class="pro-steps-bar" aria-label="Как это работает">
        <div class="step-item">
          <strong>1. Делитесь ссылкой</strong>
          <span>Размещаете инвайт в соцсетях или отправляете владельцам бизнеса напрямую.</span>
        </div>
        <span class="step-arrow" aria-hidden="true">→</span>
        <div class="step-item">
          <strong>2. Проводим чекап</strong>
          <span>Подключаем коннекторы Ранскеил, проверяем цифры и видим юнит-экономику в системе.</span>
        </div>
        <span class="step-arrow" aria-hidden="true">→</span>
        <div class="step-item">
          <strong>3. Выплата и M&amp;A</strong>
          <span>До 50% за чекап и до 15% от комиссии при сделке по мультиссылке.</span>
        </div>
      </section>

      <p class="pro-offer-footer">
        Генерируя ссылку и передавая проекты в «Честная цифра», вы присоединяетесь к партнёрской программе.
        <button type="button" class="link-btn" @click="showOfferModal = true">Публичная агентская оферта</button>
      </p>
    </main>

    <InviteSheet v-if="invitePartner" :partner="invitePartner" />

    <InviteSheet
      v-if="previewPartner"
      :partner="previewPartner"
      preview
      @close="previewPartner = null"
    />

    <div v-if="showOfferModal" class="offer-backdrop" @click.self="showOfferModal = false">
      <div class="offer-dialog" role="dialog" aria-modal="true" aria-labelledby="offer-title">
        <div class="offer-dialog-head">
          <h3 id="offer-title">Публичный агентский договор-оферта</h3>
          <button type="button" class="close-x" aria-label="Закрыть" @click="showOfferModal = false">✕</button>
        </div>
        <div class="offer-dialog-body">
          <p>
            1. Предмет соглашения. Партнёр (аналитик) привлекает клиентов на бизнес-чекапы и сопровождение
            сделок M&amp;A под стандартом «Честная цифра» с использованием персональной реферальной ссылки.
          </p>
          <p>
            2. Вознаграждение и трекинг. Каждый привлечённый проект фиксируется за партнёром в системе.
            Вознаграждение — до 50% от стоимости чекапа и до 15% от комиссии при закрытии сделки по мультиссылке.
          </p>
          <p>
            3. Порядок выплат. Выплаты на расчётный счёт ИП, самозанятого или по договору ГПХ в течение
            5 рабочих дней после оплаты клиентом закрытого этапа.
          </p>
          <p>
            4. Акцепт оферты. Генерация персональной ссылки и направление первого клиента считаются акцептом оферты.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pro-page {
  min-height: 100vh;
  background: var(--light-paper);
  color: var(--light-ink);
}
.pro-container {
  max-width: 1120px;
  margin: 0 auto;
  padding: 48px 24px 80px;
  display: flex;
  flex-direction: column;
  gap: 56px;
}
.pro-hero { max-width: 780px; }
.pro-badge {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--light-field);
  margin-bottom: 18px;
}
.pro-h1 {
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: clamp(36px, 5vw, 56px);
  line-height: 1.05;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin: 0 0 20px;
}
.pro-lead {
  font-size: 18px;
  line-height: 1.55;
  color: var(--light-muted);
  margin: 0 0 28px;
}
.pro-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.btn-primary {
  background: var(--light-ink);
  color: var(--light-on-ink);
  border: none;
  border-radius: 12px;
  padding: 14px 22px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.btn-primary:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.btn-secondary {
  background: var(--light-field);
  color: var(--light-ink);
  border: none;
  border-radius: 12px;
  padding: 14px 22px;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.link-like { text-decoration: none; }
.link-like.is-disabled {
  opacity: 0.45;
  pointer-events: none;
  cursor: not-allowed;
}
.btn-outline-sm {
  background: transparent;
  border: 1px solid var(--light-line);
  border-radius: 10px;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  color: inherit;
}
.pro-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}
.metric-card {
  background: var(--light-field);
  border-radius: 20px;
  padding: 28px;
}
.metric-value {
  font-size: 36px;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin-bottom: 8px;
}
.metric-title {
  font-size: 17px;
  font-weight: 600;
  margin-bottom: 10px;
}
.metric-desc {
  font-size: 14px;
  line-height: 1.5;
  color: var(--light-muted);
  margin: 0;
}
.pro-system {
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  border-radius: 24px;
  padding: 36px;
}
.system-header { max-width: 720px; margin-bottom: 32px; }
.system-header h2 {
  font-size: 28px;
  margin: 0 0 12px;
  font-weight: 700;
}
.system-header p {
  font-size: 16px;
  line-height: 1.5;
  color: var(--light-muted);
  margin: 0;
}
.system-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 24px;
}
.col-tag {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  color: var(--light-quiet);
  margin-bottom: 6px;
}
.system-col h3 {
  font-size: 18px;
  margin: 0 0 8px;
  font-weight: 700;
}
.system-col p {
  font-size: 14px;
  line-height: 1.5;
  color: var(--light-muted);
  margin: 0;
}
.pro-generator {
  background: var(--light-field);
  border-radius: 24px;
  padding: 36px;
}
.gen-head { max-width: 680px; margin-bottom: 28px; }
.gen-head h2 {
  font-size: 28px;
  margin: 0 0 10px;
  font-weight: 700;
}
.gen-head p {
  font-size: 15px;
  color: var(--light-muted);
  margin: 0;
}
.gen-layout {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 28px;
}
.gen-form,
.gen-output {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.field-label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
}
.field-input {
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  border-radius: 12px;
  padding: 12px 14px;
  font-size: 15px;
  font-family: inherit;
  color: inherit;
}
.preview-card-mini {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  background: var(--light-paper);
  padding: 14px;
  border-radius: 14px;
  margin-top: 4px;
}
.preview-card-mini .btn-outline-sm {
  white-space: nowrap;
  flex-shrink: 0;
}
.mini-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
}
.mini-info { flex: 1 1 160px; }
.mini-status { font-size: 14px; font-weight: 700; }
.mini-sub { font-size: 12px; color: var(--light-quiet); }
.output-block {
  background: var(--light-paper);
  border-radius: 16px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.output-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--light-quiet);
}
.output-hint {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  color: var(--light-muted);
}
.output-url-box {
  font-family: 'CHC-IBM-Plex-Mono', monospace;
  font-size: 13px;
  background: var(--light-field);
  padding: 10px 12px;
  border-radius: 8px;
  word-break: break-all;
}
.output-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.output-textarea {
  width: 100%;
  border: 1px solid var(--light-line);
  border-radius: 10px;
  padding: 10px;
  font-size: 13px;
  line-height: 1.45;
  resize: vertical;
  font-family: inherit;
  color: inherit;
  background: var(--light-field);
}
.pro-steps-bar {
  background: var(--light-ink-deep);
  color: var(--light-field);
  border-radius: 20px;
  padding: 28px 32px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.step-item {
  flex: 1 1 240px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.step-item strong { font-size: 15px; }
.step-item span {
  font-size: 13px;
  opacity: 0.72;
  line-height: 1.4;
}
.step-arrow {
  opacity: 0.4;
  font-size: 20px;
}
.pro-offer-footer {
  text-align: center;
  font-size: 13px;
  color: var(--light-muted);
  margin: 0;
}
.link-btn {
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  color: var(--light-ink);
  text-decoration: underline;
  cursor: pointer;
}
.offer-backdrop {
  position: fixed;
  inset: 0;
  background: color-mix(in srgb, var(--light-ink-deep) 55%, transparent);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 999;
}
.offer-dialog {
  background: var(--light-paper);
  color: var(--light-ink);
  max-width: 600px;
  width: 100%;
  border-radius: 20px;
  padding: 28px;
}
.offer-dialog-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  gap: 12px;
}
.offer-dialog-head h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}
.close-x {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: inherit;
}
.offer-dialog-body {
  font-size: 14px;
  line-height: 1.55;
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: var(--light-muted);
}
</style>