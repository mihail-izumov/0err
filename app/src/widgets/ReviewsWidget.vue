<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'

// --- НАСТРОЙКИ АНИМАЦИИ ---
const ROTATION_INTERVAL_MS = 7000 // Общее время цикла (показ + анимация)
const FADE_DURATION_MS = 1000   // Длительность анимации (исчезновение/появление)
// -------------------------

const establishment = {
  name: 'Корж',
  totalReviews: '4,520',
  branches: [
    { address: 'Куйбышева, 103', gisUrl: 'https://2gis.ru/samara/firm/70000001100403006', yandexUrl: 'https://yandex.ru/maps/org/korzh/217541675197/' },
    { address: 'Революционная, 101В, к1', gisUrl: 'https://2gis.ru/samara/firm/70000001079219341', yandexUrl: 'https://yandex.ru/maps/org/korzh/53721116858/' },
    { address: '9 просека 5-я малая линия, 3б', gisUrl: 'https://2gis.ru/samara/firm/70000001074923618', yandexUrl: 'https://yandex.ru/maps/51/samara/house/9_ya_proseka_5_ya_malaya_liniya_3b/YUkYdw5hQUAAQFtpfX52dXVgZw==/' },
    { address: 'Льва Толстого, 30Б', gisUrl: 'https://2gis.ru/samara/firm/70000001052357057', yandexUrl: 'https://yandex.ru/maps/org/korzh/39953057475/' },
    { address: 'Самарская, 270', gisUrl: 'https://2gis.ru/samara/firm/70000001043471927', yandexUrl: 'https://yandex.ru/maps/org/korzh/58375020263/' },
    { address: 'Дачная, 2к2', gisUrl: 'https://2gis.ru/samara/firm/70000001045453045', yandexUrl: 'https://yandex.ru/maps/51/samara/house/dachnaya_ulitsa_2k2/YUkYdwNhSEcOQFtpfX5xcHpkZQ==/' },
    { address: 'Ульяновская, 19', gisUrl: 'https://2gis.ru/samara/firm/70000001033411071', yandexUrl: 'https://yandex.ru/maps/51/samara/chain/korz/23062014558/' },
    { address: 'Ново-Садовая, 106б', gisUrl: 'https://2gis.ru/samara/firm/70000001027391770', yandexUrl: 'https://yandex.ru/maps/org/korzh/95875749858/' }
  ],
  status: 'Лидер 👑',
  index: 98,
}
const showBranchList = ref(false)
const emit = defineEmits(['close'])
const widgetContentRef = ref(null)

const getRandomService = () => Math.random() < 0.5 ? 'gis' : 'yandex'
const goToReviews = (branch) => {
  const service = getRandomService()
  const url = service === 'gis' ? branch.gisUrl : branch.yandexUrl
  window.open(url, '_blank')
}

const createTicket = () => {
  emit('close')
  window.location.href = '/brew/overview'
}

const rotatingQuestions = [
  "\"Что почувствовали в эту минуту?\"",
  "\"Что вызвало улыбку или напряжение?\"",
  "\"Какой момент хотелось бы изменить?\"",
  "\"Что дало ощущение уюта/суеты?\"",
  "\"Одно слово, которое осталось после визита?\""
]
const currentQuestionIndex = ref(0)
const showText = ref(true)
let intervalId = null

const cycleText = () => {
  showText.value = false
  setTimeout(() => {
    currentQuestionIndex.value = (currentQuestionIndex.value + 1) % rotatingQuestions.length
    showText.value = true
  }, FADE_DURATION_MS)
}

onMounted(() => {
  intervalId = setInterval(cycleText, ROTATION_INTERVAL_MS)
})

onUnmounted(() => {
  clearInterval(intervalId)
})

watch(showBranchList, (newValue) => {
  if (newValue) {
    nextTick(() => {
      widgetContentRef.value.scrollTo({ top: 0, behavior: 'smooth' })
    })
  }
})
</script>

