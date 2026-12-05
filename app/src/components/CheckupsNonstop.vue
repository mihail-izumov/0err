<script setup lang="ts">
import { ChevronRight, ClipboardCheck, ListChecks } from 'lucide-vue-next'
import { computed, onBeforeUnmount, ref } from 'vue'
import { COUNTERS, TELEMETRY } from '../data/runscaleCounters.js'
import {
  CHART_H,
  MONTH_RU,
  SCORE_TICKS,
  SCORE_TOP,
  alignWeeks,
  formatInt,
  lineChart,
  nonstopFaces,
  oneDecimal,
  scoreChart,
  scoreNow,
  weekMarks,
  weekSpine,
  yAt,
} from './nonstop'

const faces = computed(() => nonstopFaces(COUNTERS.items))
const open = ref<'checkups' | 'reviews' | ''>('')
const monthId = ref('')

const checkRows = computed(() => TELEMETRY.weekly?.checkups ?? [])
const reviewRows = computed(() => TELEMETRY.weekly?.reviews ?? [])
const spine = computed(() => weekSpine(checkRows.value, reviewRows.value))
const checkWeeks = computed(() => alignWeeks(spine.value, checkRows.value))
const reviewWeeks = computed(() => alignWeeks(spine.value, reviewRows.value))
const checkWeekMax = computed(() => Math.max(...checkWeeks.value.map((r) => r.n), 1))

const scoreMonths = computed(() => (TELEMETRY.signalScores ?? []).slice(-3))
const pickedMonth = computed(() => monthId.value || scoreMonths.value[scoreMonths.value.length - 1]?.id || '')
const scoreSeries = computed(() => scoreMonths.value.find((s) => s.id === pickedMonth.value)
  ?? (TELEMETRY.signalScores ?? []).find((s) => s.id === pickedMonth.value)
  ?? { id: '', label: '', values: [] as number[] })

const outcome = computed(() => TELEMETRY.reviewOutcome)

function toggle(id: 'checkups' | 'reviews') {
  open.value = open.value === id ? '' : id
}

function useChartWidth(fallback = 280) {
  const width = ref(fallback)
  let el: Element | null = null
  let ro: ResizeObserver | null = null
  function bind(node: unknown) {
    const next = node instanceof Element ? node : null
    if (next === el) return
    ro?.disconnect()
    ro = null
    el = next
    if (!el || typeof ResizeObserver === 'undefined') return
    const measure = () => {
      const w = Math.round(el!.getBoundingClientRect().width)
      if (w > 0 && w !== width.value) width.value = w
    }
    measure()
    ro = new ResizeObserver(measure)
    ro.observe(el)
  }
  onBeforeUnmount(() => ro?.disconnect())
  return { width, bind }
}

const weekBox = useChartWidth()
const scoreBox = useChartWidth()
const reviewBox = useChartWidth()

const checkWeekChart = computed(() => lineChart(checkWeeks.value.map((r) => r.n), checkWeekMax.value, weekBox.width.value))
const checkMarks = computed(() => weekMarks(checkWeeks.value, weekBox.width.value))
const scores = computed(() => scoreChart(scoreSeries.value.values, scoreSeries.value.dates, scoreBox.width.value))
const reviewChart = computed(() => lineChart(reviewWeeks.value.map((r) => r.n), 5, reviewBox.width.value))
const reviewMarkList = computed(() => weekMarks(reviewWeeks.value, reviewBox.width.value))
const REVIEW_TICKS = [0, 1, 2, 3, 4, 5]
</script>

