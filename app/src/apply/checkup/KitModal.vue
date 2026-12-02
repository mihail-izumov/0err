<script setup lang="ts">
// @ts-nocheck
// KitModal.vue — «Комплектация» тест-драйва на странице «Чекап» (UL-19, UD-155). Его слово 13.10.2026, 18:47, п. 19:
// «что входит в петлю убрать из слайда и разгрузить его и добавить ссылку на модалку комплектации из /join, чтобы там
// было всё по тест-драйву на неделю, и там ссылка на https://ultra.stage.runscale.ru/ (пока так), чтобы сравнить планы
// (открыть в новом окне)».
//
// Копия мега-модалки «Комплектация» `/join` (`fokus/FokusApp.vue`, блок `modal === 'kit'`, UD-118…UD-135): слева
// модель петли и меню частей группами, справа выбранная часть и карточки «что внутри». Данные — те же
// (`fokus/content.ts`: `KIT`, `kitGroups`, `KIT_COUNT`, `CHECK_NAME`, `LOOPS`; значки — `fokus/kitIcons.ts`): второго
// списка частей нет (gderost Н-44). Отличия от оригинала названы: модель одна — та, что куплена; карточки-действия
// `/join` (выбор рынка, факт роста) здесь читаются карточками — выбор сделан при покупке; «Доводим до результата» —
// плашкой без перехода; внизу меню — «Сравнить планы» ссылкой на главную в новом окне. Версия 7 «Чекапа» (вопрос 2 серии
// 15.10): сверху правой части — три строки сервиса с первого экрана `/join` (`DRIVE.lines`), их на первом экране «Чекапа»
// больше нет; на `/join` этой вставки нет. Разметка и стили `kt-…` —
// копией правил `/join` (стиль там `scoped`); меняется там — переносится сюда.
import { computed, ref, watch } from 'vue'
import { ChevronRight, Columns3 } from 'lucide-vue-next'
import Modal from '../fokus/Modal.vue'
import Instr from '../fokus/Instr.vue'
import Tx from '../fokus/Tx.vue'
import KitSign from '../fokus/KitSign.vue'
import DutySign from '../fokus/DutySign.vue'
import LoopFigure from '../fokus/LoopFigure.vue'
import TrackPlan from '../carousel/products/TrackPlan.vue'
import HeroArt from '../fokus/HeroArt.vue'
import { CARD_ICON, KIT_ICON } from '../fokus/kitIcons'
import { CHECK_NAME, CONFIG, KIT, KIT_COUNT, LOOPS, byLoop, kitGroups, type KitId, type LoopId } from '../fokus/content'
import { keep } from '../text'

type Line = { icon: 'loop' | 'app' | 'start'; title: string; text: string }
const props = withDefaults(defineProps<{ open: boolean; loop?: LoopId; price: string; compareHref: string; lines?: ReadonlyArray<Line> }>(), { loop: 'f1', lines: () => [] })
const emit = defineEmits<{ (e: 'close'): void }>()

const groups = computed(() => kitGroups(props.loop))
const part = ref<KitId>('checkup')
watch(() => props.open, (v) => { if (v) part.value = groups.value[0]?.parts[0] || 'checkup' })
const kitName = (k: KitId) => (k === 'checkup' ? CHECK_NAME[LOOPS[props.loop].check] : KIT[k].name)
const view = (k: KitId) => ({
  icon: KIT_ICON[k],
  name: kitName(k),
  line: KIT[k].lines[props.loop],
  more: byLoop(KIT[k].more, props.loop),
  n: KIT_COUNT[props.loop][k],
  ch: k === 'checkup' ? LOOPS[props.loop].check : undefined,
  cards: byLoop(KIT[k].cards, props.loop),
})
const pv = computed(() => view(part.value))
const model = computed(() => LOOPS[props.loop])
</script>

