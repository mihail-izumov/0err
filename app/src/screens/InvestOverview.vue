<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { ArrowUpRight, FileText, SquareArrowOutUpRight } from 'lucide-vue-next'
import { RouterLink, useRoute } from 'vue-router'
import InvestFrame from '../invest/InvestFrame.vue'
import {
  APPLY,
  CASE_ROWS,
  METHODS,
  OUTCOMES,
  PACK,
  SCOPE,
  STAGES,
  isMethodId,
  isPackId,
  isScopeId,
  type MethodId,
  type PackId,
  type ScopeId,
} from '../invest/catalog'
import { DAY_ONE_MD, PACK_MD, SCOPE_MD } from '../invest/sources'
import { renderMarkdown } from '../presale/parse'

const route = useRoute()
const dialog = ref<HTMLDialogElement | null>(null)
const listDialog = ref<HTMLDialogElement | null>(null)
const methodDialog = ref<HTMLDialogElement | null>(null)
const packDialog = ref<HTMLDialogElement | null>(null)
const active = ref<ScopeId | ''>('')
const method = ref<MethodId | ''>('')
const pack = ref<PackId | ''>('')

const html = computed(() => (active.value ? renderMarkdown(SCOPE_MD[active.value]) : ''))
const dayOneHtml = renderMarkdown(DAY_ONE_MD)
const methodItem = computed(() => METHODS.find((item) => item.id === method.value) ?? null)
const packItem = computed(() => PACK.find((item) => item.id === pack.value) ?? null)
const packHtml = computed(() => {
  if (!pack.value || !PACK_MD[pack.value]) return ''
  return renderMarkdown(PACK_MD[pack.value] ?? '').replace(
    /<a href="(https?:[^"]+)"/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer"',
  )
})

function hide(node: HTMLDialogElement | null) {
  if (node?.open) node.close()
}

function closeAllDialogs() {
  hide(dialog.value)
  hide(listDialog.value)
  hide(methodDialog.value)
  hide(packDialog.value)
  active.value = ''
  method.value = ''
  pack.value = ''
}

function setHash(hash: string, push: boolean) {
  const next = hash ? `#${hash}` : location.pathname
  if (push && location.hash !== (hash ? `#${hash}` : '')) history.pushState(null, '', next)
  else if (!push && location.hash !== (hash ? `#${hash}` : '')) history.replaceState(null, '', next)
}

function show(id: ScopeId, push: boolean) {
  hide(listDialog.value)
  hide(methodDialog.value)
  hide(packDialog.value)
  method.value = ''
  pack.value = ''
  active.value = id
  setHash(id, push)
  nextTick(() => {
    if (dialog.value && !dialog.value.open) dialog.value.showModal()
    toTop()
  })
}

function close() {
  if (location.hash) history.pushState(null, '', location.pathname)
  hide(dialog.value)
  active.value = ''
}

const sheetMd = ref<HTMLElement | null>(null)

function toTop() {
  nextTick(() => {
    if (sheetMd.value) sheetMd.value.scrollTop = 0
  })
}

function onTab(id: ScopeId) {
  active.value = id
  history.replaceState(null, '', `#${id}`)
  toTop()
}

function openList(push: boolean) {
  closeAllDialogs()
  setHash('day-one', push)
  nextTick(() => openSheet(listDialog.value))
}

function closeList() {
  if (location.hash) history.pushState(null, '', location.pathname)
  hide(listDialog.value)
}

function openSheet(node: HTMLDialogElement | null) {
  if (node && !node.open) node.showModal()
  const closeBtn = node?.querySelector<HTMLElement>('.x')
  closeBtn?.blur()
}

function showMethod(id: MethodId, push: boolean) {
  closeAllDialogs()
  method.value = id
  setHash(id, push)
  nextTick(() => openSheet(methodDialog.value))
}

function closeMethod() {
  if (location.hash) history.pushState(null, '', location.pathname)
  hide(methodDialog.value)
  method.value = ''
}

function showPack(id: PackId, push: boolean) {
  closeAllDialogs()
  pack.value = id
  setHash(id, push)
  nextTick(() => openSheet(packDialog.value))
}

function closePack() {
  if (location.hash) history.pushState(null, '', location.pathname)
  hide(packDialog.value)
  pack.value = ''
}

function sync() {
  const id = decodeURIComponent(location.hash.slice(1))
  if (isScopeId(id)) show(id, false)
  else if (id === 'day-one') openList(false)
  else if (isMethodId(id)) showMethod(id, false)
  else if (isPackId(id)) showPack(id, false)
  else closeAllDialogs()
}