<template>
  <div class="reviews-widget-content" ref="widgetContentRef">
    <!-- Первый экран -->
    <div v-if="!showBranchList">
      <div class="widget-header">
        <div>
          <h2 class="header-title">Где Начинается Ваша Кофейня</h2>
          <p class="header-subtitle">Поделитесь и наблюдайте за ростом вашей любимой кофейни в реальном времени</p>
        </div>
        <button @click="$emit('close')" class="internal-close-btn close-btn" aria-label="Закрыть окно">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 6L6 18"/><path d="M6 6L18 18"/>
          </svg>
        </button>
      </div>
      <div class="main-card">
        <div class="establishment-header">
          <h3 class="cafe-name">{{ establishment.name }}</h3>
          <div class="status-badge">{{ establishment.status }}</div>
        </div>
        
        <div class="stats-grid">
          <div class="stat-card branches-card">
            <div class="stat-content">
              <div class="stat-left-group">
                <div class="stat-icon">☕</div>
                <div class="stat-value">{{ establishment.branches.length }}</div>
              </div>
              <div class="stat-label">Кофейни</div>
            </div>
          </div>
          
          <div class="stat-card index-card">
            <div class="stat-content">
              <div class="stat-left-group">
                <div class="stat-icon">⚡</div>
                <div class="stat-value">{{ establishment.index }}</div>
              </div>
              <div class="stat-label">Индекс роста</div>
            </div>
          </div>
          
          <div class="stat-card reviews-card">
            <div class="stat-content">
              <div class="stat-left-group">
                <div class="stat-icon">📡</div>
                <div class="stat-value">{{ establishment.totalReviews }}</div>
              </div>
              <div class="stat-label">Отзывы</div>
            </div>
          </div>
        </div>
        
        <!-- ПУЛЬТ УПРАВЛЕНИЯ -->
        <div class="control-panel">
          <div class="control-panel-header">
            <a href="/brew/overview" target="_blank" class="info-link" aria-label="Подробнее">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
              </svg>
            </a>
            <span class="static-prompt">Поделитесь:</span>
            <div class="rotating-text-container">
              <span :class="['rotating-text', { 'show': showText }]">{{ rotatingQuestions[currentQuestionIndex] }}</span>
            </div>
          </div>
          <div class="button-container">
            <button @click="createTicket" class="action-button ticket-button">
              Сообщить о проблеме
            </button>
            <button @click="showBranchList = true" class="action-button review-button">
              Мне понравилось
              <svg class="button-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="m9 18 6-6-6-6"/>
              </svg>
            </button>
          </div>
        </div>

      </div>
    </div>
    
    <!-- Второй экран -->
    <div v-else>
      <div class="branches-header">
        <button @click="showBranchList = false" class="internal-close-btn back-btn" aria-label="Вернуться назад">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>
          </svg>
        </button>
        <h2 class="branches-title">{{ establishment.name }}</h2>
        <div style="width: 44px;"></div>
      </div>
      <div class="branches-content">
        <p class="branches-subtitle">💡 Вы будете автоматически перенаправлены на 2ГИС или Яндекс.Карты</p>
        <div class="branches-list">
          <button v-for="(branch, index) in establishment.branches" :key="index" @click="goToReviews(branch)" class="branch-item">
            <div class="branch-info">
              <div class="branch-number">{{ index + 1 }}</div>
              <div class="branch-address">{{ branch.address }}</div>
            </div>
            <div class="branch-action">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="m9 18 6-6-6-6"/>
              </svg>
            </div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Все стили до кнопок остаются неизменными */
.reviews-widget-content { padding: 32px; max-height: calc(100vh - 80px); overflow-y: auto; scroll-behavior: smooth; }
.widget-header, .branches-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.header-title, .branches-title { margin: 0; color: var(--dark-ink); font-size: 26px; font-weight: 700; line-height: 1.2; text-align: left; flex-grow: 1; }
.header-subtitle { margin-top: 8px; font-size: 15px; color: var(--vp-c-text-2); }
.branches-header { padding-bottom: 20px; border-bottom: 2px solid var(--vp-c-border); }
.branches-title { text-align: center; }
.internal-close-btn { background: var(--vp-c-bg-mute); border: 2px solid var(--vp-c-border); border-radius: 50%; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--vp-c-text-2); transition: all 0.3s ease; flex-shrink: 0; }
.close-btn:hover { background: var(--light-ink); border-color: var(--light-muted); color: var(--dark-ink); transform: rotate(90deg); }
.back-btn:hover { background: var(--vp-c-bg-soft); border-color: var(--vp-c-text-2); color: var(--dark-ink); }
.main-card { background: var(--vp-c-bg-soft); border-radius: 20px; padding: 24px; }
.establishment-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.cafe-name { margin: 0; color: var(--dark-ink); font-size: 24px; font-weight: 600; }
.status-badge { background: color-mix(in srgb, var(--dark-lime) 10%, transparent); color: color-mix(in srgb, var(--dark-ink) 70%, transparent); border: 1px solid color-mix(in srgb, var(--dark-ink) 10%, transparent); padding: 6px 16px; border-radius: 20px; font-size: 12px; font-weight: 700; white-space: nowrap; box-shadow: none; text-transform: uppercase; letter-spacing: 0.5px; }
.stats-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }
.stat-card { position: relative; border-radius: 22px; transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1); overflow: hidden; background: var(--vp-c-bg-soft); }
.stat-card:hover { transform: translateY(-8px); }
.stat-card { border: 1px solid var(--dark-hairline); }
.branches-card { border-color: var(--light-quiet); }
.index-card { border-color: var(--dark-lime); }
.reviews-card { border-color: var(--light-plate); }
.stat-content { background: var(--dark-card); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; height: 100%; text-align: center; box-shadow: none; transition: all 0.5s cubic-bezier(0.2, 0.8, 0.2, 1); position: relative; z-index: 2; }
.stat-card:hover .stat-content { background: var(--dark-card); box-shadow: none; }
.stat-icon, .stat-value, .stat-label { transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1); }
.stat-icon { font-size: 28px; opacity: 0.8; height: 32px; }
.stat-card:hover .stat-icon { transform: scale(1.2); }
.stat-value { font-family: 'Inter', sans-serif; font-size: 3.2rem; font-weight: 600; line-height: 1; color: var(--dark-ink); margin: 12px 0; }
.stat-card:hover .stat-value { transform: scale(1.15); }
.stat-label { font-size: 11px; font-weight: 500; color: color-mix(in srgb, var(--dark-ink) 70%, transparent); text-transform: uppercase; letter-spacing: 0.1em; }
.stat-card:hover .stat-label { transform: scale(1.05); }