<template>
  <Modal :open="open" :title="CONFIG.kit" wide @close="emit('close')">
    <div class="kt">
      <aside class="kt-nav" :aria-label="CONFIG.kitParts">
        <div class="kt-model">
          <LoopFigure :id="loop" size="sm" />
          <span><b><Tx :t="'Ранскеил ' + model.model" /></b><small>{{ price }} {{ model.per }}</small></span>
          <div class="kt-model-instr"><Instr v-for="s in model.specs" :key="s.l" :value="s.n" :label="s.l" size="xs" /></div>
        </div>
        <div class="kt-list" role="tablist" :aria-label="CONFIG.kitParts">
          <template v-for="g in groups" :key="g.name">
            <p class="kt-nav-h">{{ g.name }}</p>
            <button v-for="k in g.parts" :key="k" type="button" role="tab" :aria-selected="part === k" :class="{ on: part === k }" @click="part = k">
              <span class="kt-list-ic"><component :is="view(k).icon" :size="18" :stroke-width="1.75" aria-hidden="true" /></span>
              <span>{{ view(k).name }}<Instr v-if="view(k).ch" :value="view(k).ch!" size="tx" class="kt-ch" /><small v-if="view(k).n" class="fk-count">{{ view(k).n }}</small></span>
              <ChevronRight :size="16" aria-hidden="true" />
            </button>
          </template>
        </div>
        <div class="fk-mp-row kt-still">
          <span class="fk-mp-ic" aria-hidden="true"><DutySign :size="20" :stroke-width="1.75" /></span>
          <span class="fk-mp-t"><span class="fk-mp-tag">{{ CONFIG.included }}</span><b>{{ CONFIG.duty }}</b><small>{{ CONFIG.dutyLine }}</small></span>
        </div>
        <a class="kt-cmp" :href="compareHref" target="_blank" rel="noopener"><Columns3 :size="18" :stroke-width="1.75" aria-hidden="true" />{{ CONFIG.compare }}<ChevronRight :size="16" aria-hidden="true" /></a>
      </aside>
      <div class="kt-main">
        <ul v-if="lines.length" class="kt-drive">
          <li v-for="l in lines" :key="l.title">
            <span class="kt-drive-art" aria-hidden="true"><HeroArt :kind="l.icon" /></span>
            <span class="kt-drive-t"><b>{{ l.title }}</b><small>{{ keep(l.text) }}</small></span>
          </li>
        </ul>
        <article class="kt-hero" role="tabpanel">
          <div class="kt-hero-top">
            <span class="kt-ic" aria-hidden="true"><component :is="pv.icon" :size="32" :stroke-width="1.75" /></span>
            <span class="kt-hero-t"><b>{{ pv.name }}<Instr v-if="pv.ch" :value="pv.ch" size="tx" class="kt-ch" /><small v-if="pv.n" class="fk-count fk-count--lg">{{ pv.n }}</small></b></span>
          </div>
          <p class="kt-line"><Tx :t="keep(pv.line)" /></p>
          <p v-for="(s, i) in pv.more" :key="i" class="kt-p"><Tx :t="keep(s)" /></p>
          <TrackPlan v-if="part === 'contour'" :sums="false" />
        </article>
        <template v-if="pv.cards?.length">
          <h3 class="kt-rest-h">{{ CONFIG.inside }}</h3>
          <div class="kt-cards">
            <div v-for="c in pv.cards" :key="c.title" class="kt-card" :class="{ sign: !!c.sign }">
              <span class="kt-card-ic" aria-hidden="true">
                <KitSign v-if="c.sign" :kind="c.sign" :size="22" :lit="3" />
                <component :is="CARD_ICON[c.icon]" v-else-if="c.icon" :size="22" :stroke-width="1.75" v-bind="c.icon === 'course' ? { plane: model.plane, animate: true } : {}" />
              </span>
              <b>{{ c.title }}</b>
              <small>{{ keep(c.text) }}</small>
            </div>
          </div>
        </template>
        <a class="kt-cmp kt-cmp--m" :href="compareHref" target="_blank" rel="noopener"><Columns3 :size="18" :stroke-width="1.75" aria-hidden="true" />{{ CONFIG.compare }}<ChevronRight :size="16" aria-hidden="true" /></a>
      </div>
    </div>
  </Modal>
</template>

