<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { ExternalLink, Mail } from 'lucide-vue-next'
import { RouterLink, useRoute } from 'vue-router'
import { buildDynamicPartner, IZUMOV, telegramUserpic, type InvitePartner } from '../invite/content'
import { readPartner } from '../invite/partner'
import DotGridArrow from '../components/DotGridArrow.vue'
import InviteSheet from '../invite/InviteSheet.vue'
import { scrollToAnchor } from '../invite/scroll-to-anchor'
import { MAIL } from '../apply/intake/model'

const route = useRoute()
const showInviteWelcome = computed(() => route.hash !== '#generator')

const proSteps = [
  {
    title: '1. Делитесь ссылкой',
    text: 'Размещаете инвайт в соцсетях или отправляете владельцам бизнеса напрямую.',
  },
  {
    title: '2. Проводим чекап',
    text: 'Подключаем коннекторы Ранскеил, проверяем цифры и видим юнит-экономику в системе.',
  },
  {
    title: '3. Выплата и M&A',
    text: 'До 50% за чекап и до 15% от комиссии при сделке по мультиссылке.',
  },
] as const

const fullName = ref('')
const tgUsername = ref('')
const copiedLink = ref(false)
const copiedPost = ref(false)
const invitePartner = shallowRef<InvitePartner>(IZUMOV)
const previewPartner = ref<InvitePartner | null>(null)
const maTipOpen = ref(false)

const cleanTg = computed(() => tgUsername.value.trim().replace(/^@+/, ''))
const linkReady = computed(() => Boolean(fullName.value.trim() || cleanTg.value))
const displayName = computed(() => fullName.value.trim() || 'Павел')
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
  `О чём говорят цифры? Как принять точное и быстрое решение? Контроль над риском — это цифра, которой веришь, и быстрый ответ, который приходит вовремя.\n\nТеперь я провожу разборы и подготовку компаний к сделкам в системе «Честной цифры». Подключаем коннекторы, делаем глубокие чекапы и собираем живую мультиссылку для покупателей.\n\nПроверить цифры можно по моему персональному инвайту:\n${generatedUrl.value}`,
)

const telegramShareUrl = computed(
  () =>
    `https://t.me/share/url?url=${encodeURIComponent(generatedUrl.value)}&text=${encodeURIComponent(
      `Проверим цифры бизнеса по стандарту «Честной цифры» — ${firstName.value} из Честной цифры`,
    )}`,
)

const previewAvatar = computed(() => telegramUserpic(cleanTg.value || 'motorin'))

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
  previewPartner.value = buildDynamicPartner(displayName.value, cleanTg.value || 'motorin')
}

function openFounderModal() {
  previewPartner.value = IZUMOV
}

function scrollToGenerator() {
  void scrollToAnchor('generator')
}

function onMaTipBlur(event: FocusEvent) {
  const wrap = event.currentTarget as HTMLElement | null
  const next = event.relatedTarget as Node | null
  if (wrap && next && wrap.contains(next)) return
  maTipOpen.value = false
}

onMounted(() => {
  document.title = 'Аналитикам — Честная цифра'
  invitePartner.value = readPartner() ?? IZUMOV
  if (route.hash === '#generator') void scrollToAnchor('generator')
})

watch(
  () => route.hash,
  (hash) => {
    if (hash === '#generator') void scrollToAnchor('generator')
  },
)
</script>