/* ПУЛЬТ УПРАВЛЕНИЯ */
.control-panel { margin-top: 24px; }
.control-panel-header { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; padding: 0 8px; font-size: 14px; font-weight: 600; }
.info-link { color: color-mix(in srgb, var(--dark-ink) 50%, transparent); display: flex; align-items: center; transition: color 0.3s ease; flex-shrink: 0; }
.info-link:hover { color: var(--dark-ink); }
.static-prompt { color: var(--dark-ink); margin-right: 8px; flex-shrink: 0; }
.rotating-text-container { flex-grow: 1; text-align: left; color: color-mix(in srgb, var(--dark-ink) 70%, transparent); min-height: 36px; display: flex; align-items: center;}
.rotating-text { transition: opacity 0.5s ease-in-out; line-height: 1.2; }
.rotating-text:not(.show) { opacity: 0; }
.button-container { display: flex; gap: 6px; background-color: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 20px; padding: 6px; }
.action-button { flex: 1; padding: 14px 20px; border-radius: 16px; border: none; font-size: 16px; font-weight: 700; cursor: pointer; transition: all 0.3s ease; display: flex; align-items: center; justify-content: center; gap: 8px; }
.ticket-button { background: color-mix(in srgb, var(--light-ink-hover) 80%, transparent); color: color-mix(in srgb, var(--dark-ink) 90%, transparent); }
.ticket-button:hover { background: color-mix(in srgb, var(--dark-card-line) 90%, transparent); color: var(--dark-ink); transform: translateY(-2px); }
.review-button { background: var(--light-plate); color: var(--dark-lime-ink); box-shadow: none; }
.review-button:hover { transform: translateY(-2px); box-shadow: none; }
.button-icon { transition: transform 0.3s ease; }
.review-button:hover .button-icon { transform: translateX(4px); }

/* Стили списка филиалов */
.branches-content { flex-grow: 1; }
.branches-subtitle { margin: 0 0 16px 0; font-size: 16px; color: var(--vp-c-text-2); }
.branches-list { padding: 0; }
.branch-item { display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 18px; margin-bottom: 12px; background: var(--vp-c-bg-soft); border: 2px solid var(--vp-c-border); border-radius: 16px; cursor: pointer; transition: all 0.3s ease; text-align: left; }
.branch-item:hover { background: color-mix(in srgb, var(--light-plate) 10%, transparent); border-color: var(--light-plate); box-shadow: none; transform: translateX(4px); }
.branch-info { display: flex; align-items: center; gap: 16px; flex: 1; overflow: hidden; }
.branch-number { background: var(--light-plate); color: var(--dark-lime-ink); width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; flex-shrink: 0; transition: all 0.3s ease; box-shadow: none; }
.branch-item:hover .branch-number { box-shadow: none; }
.branch-address { font-weight: 600; font-size: 16px; color: var(--vp-c-text-1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.branch-action { color: var(--light-plate); transition: transform 0.3s ease; margin-left: 12px; }
.branch-item:hover .branch-action { transform: translateX(4px); }

/* Адаптивность */
@media (max-width: 768px) {
  .reviews-widget-content { padding: 24px; }
  .main-card { padding: 16px; }
  .stats-grid { grid-template-columns: 1fr; gap: 12px; }
  .stat-card { display: flex; flex-direction: row; align-items: center; border-radius: 16px; transition: none; }
  .stat-card:hover { transform: none; }
  .stat-content { flex-direction: row; justify-content: space-between; align-items: center; padding: 12px 16px; width: 100%; background: none !important; box-shadow: none !important; }
  .stat-left-group { display: flex; align-items: center; gap: 16px; }
  .stat-icon { font-size: 28px; line-height: 1; display: flex; align-items: center; }
  .stat-value { font-size: 2rem; font-weight: 600; margin: 0; }
  .stat-label { font-size: 16px; font-weight: 500; color: color-mix(in srgb, var(--dark-ink) 90%, transparent); text-transform: uppercase; letter-spacing: 0.05em; }
  .button-container { flex-direction: column; gap: 8px; }
  .action-button:hover { transform: none; } /* Убираем hover-эффект на мобильных */
}
@media (max-width: 480px) {
  .reviews-widget-content { padding: 20px; }
  .header-title { font-size: 22px; text-align: left; }
  .header-subtitle { font-size: 14px; }
  .branches-title { font-size: 22px; text-align: center;}
  .branches-subtitle { font-size: 14px; }
  .cafe-name { font-size: 20px; }
  .status-badge { padding: 4px 12px; font-size: 10px; }
}
</style>