onMounted(() => {
  document.title = 'Чекап инвестпроекта — Честная цифра'
  sync()
  window.addEventListener('popstate', sync)
})
onUnmounted(() => window.removeEventListener('popstate', sync))
watch(() => route.hash, () => {
  const id = decodeURIComponent(location.hash.slice(1))
  if (isScopeId(id) && dialog.value?.open) {
    active.value = id
    toTop()
    return
  }
  sync()
})
</script>

<template>
  <InvestFrame>
    <section class="hero">
      <h1>Чекап инвестпроекта</h1>
      <p class="lead">
        За 30 рабочих дней проверим цифры и упакуем проект в понятную для инвестора модель, чтобы вы точно решили: привлекать инвестиции сейчас, докрутить показатели или менять стратегию.
      </p>
      <article class="accent">
        <h2>Повышаем реалистичность проекта до 85%+</h2>
        <p>
          На старте 8 из 10 инвестпланов не проходят проверку цифрами. Мы находим слабые гипотезы, стресс-тестируем финмодель по 10 блокам бизнеса и предлагаем сценарии, которые поднимают вероятность выполнения плана до 85%+ — чтобы инвестор поверил в расчёты и не срезал цену доли.
        </p>
      </article>
      <div class="actions">
        <RouterLink class="btn" :to="APPLY">Отправить заявку</RouterLink>
      </div>
    </section>

    <section class="outcomes" aria-labelledby="take-h">
      <div class="outcomes-lead">
        <h2 id="take-h">Что вы заберете через 30 рабочих дней</h2>
        <p>Ответим на 3 главных вопроса основателя и передадим 3 готовых документа + архив всех расчетов.</p>
        <div class="take">
          <article v-for="item in OUTCOMES" :key="item.title">
            <h3>{{ item.title }}</h3>
            <span class="doc">{{ item.doc }}</span>
            <p>{{ item.text }}</p>
          </article>
        </div>
      </div>
      <div class="scope-board">
        <h2 class="scope-title">Что проверяем</h2>
        <p class="scope-note">Нажмите «Открыть», чтобы посмотреть полный чек-лист проверки по каждому направлению.</p>
        <article v-for="item in SCOPE" :key="item.id" class="scope-row">
          <div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.goal }}</p>
          </div>
          <button type="button" class="scope-btn" @click="show(item.id, true)">Открыть</button>
        </article>
        <article class="scope-extra">
          <div>
            <h3>Список 1-го дня (старт сразу)</h3>
            <p>Готовый чек-лист первичных данных: выгружаете по списку в день оплаты — сразу стартуем.</p>
          </div>
          <button type="button" class="scope-btn list-btn" @click="openList(true)">Список</button>
        </article>
      </div>
    </section>

    <dialog ref="dialog" class="sheet" @cancel.prevent="close" @click.self="close">
      <div v-if="active" class="sheet-body" @click.stop>
        <div class="sheet-bar">
          <div class="tabs" role="tablist" aria-label="Направления">
            <button
              v-for="item in SCOPE"
              :key="item.id"
              type="button"
              role="tab"
              :aria-selected="item.id === active"
              :class="{ on: item.id === active }"
              @click="onTab(item.id)"
            >{{ item.title }}</button>
          </div>
          <button type="button" class="x" aria-label="Закрыть" @click="close">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </button>
        </div>
        <div ref="sheetMd" class="md" v-html="html" />
        <RouterLink class="cta" :to="APPLY">Оставить заявку на чекап</RouterLink>
      </div>
    </dialog>

    <dialog ref="listDialog" class="sheet" @cancel.prevent="closeList" @click.self="closeList">
      <div class="sheet-body">
        <div class="sheet-bar end">
          <button type="button" class="x" aria-label="Закрыть" @click="closeList">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </button>
        </div>
        <div class="md" v-html="dayOneHtml" />
        <RouterLink class="cta" :to="APPLY">Оставить заявку на чекап</RouterLink>
      </div>
    </dialog>

    <section class="block" aria-labelledby="method-h">
      <h2 id="method-h">Методология проверки: как мы доказываем цифры</h2>
      <p class="block-lead">Используем связку из 4 аналитических инструментов, чтобы превратить гипотезы в аргументы для инвестора.</p>
      <div class="grid4">
        <article v-for="item in METHODS" :key="item.id" class="tile">
          <div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.lead }}</p>
          </div>
          <button type="button" class="scope-btn" @click="showMethod(item.id, true)">Открыть</button>
        </article>
      </div>
    </section>

    <dialog ref="methodDialog" class="sheet" @cancel.prevent="closeMethod" @click.self="closeMethod">
      <div v-if="methodItem" class="sheet-body" tabindex="-1">
        <div class="sheet-bar end">
          <button type="button" class="x" aria-label="Закрыть" @click="closeMethod">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </button>
        </div>
        <div class="md">
          <h1>{{ methodItem.heading }}</h1>
          <h2>Что делаем</h2>
          <ul>
            <li v-for="line in methodItem.doing" :key="line">{{ line }}</li>
          </ul>
          <h2>Какой результат даёт на сделке</h2>
          <p>{{ methodItem.result }}</p>
        </div>
        <RouterLink class="cta" :to="APPLY">Оставить заявку на чекап</RouterLink>
      </div>
    </dialog>

    <section class="block" aria-labelledby="pack-h">
      <h2 id="pack-h">Упаковка проекта под раунд</h2>
      <p class="block-lead">Цифры из чекапа должны работать на встрече с инвестором. После проверки модели мы можем собрать сайт проекта, инвест-презентацию и видеопитч — на уровне международных событий и фондов.</p>
      <div class="grid4">
        <article v-for="item in PACK" :key="item.id" class="tile pack">
          <a
            class="pack-out"
            :href="item.href"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`${item.title} на Behance`"
          >
            <SquareArrowOutUpRight :size="24" :stroke-width="2" class="preview-icon" aria-hidden="true" />
          </a>
          <div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.lead }}</p>
          </div>
          <button type="button" class="scope-btn" @click="showPack(item.id, true)">Кейс</button>
        </article>
      </div>
    </section>

    <dialog ref="packDialog" class="sheet" @cancel.prevent="closePack" @click.self="closePack">
      <div v-if="packItem" class="sheet-body">
        <div class="sheet-bar end">
          <button type="button" class="x" aria-label="Закрыть" @click="closePack">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </button>
        </div>
        <div v-if="packHtml" class="md" v-html="packHtml" />
        <div v-else class="md">
          <h1>{{ packItem.title }}</h1>
          <p>{{ packItem.subtitle }}</p>
          <h2>Что сделали</h2>
          <ul>
            <li v-for="line in packItem.did" :key="line">{{ line }}</li>
          </ul>
          <h2>Что это даёт вашему проекту</h2>
          <p>{{ packItem.value }}</p>
        </div>
        <div class="cta-row">
          <RouterLink class="cta" :to="APPLY">Обсудить упаковку</RouterLink>
          <a
            class="ghost"
            :href="packItem.href"
            target="_blank"
            rel="noopener noreferrer"
          >Смотреть кейс на Behance ↗</a>
        </div>
      </div>
    </dialog>

    <section class="block pay" aria-labelledby="pay-h">
      <h2 id="pay-h">Понятный старт и условия оплаты</h2>
      <ol class="stages">
        <li v-for="item in STAGES" :key="item.step">
          <p class="step">{{ item.step }}</p>
          <h3>{{ item.title }}</h3>
          <p class="price">{{ item.price }}</p>
          <p class="body">{{ item.text }}</p>
        </li>
      </ol>
      <p class="credit">
        Сборы за обработку запроса (10 000 ₽) и оргсессию (15 000 ₽) полностью зачитываются в стоимость основного чекапа при оплате в течение 3 рабочих дней после согласования заявки.
      </p>
      <p class="track">
        После завершения чекапа можем подключиться к ежемесячному трекингу показателей и контролю выполнения мастерплана для отчетности перед инвесторами.
      </p>
      <div class="actions pay-actions">
        <RouterLink class="btn" :to="APPLY">Перейти к оформлению заявки</RouterLink>
      </div>
    </section>

    <section class="block cases" aria-labelledby="cases-h">
      <h2 id="cases-h">Кейсы</h2>
      <RouterLink v-for="item in CASE_ROWS" :key="item.to" class="case-row" :to="item.to">
        <span class="case-ico" aria-hidden="true"><FileText :size="20" :stroke-width="1.9" /></span>
        <span class="case-txt">
          <span class="case-name">{{ item.title }}</span>
          <span class="case-sub">{{ item.sub }}</span>
        </span>
        <ArrowUpRight class="case-go" :size="20" aria-hidden="true" />
      </RouterLink>
    </section>
  </InvestFrame>
