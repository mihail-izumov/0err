<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import PresaleFrame from '../presale/PresaleFrame.vue'
import { CASE_SCOPE, isCaseId, type CaseId } from '../optima-case/catalog'
import { CASE_MD, DECK_MD, SALES_MD } from '../optima-case/sources'
import { renderMarkdown } from '../presale/parse'
import { bindSpoilers, unbindSpoilers, wrapSpoilers } from '../vaffel-case/spoiler'
import '../styles/spoiler.css'

type DocId = 'deck' | 'sales'

const route = useRoute()
const dialog = ref<HTMLDialogElement | null>(null)
const packDialog = ref<HTMLDialogElement | null>(null)
const sheetMd = ref<HTMLElement | null>(null)
const packMd = ref<HTMLElement | null>(null)
const page = ref<HTMLElement | null>(null)
const active = ref<CaseId | ''>('')
const doc = ref<DocId | ''>('')

const html = computed(() => (active.value ? wrapSpoilers(renderMarkdown(CASE_MD[active.value])) : ''))
const packHtml = computed(() => {
  if (doc.value === 'deck') return wrapSpoilers(renderMarkdown(DECK_MD))
  if (doc.value === 'sales') return wrapSpoilers(renderMarkdown(SALES_MD))
  return ''
})

function paintSpoilers() {
  nextTick(() => {
    bindSpoilers(page.value)
    bindSpoilers(sheetMd.value)
    bindSpoilers(packMd.value)
  })
}

function show(id: CaseId, push: boolean) {
  closeDoc(false)
  active.value = id
  const hash = `#${id}`
  if (push && location.hash !== hash) history.pushState(null, '', hash)
  if (!push && location.hash !== hash) history.replaceState(null, '', hash)
  nextTick(() => {
    if (dialog.value && !dialog.value.open) dialog.value.showModal()
  })
}

function close() {
  if (location.hash) history.pushState(null, '', location.pathname)
  dialog.value?.close()
  active.value = ''
}

function openDoc(id: DocId, push: boolean) {
  active.value = ''
  dialog.value?.close()
  doc.value = id
  const hash = `#${id}`
  if (push && location.hash !== hash) history.pushState(null, '', hash)
  if (!push && location.hash !== hash) history.replaceState(null, '', hash)
  nextTick(() => {
    if (packDialog.value && !packDialog.value.open) packDialog.value.showModal()
  })
}

function closeDoc(clearHash = true) {
  if (clearHash && location.hash) history.pushState(null, '', location.pathname)
  packDialog.value?.close()
  doc.value = ''
}

function openPack() {
  openDoc('sales', true)
}

function closePack() {
  closeDoc(true)
}

function sync() {
  const id = decodeURIComponent(location.hash.slice(1))
  if (isCaseId(id)) show(id, false)
  else if (id === 'deck' || id === 'sales') openDoc(id, false)
  else {
    if (dialog.value?.open) {
      dialog.value.close()
      active.value = ''
    }
    if (packDialog.value?.open) {
      packDialog.value.close()
      doc.value = ''
    }
  }
}

function toTop(node: HTMLElement | null) {
  nextTick(() => {
    if (node) node.scrollTop = 0
  })
}

function onTab(id: CaseId) {
  active.value = id
  history.replaceState(null, '', `#${id}`)
  toTop(sheetMd.value)
}

watch(active, () => {
  toTop(sheetMd.value)
  paintSpoilers()
})
watch(doc, () => {
  toTop(packMd.value)
  paintSpoilers()
})
watch([html, packHtml], () => paintSpoilers())

onMounted(() => {
  document.title = 'Кейс: Optima Space — Честная цифра'
  sync()
  paintSpoilers()
  window.addEventListener('popstate', sync)
})
onUnmounted(() => {
  window.removeEventListener('popstate', sync)
  unbindSpoilers()
})
watch(() => route.hash, () => sync())
</script>