<template>
  <section v-if="faces" class="nonstop" aria-labelledby="nonstop-title">
    <h2 id="nonstop-title">Чекапы нон-стоп.</h2>
    <div class="tiles">
      <button
        type="button"
        class="tile"
        :class="{ 'is-open': open === 'checkups' }"
        :aria-expanded="open === 'checkups' ? 'true' : 'false'"
        aria-controls="nonstop-checkups"
        @click="toggle('checkups')"
      >
        <span class="tile-top">
          <span class="tile-name">{{ faces.checkups.title }}</span>
          <ChevronRight class="tile-go" :class="{ 'is-open': open === 'checkups' }" :size="16" :stroke-width="2" aria-hidden="true" />
        </span>
        <span class="tile-num">{{ faces.checkups.value }}</span>
        <span class="tile-foot">
          <span class="tile-ico" aria-hidden="true"><ClipboardCheck :size="14" :stroke-width="2.2" /></span>
          <span><b>{{ faces.checkups.footValue }}</b> {{ faces.checkups.footWord }}</span>
        </span>
      </button>
      <button
        type="button"
        class="tile"
        :class="{ 'is-open': open === 'reviews' }"
        :aria-expanded="open === 'reviews' ? 'true' : 'false'"
        aria-controls="nonstop-reviews"
        @click="toggle('reviews')"
      >
        <span class="tile-top">
          <span class="tile-name">{{ faces.reviews.title }}</span>
          <ChevronRight class="tile-go" :class="{ 'is-open': open === 'reviews' }" :size="16" :stroke-width="2" aria-hidden="true" />
        </span>
        <span class="tile-num">{{ faces.reviews.value }}</span>
        <span class="tile-foot">
          <span class="tile-ico" aria-hidden="true"><ListChecks :size="14" :stroke-width="2.2" /></span>
          <span><b>{{ faces.reviews.footValue }}</b> {{ faces.reviews.footWord }}</span>
        </span>
      </button>
    </div>

    <div v-if="open === 'checkups'" id="nonstop-checkups" class="panel">
      <p><b>Чекап</b> — осмотр бизнеса за день: выручка, гости, средний чек, сданы ли цифры. Каждое утро, включая выходные.</p>
      <p class="panel-next"><b>Сигнал</b> — итог чекапа, когда пора вмешаться: что случилось и что сделать сегодня, пока день можно догнать. Команда оценивает каждый сигнал от 0 до 10 — оценки на графике ниже.</p>
      <div class="block">
        <span class="kicker">Чекапы по неделям</span>
        <div class="chart">
          <svg
            v-if="checkWeekChart.n > 1"
            :ref="weekBox.bind"
            :viewBox="`0 0 ${weekBox.width.value} ${CHART_H + 14}`"
            class="plot"
            :style="{ height: `${CHART_H + 14}px` }"
            role="img"
            aria-label="Чекапы по неделям за последние три месяца"
          >
            <line
              v-for="(gx, i) in checkWeekChart.grid"
              :key="'cg' + i"
              :x1="gx" :x2="gx" :y1="yAt(checkWeekMax, checkWeekMax)" :y2="yAt(0, checkWeekMax)"
              stroke="var(--light-line)" stroke-width="1"
            />
            <line :x1="20" :x2="weekBox.width.value - 16" :y1="yAt(0, checkWeekMax)" :y2="yAt(0, checkWeekMax)" stroke="var(--light-line)" stroke-width="1" />
            <text :x="15" :y="yAt(checkWeekMax, checkWeekMax) + 3" text-anchor="end" font-size="9" fill="var(--light-quiet)">{{ checkWeekMax }}</text>
            <text :x="15" :y="yAt(0, checkWeekMax) + 3" text-anchor="end" font-size="9" fill="var(--light-quiet)">0</text>
            <polyline :points="checkWeekChart.trend" fill="none" stroke="var(--light-quiet)" stroke-width="1.5" stroke-dasharray="4 5" stroke-linecap="round" stroke-linejoin="round" />
            <polyline :points="checkWeekChart.points" fill="none" stroke="var(--light-ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            <circle v-for="d in checkWeekChart.dots" :key="'cd' + d.key" :cx="d.cx" :cy="d.cy" r="2.4" fill="var(--light-ink)" />
            <text v-for="m in checkMarks" :key="'cm' + m.key" :x="m.x" :y="CHART_H + 10" text-anchor="middle" font-size="9" fill="var(--light-quiet)">{{ m.label }}</text>
          </svg>
          <p v-else class="empty">Ряда ещё нет.</p>
        </div>
      </div>
      <div class="block">
        <div class="block-head">
          <span class="kicker">Оценки сигналов</span>
          <span class="months">
            <button
              v-for="month in scoreMonths"
              :key="month.id"
              type="button"
              :class="{ 'is-on': pickedMonth === month.id }"
              @click="monthId = month.id"
            >{{ MONTH_RU[month.id] || month.label }}</button>
          </span>
        </div>
        <div class="score">
          <div class="score-now">
            <span v-if="scoreNow(scoreSeries.values) !== null" class="score-fig">
              <span class="score-val">{{ oneDecimal(scoreNow(scoreSeries.values)) }}<span class="score-of"> /10</span></span>
              <span v-if="scores.last" class="score-when">последняя<br><span class="mono">{{ scores.last }}</span></span>
            </span>
            <span v-else class="score-val score-empty">—</span>
          </div>
          <div class="chart">
            <svg
              v-if="scores.n >= 1"
              :ref="scoreBox.bind"
              :viewBox="`0 0 ${scoreBox.width.value} ${CHART_H + 14}`"
              class="plot"
              :style="{ height: `${CHART_H + 14}px` }"
              role="img"
              :aria-label="`Оценки сигналов за ${MONTH_RU[pickedMonth] || ''} по дням, шкала от 0 до 10`"
            >
              <line
                v-for="g in scores.days"
                :key="'g' + g.d"
                :x1="g.x" :x2="g.x" :y1="yAt(10, 10, SCORE_TOP)" :y2="yAt(0, 10, SCORE_TOP)"
                stroke="var(--light-line)" stroke-width="1"
              />
              <template v-for="tk in SCORE_TICKS" :key="'t' + tk">
                <line :x1="20" :x2="scoreBox.width.value - 16" :y1="yAt(tk, 10, SCORE_TOP)" :y2="yAt(tk, 10, SCORE_TOP)" stroke="var(--light-line)" stroke-width="1" />
                <text :x="15" :y="yAt(tk, 10, SCORE_TOP) + 3" text-anchor="end" font-size="9" fill="var(--light-quiet)">{{ tk }}</text>
              </template>
              <polyline :points="scores.trend" fill="none" stroke="var(--light-quiet)" stroke-width="1.5" stroke-dasharray="4 5" stroke-linecap="round" stroke-linejoin="round" />
              <polyline :points="scores.points" fill="none" stroke="var(--light-ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              <circle v-for="d in scores.dots" :key="'d' + d.key" :cx="d.cx" :cy="d.cy" r="2.4" fill="var(--light-ink)" />
              <text v-for="d in scores.dots.filter((p) => p.label)" :key="'dv' + d.key" :x="d.cx" :y="d.cy - 7" text-anchor="middle" font-size="9" fill="var(--light-ink)">{{ oneDecimal(d.v) }}</text>
              <text v-for="g in scores.days" :key="'dd' + g.d" :x="g.x" :y="CHART_H + 10" text-anchor="middle" font-size="9" fill="var(--light-quiet)">{{ g.d }}</text>
            </svg>
            <p v-else class="empty">Оценки за {{ (MONTH_RU[pickedMonth] || '').toLowerCase() }} появятся с первым чекапом месяца.</p>
          </div>
        </div>
      </div>
    </div>

    <div v-if="open === 'reviews' && outcome" id="nonstop-reviews" class="panel">
      <p><b>Разбор</b> — встреча, на которой сигналы недели становятся задачами. У каждой — кто делает, срок и число, которое должно измениться.</p>
      <p class="panel-next">После встречи участники ставят две оценки: <b>ясность</b> — насколько понятно, что делать до следующего разбора, и <b>пользу</b> — насколько встреча помогла их делу.</p>
      <p v-if="!outcome.publish" class="note">
        Здесь встанут две оценки встречи: ясность и польза.
        Публикуются вместе, от {{ formatInt(outcome.need) }} оценок — сейчас {{ formatInt(outcome.votes) }}.
        Ясность меряется с 14 августа.
      </p>
      <div class="block">
        <span class="kicker">Разборы по неделям</span>
        <div class="chart">
          <svg
            v-if="reviewChart.n > 1"
            :ref="reviewBox.bind"
            :viewBox="`0 0 ${reviewBox.width.value} ${CHART_H + 14}`"
            class="plot"
            :style="{ height: `${CHART_H + 14}px` }"
            role="img"
            aria-label="Разборы по неделям за последние три месяца"
          >
            <line
              v-for="(gx, i) in reviewChart.grid"
              :key="'rg' + i"
              :x1="gx" :x2="gx" :y1="yAt(5, 5)" :y2="yAt(0, 5)"
              stroke="var(--light-line)" stroke-width="1"
            />
            <template v-for="tk in REVIEW_TICKS" :key="'rt' + tk">
              <line :x1="20" :x2="reviewBox.width.value - 16" :y1="yAt(tk, 5)" :y2="yAt(tk, 5)" stroke="var(--light-line)" stroke-width="1" />
              <text :x="15" :y="yAt(tk, 5) + 3" text-anchor="end" font-size="9" fill="var(--light-quiet)">{{ tk }}</text>
            </template>
            <polyline :points="reviewChart.trend" fill="none" stroke="var(--light-quiet)" stroke-width="1.5" stroke-dasharray="4 5" stroke-linecap="round" stroke-linejoin="round" />
            <polyline :points="reviewChart.points" fill="none" stroke="var(--light-ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            <circle v-for="d in reviewChart.dots" :key="'rd' + d.key" :cx="d.cx" :cy="d.cy" r="2.4" fill="var(--light-ink)" />
            <text v-for="m in reviewMarkList" :key="'rm' + m.key" :x="m.x" :y="CHART_H + 10" text-anchor="middle" font-size="9" fill="var(--light-quiet)">{{ m.label }}</text>
          </svg>
          <p v-else class="empty">Ряда ещё нет.</p>
        </div>
      </div>
      <div v-if="outcome.publish" class="block">
        <span class="kicker">После разбора</span>
        <div class="after">
          <div class="after-cell">
            <span class="score-val">{{ oneDecimal(outcome.clarity) }}<span class="score-of"> /10</span></span>
            <span>ясность — понятно,<br>что делать дальше</span>
          </div>
          <div class="after-cell">
            <span class="score-val">{{ oneDecimal(outcome.usefulness) }}<span class="score-of"> /10</span></span>
            <span>польза — помогло бизнесу<br>уже сегодня</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.nonstop {
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 48px 16px 88px;
  box-sizing: border-box;
  color: var(--light-ink);
}
.nonstop h2 {
  margin: 0 0 26px;
  text-align: center;
  font-size: clamp(32px, 8vw, 44px);
  font-weight: 700;
  line-height: 1.04;
  letter-spacing: -0.03em;
}
.tiles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.tile {
  display: flex;
  min-height: 9rem;
  flex-direction: column;
  gap: 8px;
  padding: 14px;
  width: 100%;
  border: 1px solid var(--light-line);
  border-radius: 16px;
  background: var(--light-paper);
  color: var(--light-ink);
  text-align: left;
  font: inherit;
  cursor: pointer;
}
.tile.is-open {
  border-color: transparent;
  background: var(--light-ink);
  color: var(--light-on-ink);
}
.tile-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.tile-name {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--light-quiet);
}
.tile.is-open .tile-name,
.tile.is-open .tile-go,
.tile.is-open .tile-foot { color: var(--light-on-ink-soft); }
.tile-go { color: var(--light-quiet); flex: none; transition: transform 0.2s; }
.tile-go.is-open { transform: rotate(90deg); }
.tile-num {
  margin-top: 4px;
  font-size: 32px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.tile.is-open .tile-num,
.tile.is-open .tile-foot b { color: var(--light-on-ink); }
.tile-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
  min-height: 24px;
  font-size: 12px;
  color: var(--light-muted);
}
.tile-foot b {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--light-ink);
}
.tile-ico {
  display: flex;
  width: 24px;
  height: 24px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: var(--light-plate);
  color: var(--light-ink);
}
.tile.is-open .tile-ico {
  background: color-mix(in srgb, var(--light-field) 16%, transparent);
  color: var(--light-on-ink);
}
.panel {
  margin-top: 8px;
  padding: 16px;
  border-radius: 16px;
  background: var(--light-plate);
  color: var(--light-muted);
  font-size: 13px;
  line-height: 1.45;
}
.panel p { margin: 0; }
.panel b { color: var(--light-ink); font-weight: 600; }
.panel-next {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--light-line);
}
.note {
  margin-top: 8px;
  padding: 12px;
  border-radius: 12px;
  background: var(--light-paper);
  color: var(--light-quiet);
  font-size: 12px;
  line-height: 1.35;
}
.block { margin-top: 16px; }
.block-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.kicker {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--light-quiet);
}
.months {
  display: inline-flex;
  padding: 2px;
  border-radius: 8px;
  background: var(--light-paper);
}
.months button {
  min-height: 28px;
  padding: 0 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--light-quiet);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.months button.is-on {
  background: var(--light-plate);
  color: var(--light-ink);
  font-weight: 600;
}
.chart {
  position: relative;
  min-height: 6.5rem;
  margin-top: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--light-paper);
}
.plot {
  display: block;
  width: 100%;
  font-family: 'CHC-IBM-Plex-Mono', monospace;
  font-variant-numeric: tabular-nums;
}
.empty {
  display: flex;
  height: 100%;
  min-height: 5.5rem;
  align-items: center;
  justify-content: center;
  margin: 0;
  text-align: center;
  font-size: 12px;
  line-height: 1.35;
  color: var(--light-quiet);
}
.score {
  display: grid;
  grid-template-columns: 5.5rem 1fr;
  gap: 8px;
  margin-top: 8px;
}
.score .chart { margin-top: 0; }
.score-now,
.after-cell {
  display: flex;
  min-height: 6.5rem;
  flex-direction: column;
  justify-content: flex-start;
  gap: 6px;
  padding: 12px;
  border-radius: 12px;
  background: var(--light-paper);
}
.score-now { align-items: center; justify-content: center; }
.score-fig { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.score-val {
  font-size: 28px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  color: var(--light-ink);
}
.score-of { font-size: 14px; font-weight: 500; color: var(--light-quiet); }
.score-empty { color: var(--light-quiet); }
.score-when {
  text-align: center;
  font-size: 11px;
  line-height: 1.25;
  color: var(--light-quiet);
}
.mono { font-family: 'CHC-IBM-Plex-Mono', monospace; }
.after {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 8px;
}
.after-cell { font-size: 12px; line-height: 1.35; color: var(--light-muted); }
</style>