</template>

<style scoped>
.hero { text-align: center; padding: 12px 0 8px; }
h1 {
  margin: 0;
  font-size: clamp(36px, 6vw, 56px);
  line-height: 1.02;
  letter-spacing: -0.04em;
  font-weight: 700;
  color: var(--dark-heading);
}
.lead { margin: 16px auto 0; max-width: 40rem; font-size: 22px; line-height: 1.45; color: var(--dark-quiet); }
.accent {
  max-width: 40rem;
  margin: 22px auto 0;
  padding: 18px 20px;
  text-align: left;
  border-radius: 16px;
  background: var(--dark-card-raise);
  border: 1px solid var(--dark-hairline);
}
.accent h2 {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--dark-heading);
}
.accent p { margin: 0; font-size: 15px; line-height: 1.45; color: var(--dark-prose); }
.actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 22px; }
.btn, .cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid var(--dark-ink);
  background: var(--dark-ink);
  color: var(--dark-lime-ink);
  font: inherit;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}
.block { margin-top: 56px; }
.block > h2 {
  margin: 0 0 12px;
  font-size: clamp(26px, 4vw, 34px);
  letter-spacing: -0.03em;
  font-weight: 700;
  text-align: left;
}
.block-lead {
  margin: 0 0 18px;
  max-width: 46rem;
  font-size: 18px;
  line-height: 1.5;
  color: var(--dark-quiet);
  overflow-wrap: break-word;
  word-spacing: 0.04em;
}
.stages { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; grid-template-columns: repeat(3, 1fr); }
.stages li {
  background: var(--dark-field);
  border: 1px solid var(--dark-hairline);
  border-radius: 16px;
  padding: 18px;
}
.stages h3 { margin: 8px 0; font-size: 20px; letter-spacing: -0.02em; }
.body { margin: 10px 0 0; color: var(--dark-quiet); line-height: 1.45; }
.outcomes {
  display: grid;
  grid-template-columns: minmax(0, 62%) minmax(0, 38%);
  gap: 24px;
  align-items: stretch;
  margin-top: 56px;
}
.outcomes-lead { display: flex; flex-direction: column; }
.outcomes-lead h2, .scope-title {
  margin: 0 0 8px;
  font-size: clamp(26px, 3vw, 32px);
  font-weight: 700;
  letter-spacing: -0.03em;
}
.outcomes-lead > p { margin: 0 0 16px; font-size: 22px; line-height: 1.4; color: var(--dark-quiet); }
.take { display: flex; flex-direction: column; gap: 16px; }
.take article {
  padding: 22px 16px;
  border: 1px solid var(--dark-hairline);
  border-radius: 12px;
  background: var(--dark-field);
}
.take h3 { margin: 0 0 8px; font-size: 16px; font-weight: 700; letter-spacing: -0.01em; overflow-wrap: break-word; }
.take .doc {
  display: block;
  width: fit-content;
  max-width: 100%;
  margin: 0 0 8px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--dark-card-raise);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  overflow-wrap: break-word;
}
.take p { margin: 0; font-size: 14px; line-height: 1.5; color: var(--dark-prose); overflow-wrap: break-word; word-spacing: 0.04em; }
.scope-board {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 14px 12px 10px;
  border-radius: 16px;
  background: var(--dark-field);
}
.scope-note { margin: 0 0 8px; font-size: 12px; line-height: 1.35; color: var(--dark-quiet); }
.scope-row, .scope-extra, .tile {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 6px;
  padding: 8px 10px;
}
.scope-row, .tile {
  flex: 1;
  min-height: 64px;
  border-radius: 12px;
  background: var(--dark-card-raise);
}
.scope-row > div, .scope-extra > div, .tile > div { min-width: 0; flex: 1; }
.scope-row h3, .scope-extra h3, .tile h3 { margin: 0 0 2px; font-size: 14px; font-weight: 600; letter-spacing: -0.02em; }
.scope-row p, .scope-extra p, .tile p { margin: 0; font-size: 12px; line-height: 1.25; color: var(--dark-quiet); }
.scope-btn {
  flex: none;
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  background: var(--dark-ink);
  color: var(--dark-lime-ink);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
}
.scope-extra {
  margin-top: auto;
  border-radius: 12px;
  background: var(--dark-ink);
}
.scope-extra h3 { color: var(--dark-lime-ink); }
.scope-extra p { color: color-mix(in srgb, var(--dark-lime-ink) 72%, transparent); }
.scope-extra .list-btn {
  background: var(--light-ink-deep);
  color: var(--light-on-ink);
}
.grid4 {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(4, 1fr);
}
.tile {
  margin: 0;
  min-height: 132px;
  padding: 16px;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
}
.tile .scope-btn { margin-left: 0; margin-top: 14px; }
.pack { position: relative; }
.pack > div { padding-right: 32px; }
.pack-out {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  color: var(--dark-heading);
  text-decoration: none;
}
.pack-out .preview-icon { display: block; }
.step { margin: 0; color: var(--dark-quiet); font-size: 14px; }
.price { margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.03em; }
.credit, .track {
  margin: 12px 0 0;
  padding: 16px 18px;
  border-radius: 16px;
  border: 1px solid var(--dark-hairline);
  background: var(--dark-field);
  color: var(--dark-ink);
  line-height: 1.45;
}
.track { color: var(--dark-heading); }
.pay-actions { margin-top: 18px; }
.case-row + .case-row { margin-top: 8px; }
.case-row {
  width: 100%;
  display: grid;
  grid-template-columns: 40px 1fr auto;
  align-items: center;
  gap: 14px;
  min-height: 72px;
  padding: 14px 18px 14px 16px;
  border-radius: 16px;
  border: 1px solid var(--dark-hairline);
  background: var(--dark-field);
  text-decoration: none;
  color: inherit;
}
.case-row:hover { background: var(--dark-card-raise); }
.case-ico {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: var(--dark-card-raise);
  color: var(--dark-ink);
}
.case-txt { display: grid; gap: 3px; min-width: 0; }
.case-name { font-size: 17px; font-weight: 600; line-height: 1.25; letter-spacing: -0.01em; }
.case-sub { font-size: 14px; line-height: 1.35; color: var(--dark-quiet); }
.case-go { color: var(--dark-quiet); }
.sheet {
  width: 100vw;
  height: 100dvh;
  max-width: 100vw;
  max-height: 100dvh;
  margin: 0;
  border: 0;
  padding: 12px;
  background: transparent;
  color: var(--dark-ink);
}
.sheet::backdrop { background: rgba(20, 24, 16, 0.72); }
.sheet-body {
  display: flex;
  flex-direction: column;
  width: min(760px, 100%);
  max-height: 100%;
  margin: 0 auto;
  background: var(--dark-field);
  border-radius: 20px;
  overflow: hidden;
}
.sheet-body:focus { outline: none; }
.sheet-bar {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 16px 16px 10px;
  position: sticky;
  top: 0;
  z-index: 2;
  background: var(--dark-field);
}
.sheet-bar.end { justify-content: flex-end; }
.tabs { display: flex; flex-wrap: wrap; gap: 6px; flex: 1; min-width: 0; }
.tabs button {
  flex: none;
  border: 1px solid var(--dark-hairline);
  background: var(--dark-canvas);
  color: var(--dark-ink);
  border-radius: 999px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  min-height: 36px;
  padding: 0 12px;
}
.tabs button.on { background: var(--dark-ink); color: var(--dark-lime-ink); border-color: var(--dark-ink); }
.x {
  flex: none;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--dark-ink);
  cursor: pointer;
  outline: none;
}
.x:focus { outline: none; }
.x:focus-visible {
  outline: 2px solid var(--dark-ink);
  outline-offset: 3px;
}
.x svg {
  width: 36px;
  height: 36px;
  display: block;
  margin: 0 auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: butt;
}
.md {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 8px 22px 56px;
}
.md :deep(h1), .md h1 { margin: 4px 0 12px; font-size: 28px; letter-spacing: -0.03em; }
.md :deep(h2), .md h2 { margin: 18px 0 8px; font-size: 22px; letter-spacing: -0.03em; }
.md :deep(h3), .md h3 { margin: 18px 0 8px; font-size: 18px; }
.md :deep(p), .md :deep(li), .md :deep(td), .md p, .md li { color: var(--dark-quiet); line-height: 1.5; }
.md :deep(blockquote) {
  margin: 8px 0 12px;
  padding-left: 12px;
  border-left: 2px solid var(--dark-hairline);
}
.md :deep(ul) { margin: 0 0 12px; padding-left: 1.2em; }
.md :deep(a) {
  color: var(--dark-heading);
  text-underline-offset: 3px;
}
.cta { flex: none; margin: 0 16px 16px; }
.cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0 16px 16px;
}
.cta-row .cta { margin: 0; }
.ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid var(--dark-hairline);
  background: transparent;
  color: var(--dark-ink);
  font: inherit;
  font-weight: 600;
  text-decoration: none;
}
@media (max-width: 1100px) {
  .grid4 { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 800px) {
  .stages, .outcomes, .grid4 { grid-template-columns: 1fr; }
  .scope-extra { flex-wrap: wrap; align-items: flex-start; }
  .scope-extra .scope-btn { margin-left: 0; }
}
</style>