<style scoped>
/* Копия правил комплектации `/join` (`fokus/FokusApp.vue`, `.kt-…`, `.fk-count`, `.fk-mp-…`). */
.kt { display: grid; grid-template-columns: minmax(0, 1fr) 280px; grid-template-areas: 'main nav'; gap: 24px; align-items: start; }
.kt-main { grid-area: main; display: grid; gap: 12px; min-width: 0; }
.kt-nav { grid-area: nav; position: sticky; top: 0; display: grid; gap: 10px; }
.kt-model { display: grid; gap: 8px; padding: 14px; border-radius: 16px; background: var(--surface-2); }
.kt-model > span { display: grid; gap: 1px; }
.kt-model b { font-size: 16px; }
.kt-model small { font-size: 13px; color: var(--text-muted); }
.kt-model-instr { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-top: 4px; }
.kt-model-instr :deep(.in-l) { font-size: 11px; }
.kt-ch { margin-left: 8px; }
.kt-nav-h, .kt-rest-h { margin: 6px 0 0; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); }
.kt-list { display: grid; gap: 4px; }
.kt-list .kt-nav-h { margin: 10px 0 2px; padding-left: 12px; }
.kt-list .kt-nav-h:first-child { margin-top: 0; }
.kt-list button { display: grid; grid-template-columns: 34px minmax(0, 1fr) 16px; gap: 10px; align-items: center; width: 100%; text-align: left; border: 1.5px solid transparent; background: none; border-radius: 12px; padding: 10px 12px; cursor: pointer; color: var(--text); font: inherit; font-size: 14px; font-weight: 600; }
.kt-list button > svg:last-child { color: var(--text-muted); }
.kt-list button.on { border-color: var(--action); background: var(--surface); }
.kt-list button:focus-visible, .kt-cmp:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
.kt-list-ic { display: grid; place-items: center; color: var(--action); }
.kt-hero { display: grid; gap: 12px; padding: 24px; border-radius: 22px; background: var(--surface-2); }
.kt-hero-top { display: flex; align-items: center; gap: 16px; }
.kt-ic { width: 56px; height: 56px; flex: none; border-radius: 15px; background: var(--surface); display: grid; place-items: center; color: var(--action); }
.kt-hero-t { display: grid; gap: 2px; }
.kt-hero-t b { font-size: 24px; line-height: 1.15; letter-spacing: -0.02em; }
.kt-line { margin: 0; font-size: 16px; font-weight: 600; color: var(--text); line-height: 1.4; }
.kt-p { margin: 0; font-size: 15px; line-height: 1.55; color: var(--text-secondary); }
.kt-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.kt-card { position: relative; display: grid; justify-items: start; align-content: start; gap: 6px; padding: 16px; border: 0; border-radius: 18px; background: var(--surface-2); color: var(--text); text-align: left; }
.kt-card-ic { width: 40px; height: 40px; min-height: 40px; border-radius: 11px; background: var(--surface); display: grid; place-items: center; color: var(--action); }
.kt-card b { font-size: 15px; line-height: 1.25; }
.kt-card small { font-size: 13px; line-height: 1.4; color: var(--text-secondary); }
.fk-count { margin-left: 8px; padding: 1px 7px; border-radius: 999px; background: var(--action-halo); color: var(--action-text); font-size: 12px; font-weight: 700; vertical-align: 1px; white-space: nowrap; }
.fk-count--lg { font-size: 14px; padding: 2px 9px; vertical-align: 4px; }
.fk-mp-row { display: grid; grid-template-columns: 36px minmax(0, 1fr); gap: 10px; align-items: center; width: 100%; text-align: left; border: 0; background: var(--surface-2); border-radius: 12px; padding: 10px 12px; color: var(--text); }
.fk-mp-ic { width: 36px; height: 36px; border-radius: 10px; background: var(--surface); display: grid; place-items: center; color: var(--action); }
.fk-mp-t { display: grid; justify-items: start; gap: 2px; min-width: 0; }
.fk-mp-t b { font-size: 15px; }
.fk-mp-t small { font-size: 12px; line-height: 1.3; color: var(--text-muted); }
.fk-mp-tag { font-size: 11px; font-weight: 700; color: var(--text-secondary); background: var(--surface); border-radius: 999px; padding: 3px 8px; white-space: nowrap; }
.kt-still { margin-top: 6px; }
.kt-cmp { display: grid; grid-template-columns: 20px minmax(0, 1fr) 16px; gap: 10px; align-items: center; padding: 12px; border-radius: 12px; border: 1.5px solid var(--line); color: var(--text); font-size: 15px; font-weight: 600; text-decoration: none; }
.kt-cmp > svg:first-child { color: var(--action); }
.kt-cmp > svg:last-child { color: var(--text-muted); }
.kt-cmp:hover { border-color: var(--action); }
.kt-cmp--m { display: none; }
.kt-drive { list-style: none; margin: 0 0 4px; padding: 16px; display: grid; gap: 12px; border-radius: 18px; border: 1px solid var(--line); }
.kt-drive li { display: grid; grid-template-columns: 44px minmax(0, 1fr); gap: 12px; align-items: center; }
.kt-drive-art { width: 44px; height: 44px; border-radius: 12px; background: var(--surface-2); display: grid; place-items: center; overflow: hidden; }
.kt-drive-art :deep(svg) { width: 100%; height: 100%; }
.kt-drive-t { display: grid; gap: 2px; min-width: 0; }
.kt-drive-t b { font-size: 15px; line-height: 1.25; }
.kt-drive-t small { font-size: 13px; line-height: 1.4; color: var(--text-secondary); }
@media (max-width: 760px) {
  .kt { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'nav' 'main'; gap: 12px; }
  .kt-nav { position: sticky; top: -20px; z-index: 2; margin: -4px -16px 0; padding: 4px 16px 8px; background: var(--surface); }
  .kt-nav-h { display: none; }
  .kt-model { padding: 0; background: none; }
  .kt-model :deep(.lf), .kt-model small, .kt-model-instr { display: none; }
  .kt-model b { font-size: 14px; color: var(--text-muted); }
  .kt-list { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; }
  .kt-list::-webkit-scrollbar { display: none; }
  .kt-list button { flex: none; width: auto; grid-template-columns: auto auto; border: 1.5px solid var(--line); border-radius: 999px; padding: 8px 12px; white-space: nowrap; font-size: 13px; }
  .kt-list button > svg:last-child { display: none; }
  .kt-still, .kt-nav > .kt-cmp { display: none; }
  .kt-cmp--m { display: grid; }
  .kt-hero { padding: 18px; border-radius: 18px; }
  .kt-ic { width: 52px; height: 52px; }
  .kt-hero-t b { font-size: 20px; }
  .kt-cards { grid-template-columns: 1fr; }
}
</style>