<template>
  <div class="pro-page">
    <main class="pro-container">
      <section class="pro-hero">
        <h1 class="pro-h1">Аналитика может больше.</h1>
        <p class="pro-lead">
          Точная и быстрая аналитика Честной цифры каждый день становится стандартом рынка благодаря
          <a
            class="pro-lead-link"
            href="https://runscale.ru/"
            target="_blank"
            rel="noopener noreferrer"
          >технологиям Ранскеил</a>.
          Ваша экспертиза + Честная цифра = получать больше на сопровождении
          <span
            class="pro-tip-wrap"
            :class="{ open: maTipOpen }"
            @blur="onMaTipBlur"
          >
            <button
              type="button"
              class="pro-tip-trigger"
              :aria-expanded="maTipOpen"
              aria-describedby="pro-ma-tip"
              @click="maTipOpen = !maTipOpen"
            >
              сделок M&amp;A
            </button>
            <span id="pro-ma-tip" class="pro-tip-body" role="tooltip">
              Сделки по купле-продаже бизнеса. Вы помогаете оценить компанию перед покупкой или продажей
              и получаете процент с закрытой сделки.
            </span>
          </span>
          с полной поддержкой нашего бэк-офиса.
        </p>
        <div class="pro-hero-actions">
          <button type="button" class="btn-primary" @click="scrollToGenerator">
            Получить ссылку партнёра
          </button>
          <button type="button" class="btn-secondary" @click="openFounderModal">
            Привет от Михаила
          </button>
        </div>
      </section>

      <section class="pro-metrics">
        <article class="metric-card">
          <div class="metric-value">2.75+ млн ₽</div>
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
          <h2>
            Вы отвечаете за суть.
            <br>
            Мы берём на себя всё остальное.
          </h2>
          <p>
            Сегодня отчёты и дашборды стали никому не нужны. Каждый — сам себе аналитик. Мы видим в этом
            большой вызов и возможность для профессионалов проявить экспертизу и получить свою часть пирога.
            Мы — рядом:
          </p>
        </div>
        <div class="system-grid">
          <article class="system-col">
            <span class="col-tag">Технологии Ранскеил</span>
            <h3>Отлаженные процессы</h3>
            <p>
              Забираем данные из учётных систем, работаем в системе Ранскеил Фокус по отлаженным шаблонам
              и гарантируем скорость и точность каждой цифры без рутины.
            </p>
          </article>
          <article class="system-col">
            <span class="col-tag">Бэк-офис под ключ</span>
            <h3>Вместе с командой</h3>
            <p>
              Личный проект-менеджер ведёт всё от и до, следит за сроками и берёт на себя общение с клиентами,
              инженеры строят автоматизации под задачи день в день, команда маркетологов превращает тонны
              файлов в готовый продукт.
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
          <div class="pro-badge gen-badge">БЫСТРЫЙ СТАРТ БЕЗ СОБЕСЕДОВАНИЙ</div>
          <h2>Инвайт для ваших клиентов</h2>
          <p>
            Введите имя и Telegram — система подтянет фото из профиля и соберёт персональное окно
            приветствия для клиентов.
          </p>
        </div>
        <div class="gen-layout">
          <div class="gen-form">
            <label class="field-label">
              Имя
              <input v-model="fullName" class="field-input" type="text" autocomplete="given-name" placeholder="Павел" />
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
                <div class="mini-sub">Статус профессионала</div>
              </div>
              <button type="button" class="btn-outline-sm" @click="openPartnerPreview">
                Тест инвайта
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
              <div class="output-label">Готовый пост для Telegram-канала или личного сообщения</div>
              <textarea class="output-textarea" :value="generatedPostText" rows="8" readonly />
              <button type="button" class="btn-outline-sm" @click="copyText(generatedPostText, 'post')">
                {{ copiedPost ? 'Текст скопирован ✓' : 'Скопировать текст поста' }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section class="pro-steps-bar" aria-label="Как это работает">
        <template v-for="(step, index) in proSteps" :key="step.title">
          <div class="step-item">
            <strong>{{ step.title }}</strong>
            <span>{{ step.text }}</span>
          </div>
          <DotGridArrow
            v-if="index < proSteps.length - 1"
            class="step-arrow step-arrow--h"
            dir="right"
          />
          <DotGridArrow
            v-if="index < proSteps.length - 1"
            class="step-arrow step-arrow--v"
            dir="down"
          />
        </template>
      </section>

      <div class="pro-offer-footer-wrap">
        <p class="pro-offer-footer">
          Генерируя ссылку и передавая проекты в «Честная цифра», вы присоединяетесь к партнёрской программе.
          <RouterLink
            class="link-btn link-btn--inline"
            to="/legal/partner-offer"
            target="_blank"
            rel="noopener noreferrer"
          >
            Публичная агентская оферта
          </RouterLink>
        </p>
        <p class="pro-offer-footer pro-offer-contact-text">
          Связь:
          <a class="link-btn" :href="`mailto:${MAIL}`">{{ MAIL }}</a>
        </p>
        <RouterLink
          class="pro-offer-btn"
          to="/legal/partner-offer"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Публичная агентская оферта</span>
          <ExternalLink :size="20" :stroke-width="2" class="pro-offer-btn-icon" aria-hidden="true" />
        </RouterLink>
        <a class="pro-offer-btn pro-offer-contact-btn" :href="`mailto:${MAIL}`">
          <span>Связь: {{ MAIL }}</span>
          <Mail :size="20" :stroke-width="2" class="pro-offer-btn-icon" aria-hidden="true" />
        </a>
      </div>
    </main>

    <InviteSheet :partner="invitePartner" :welcome="showInviteWelcome" />

    <InviteSheet
      v-if="previewPartner"
      :partner="previewPartner"
      preview
      @close="previewPartner = null"
    />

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
.pro-lead-link {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.pro-lead-link:hover {
  color: var(--light-ink);
}
.pro-tip-wrap {
  position: relative;
  display: inline;
}
.pro-tip-trigger {
  display: inline;
  margin: 0;
  padding: 0.06em 0.38em;
  border: 0;
  border-radius: 5px;
  background: var(--light-plate);
  color: var(--light-ink);
  font: inherit;
  font-weight: 600;
  line-height: inherit;
  cursor: help;
  vertical-align: baseline;
  text-decoration: underline;
  text-decoration-style: dotted;
  text-underline-offset: 3px;
}
.pro-tip-body {
  position: absolute;
  left: 50%;
  bottom: calc(100% + 10px);
  z-index: 30;
  width: min(292px, calc(100dvw - 48px));
  transform: translateX(-50%);
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--light-ink-deep);
  color: var(--light-on-ink);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.45;
  text-align: left;
  box-shadow: 0 10px 28px var(--light-key-shadow);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.15s ease, visibility 0.15s ease;
}
.pro-tip-wrap.open .pro-tip-body,
.pro-tip-wrap:focus-within .pro-tip-body,
.pro-tip-wrap:hover .pro-tip-body {
  opacity: 1;
  visibility: visible;
}
@media (max-width: 520px) {
  .pro-tip-body {
    left: 0;
    transform: none;
  }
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
  max-width: 100%;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--light-ink);
  margin: 0 0 12px;
  padding: 5px 10px;
  border-radius: 6px;
  background: var(--light-plate);
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}
.gen-head .gen-badge {
  display: block;
  padding: 0;
  margin: 0 0 10px;
  background: transparent;
  border-radius: 0;
  color: var(--light-quiet);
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
  scroll-margin-top: 96px;
  background: var(--light-field);
  border-radius: 24px;
  padding: 28px 36px 36px;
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
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-weight: 500;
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
  object-fit: contain;
  object-position: center center;
  background: var(--light-track);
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
  font-size: 14px;
  line-height: 1.5;
  resize: vertical;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-weight: 500;
  color: inherit;
  background: var(--light-field);
}
.pro-steps-bar {
  background: var(--light-ink-deep);
  color: var(--light-field);
  border-radius: 20px;
  padding: 28px 32px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: start;
  gap: 12px 22px;
}
.step-item {
  min-width: 0;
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
  align-self: center;
  justify-self: center;
  color: var(--light-tick);
  opacity: 0.9;
}
.step-arrow--v {
  display: none;
}
@media (max-width: 720px) {
  .pro-hero-actions,
  .output-actions {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  .pro-hero-actions .btn-primary,
  .pro-hero-actions .btn-secondary,
  .output-actions .btn-primary,
  .output-actions .btn-secondary {
    width: 100%;
    box-sizing: border-box;
  }
  .pro-steps-bar {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .step-arrow--h {
    display: none;
  }
  .step-arrow--v {
    display: block;
  }
}
.pro-offer-footer-wrap {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pro-offer-footer {
  text-align: center;
  font-size: 13px;
  line-height: 1.45;
  color: var(--light-muted);
  margin: 0;
}
.link-btn {
  display: inline;
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  color: var(--light-ink);
  text-decoration: underline;
  cursor: pointer;
}
.pro-offer-btn {
  display: none;
  box-sizing: border-box;
  width: 100%;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 20px;
  border: 1.5px solid var(--light-line);
  border-radius: 12px;
  background: var(--light-paper);
  color: var(--light-ink);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.25;
  text-decoration: none;
}
.pro-offer-btn-icon {
  flex: none;
  width: 20px;
  height: 20px;
}
.pro-offer-contact-btn {
  display: none;
}
@media (max-width: 720px) {
  .link-btn--inline {
    display: none;
  }
  .pro-offer-contact-text {
    display: none;
  }
  .pro-offer-btn {
    display: inline-flex;
  }
  .pro-offer-contact-btn {
    display: inline-flex;
  }
}
</style>