<template>
  <PresaleFrame>
    <div ref="page">
    <section class="hero">
      <p class="eyebrow">
        <span>Кейс</span>
        <span>Чекап инвестпроекта</span>
      </p>
      <h1>Optima Space</h1>
      <p class="lead">
        Чекап FAQ, юридический контур и терминал инвестора. Сверка с Profit Rooms, AKTIVO и BLOKS.
      </p>
      <div class="actions">
        <RouterLink class="btn" to="/apply#boost">Отправить свой проект</RouterLink>
        <RouterLink class="ghost" to="/checkups/invest">Чекап инвестпроекта</RouterLink>
      </div>
    </section>

    <section class="outcomes" aria-labelledby="take-h">
      <div class="outcomes-lead">
        <h2 id="take-h">Что забрали</h2>
        <p>Презентация, пакет звонка и лист офиса. Рядом — дыры FAQ и терминал инвестора.</p>
        <div class="take">
          <article>
            <h3>1. Что показать инвестору?</h3>
            <span class="doc">Презентация для инвесторов</span>
            <p v-html="wrapSpoilers('Проект, локация, экономика, раунды, путь сделки. На обложке 38,5% годовых.')" />
            <button type="button" class="take-btn" @click="openDoc('deck', true)">Открыть</button>
          </article>
          <article>
            <h3>2. Чем отвечать на звонке?</h3>
            <span class="doc">Пакет отдела продаж</span>
            <p v-html="wrapSpoilers('Возражения, скрипт первого звонка и таблица Optima Space рядом с Profit Rooms, AKTIVO и BLOKS.')" />
            <button type="button" class="take-btn" @click="openDoc('sales', true)">Открыть</button>
          </article>
          <article>
            <h3>3. Какие цифры по офису?</h3>
            <span class="doc">Лист площади, мест и раундов</span>
            <p v-html="wrapSpoilers('В презентации ROI 38,5%. В модели 36% при 90%. Терминал: 6 классов и 4 сборки портфеля.')" />
            <button type="button" class="take-btn" @click="show('project', true)">Открыть</button>
          </article>
        </div>
      </div>
      <div class="scope-board">
        <h2 class="scope-title">Что доставили</h2>
        <p class="scope-note">Дыры FAQ, юридический контур, цифры проекта, терминал, рынок Самары, Profit Rooms, AKTIVO, BLOKS.</p>
        <article v-for="item in CASE_SCOPE" :key="item.id" class="scope-row">
          <div>
            <h3>{{ item.title }}</h3>
            <p v-html="wrapSpoilers(item.goal)" />
          </div>
          <button type="button" class="scope-btn" @click="show(item.id, true)">Открыть</button>
        </article>
        <article class="scope-extra">
          <div>
            <h3>Возражения и скрипты</h3>
            <p v-html="wrapSpoilers('38,5%, аренда, нет голоса, 10–15% портфеля, сдвиг срока, AKTIVO, BLOKS.')" />
          </div>
          <button type="button" class="scope-btn" @click="openPack">Пакет</button>
        </article>
      </div>
    </section>

    <dialog ref="dialog" class="sheet" @cancel.prevent="close" @click.self="close">
      <div v-if="active" class="sheet-body">
        <div class="sheet-bar">
          <div class="tabs" role="tablist" aria-label="Разбор">
            <button
              v-for="item in CASE_SCOPE"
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
        <div v-if="active === 'terminal'" class="term-banner">
          <p>Инвестор сам собирает портфель и видит, как едут цифры.</p>
          <RouterLink class="term-btn" to="/optima-space/invest">Открыть терминал</RouterLink>
        </div>
        <div ref="sheetMd" class="md" v-html="html" />
        <RouterLink class="cta" to="/apply#boost" @click="close">Отправить проект на чекап</RouterLink>
      </div>
    </dialog>

    <dialog ref="packDialog" class="sheet" @cancel.prevent="closePack" @click.self="closePack">
      <div class="sheet-body">
        <div class="sheet-bar end">
          <button type="button" class="x" aria-label="Закрыть" @click="closePack">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </button>
        </div>
        <div ref="packMd" class="md" v-html="packHtml" />
        <RouterLink class="cta" to="/apply#boost" @click="closePack">Отправить проект на чекап</RouterLink>
      </div>
    </dialog>
    </div>
  </PresaleFrame>
</template>

<style scoped>
.hero { text-align: center; padding: 12px 0 8px; }
.eyebrow {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin: 0 0 14px;
}
.eyebrow span {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font-size: 13px;
  font-weight: 600;
}
h1 {
  margin: 0;
  font-size: clamp(36px, 6vw, 56px);
  line-height: 1.02;
  letter-spacing: -0.04em;
  font-weight: 700;
}
.lead { margin: 16px auto 0; max-width: 40rem; font-size: 22px; line-height: 1.45; color: var(--light-muted); }
.actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 22px; }
.btn, .cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid var(--light-ink);
  background: var(--light-ink);
  color: var(--light-on-ink);
  font: inherit;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}
.ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid var(--light-ink);
  background: transparent;
  color: var(--light-ink);
  font: inherit;
  font-weight: 600;
  text-decoration: none;
}
.outcomes {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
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
.outcomes-lead > p { margin: 0 0 16px; font-size: 22px; line-height: 1.4; color: var(--light-muted); }
.take { display: flex; flex-direction: column; gap: 16px; }
.take article {
  padding: 22px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: var(--light-paper);
}
.take h3 { margin: 0 0 8px; font-size: 16px; font-weight: 700; letter-spacing: -0.02em; }
.take .doc {
  display: inline-block;
  margin: 0 0 8px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--light-plate);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
}
.take p { margin: 0; font-size: 14px; line-height: 1.4; }
.take-btn {
  margin-top: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  background: var(--light-ink);
  color: var(--light-field);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.scope-board {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 14px 12px 10px;
  border-radius: 16px;
  background: var(--light-plate);
}
.scope-note { margin: 0 0 8px; font-size: 12px; line-height: 1.35; color: var(--light-muted); }
.scope-row, .scope-extra {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 6px;
  padding: 8px 10px;
}
.scope-row {
  flex: 1;
  min-height: 64px;
  border-radius: 12px;
  background: var(--light-paper);
}
.scope-row > div, .scope-extra > div { min-width: 0; flex: 1; }
.scope-row h3, .scope-extra h3 { margin: 0 0 2px; font-size: 14px; font-weight: 600; letter-spacing: -0.02em; }
.scope-row p, .scope-extra p { margin: 0; font-size: 12px; line-height: 1.25; color: var(--light-muted); }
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
  background: var(--light-ink);
  color: var(--light-field);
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
  background: var(--light-ink);
}
.scope-extra h3 { color: var(--light-on-ink); }
.scope-extra p { color: var(--light-on-ink-soft); }
.scope-extra .scope-btn { background: var(--light-on-ink); color: var(--light-ink); }
.sheet {
  width: 100vw;
  height: 100dvh;
  max-width: 100vw;
  max-height: 100dvh;
  margin: 0;
  border: 0;
  padding: 12px;
  background: transparent;
  color: var(--light-ink);
}
.sheet::backdrop { background: rgba(20, 24, 16, 0.46); }
.sheet-body {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(760px, 100%);
  max-height: 100%;
  margin: 0 auto;
  background: var(--light-paper);
  border-radius: 20px;
  overflow: hidden;
}
.sheet-bar { display: flex; gap: 8px; align-items: flex-start; padding: 16px 56px 0 16px; }
.sheet-bar.end { justify-content: flex-end; }
.tabs { display: flex; flex-wrap: wrap; gap: 6px; }
.tabs button {
  border: 1px solid var(--light-line);
  background: var(--light-field);
  color: var(--light-ink);
  border-radius: 999px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  min-height: 36px;
  padding: 0 12px;
}
.tabs button.on { background: var(--light-ink); color: var(--light-on-ink); border-color: var(--light-ink); }
.x {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 1;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--light-field);
  color: var(--light-ink);
  cursor: pointer;
}
.x svg {
  width: 20px;
  height: 20px;
  display: block;
  margin: 0 auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: butt;
}
.term-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 12px 16px 0;
  padding: 14px 16px;
  border-radius: 12px;
  background: var(--light-ink);
  color: var(--light-on-ink);
}
.term-banner p {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-size: 14px;
  line-height: 1.4;
  color: var(--light-on-ink-soft);
}
.term-btn {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  background: var(--light-on-ink);
  color: var(--light-ink);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}
.md { overflow: auto; padding: 8px 22px 18px; }
.md :deep(h1) { margin: 4px 0 12px; font-size: 28px; letter-spacing: -0.03em; }
.md :deep(h2) { margin: 18px 0 8px; font-size: 22px; letter-spacing: -0.03em; }
.md :deep(h3) { margin: 18px 0 8px; font-size: 18px; }
.md :deep(p), .md :deep(li), .md :deep(td) { color: var(--light-muted); line-height: 1.5; }
.md :deep(blockquote) {
  margin: 8px 0 12px;
  padding-left: 12px;
  border-left: 2px solid var(--light-line);
}
.md :deep(table) { width: 100%; border-collapse: collapse; font-size: 14px; margin: 8px 0 16px; }
.md :deep(th), .md :deep(td) { border-bottom: 1px solid var(--light-line); padding: 8px 10px; text-align: left; vertical-align: top; }
.md :deep(th) { color: var(--light-ink); font-weight: 700; }
.cta { margin: 0 16px 16px; }
@media (max-width: 800px) {
  .outcomes { grid-template-columns: 1fr; }
  .scope-extra { flex-wrap: wrap; align-items: flex-start; }
  .scope-extra .scope-btn { margin-left: 0; }
  .term-banner { flex-wrap: wrap; }
}
</style>
