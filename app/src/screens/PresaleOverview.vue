<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import PresaleFrame from '../presale/PresaleFrame.vue'
import { SCOPE, isScopeId, type ScopeId } from '../presale/catalog'
import dayOneMd from '../presale/day-one.md?raw'
import { renderMarkdown } from '../presale/parse'
import { SCOPE_MD } from '../presale/sources'

const route = useRoute()
const dialog = ref<HTMLDialogElement | null>(null)
const listDialog = ref<HTMLDialogElement | null>(null)
const active = ref<ScopeId | ''>('')

const html = computed(() => (active.value ? renderMarkdown(SCOPE_MD[active.value]) : ''))
const dayOneHtml = renderMarkdown(dayOneMd)

function show(id: ScopeId, push: boolean) {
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

function sync() {
  const id = decodeURIComponent(location.hash.slice(1))
  if (isScopeId(id)) show(id, false)
  else if (dialog.value?.open) {
    dialog.value.close()
    active.value = ''
  }
}

function onTab(id: ScopeId) {
  active.value = id
  history.replaceState(null, '', `#${id}`)
}

function openList() {
  nextTick(() => {
    if (listDialog.value && !listDialog.value.open) listDialog.value.showModal()
  })
}

function closeList() {
  listDialog.value?.close()
}

onMounted(() => {
  document.title = 'Предпродажный чекап — Честная цифра'
  sync()
  window.addEventListener('popstate', sync)
})
onUnmounted(() => window.removeEventListener('popstate', sync))
watch(() => route.hash, () => sync())
</script>

<template>
  <PresaleFrame>
    <section class="hero">
      <h1>Предпродажный чекап</h1>
      <p class="lead">
        За 30 рабочих дней проведем чекап бизнеса, чтобы вы точно решили: продавать сейчас, растить или оставлять актив себе.
      </p>
      <div class="actions">
        <RouterLink class="btn" to="/apply#sell">Оставить заявку на чекап</RouterLink>
      </div>
    </section>

    <section class="outcomes" aria-labelledby="take-h">
      <div class="outcomes-lead">
        <h2 id="take-h">Что вы заберете через 30 рабочих дней</h2>
        <p>Ответим на 3 главных вопроса собственника и передадим 3 готовых документа + архив всех расчетов.</p>
        <div class="take">
          <article>
            <h3>1. Готов ли бизнес к продаже?</h3>
            <span class="doc">Документ: «Карта рисков и готовности к сделке»</span>
            <p>Подтвердим реальную чистую прибыль, найдем юридические, арендные и операционные «узкие места», которые могут сорвать сделку. Оценим, сможет ли бизнес работать без вашего участия.</p>
          </article>
          <article>
            <h3>2. Продавать сейчас или растить?</h3>
            <span class="doc">Документ: «Светофор для бизнеса»</span>
            <p>Покажем в деньгах, что выгоднее: продать актив сейчас, вложиться в рост прибыли или оставить себе и забирать дивиденды. Посчитаем затраты и срок окупаемости роста.</p>
          </article>
          <article>
            <h3>3. По какой цене продавать и как торговаться?</h3>
            <span class="doc">Документ: «Паспорт цены и аргументов для торга»</span>
            <p>Рассчитаем 3 точные цифры для переговоров: цену запроса, защищаемую цену и минимум, ниже которого нельзя опускаться. Соберем список вычетов (долги, авансы, вложения) и аргументы против скидок покупателя.</p>
          </article>
        </div>
      </div>
      <div class="scope-board">
        <h2 class="scope-title">Что проверяем</h2>
        <p class="scope-note">Нажмите «Открыть», чтобы посмотреть полный чек-лист проверки по каждому направлению.</p>
        <article v-for="item in SCOPE" :key="item.id" class="scope-row">
          <div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.goal.replace(/\.$/, '') }}</p>
          </div>
          <button type="button" class="scope-btn" @click="show(item.id, true)">Открыть</button>
        </article>
        <article class="scope-extra">
          <div>
            <h3>Список 1-го дня (старт сразу)</h3>
            <p>Готовый чек-лист первичных данных: выгружаете по списку в день оплаты — сразу стартуем.</p>
          </div>
          <button type="button" class="scope-btn" @click="openList">Список</button>
        </article>
      </div>
    </section>

    <dialog ref="dialog" class="sheet" @cancel.prevent="close" @click.self="close">
        <div v-if="active" class="sheet-body">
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
          <div class="md" v-html="html" />
          <RouterLink class="cta" to="/apply#sell" @click="close">Оставить заявку на чекап</RouterLink>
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
      </div>
    </dialog>

    <section class="block pay" aria-labelledby="pay-h">
      <h2 id="pay-h">Понятный старт и условия оплаты</h2>
      <ol class="stages">
        <li>
          <p class="step">Шаг 1</p>
          <h3>Обработка запроса</h3>
          <p class="price">10 000 ₽</p>
          <p class="body">Изучаем вводные данные, формируем персональный план и точную смету чекапа.</p>
        </li>
        <li>
          <p class="step">Шаг 2</p>
          <h3>Оргсессия (60 мин)</h3>
          <p class="price">15 000 ₽</p>
          <p class="body">Фиксируем ваши цели на встрече и передаем чек-лист первичных документов («Список 1-го дня»).</p>
        </li>
        <li>
          <p class="step">Шаг 3</p>
          <h3>Основной чекап</h3>
          <p class="price">от 350 000 ₽</p>
          <p class="body">За 30 рабочих дней проводим полный чекап и передаем 3 итоговых документа.</p>
        </li>
      </ol>
      <p class="credit">
        Сборы за обработку запроса (10 000 ₽) и оргсессию (15 000 ₽) полностью зачитываются в стоимость основного чекапа при оплате в течение 3 рабочих дней после согласования заявки.
      </p>
      <div class="actions pay-actions">
        <RouterLink class="btn" to="/apply#sell">Перейти к оформлению заявки</RouterLink>
      </div>
    </section>
  </PresaleFrame>
</template>

<style scoped>
.hero { text-align: center; padding: 12px 0 8px; }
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
.block { margin-top: 56px; }
.block > h2 { margin: 0 0 18px; font-size: clamp(26px, 4vw, 34px); letter-spacing: -0.03em; font-weight: 700; }
.pay > h2 { text-align: center; }
.stages { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; grid-template-columns: repeat(3, 1fr); }
.stages li {
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  border-radius: 16px;
  padding: 18px;
}
.stages h3 { margin: 8px 0; font-size: 20px; letter-spacing: -0.02em; }
.body { margin: 10px 0 0; color: var(--light-muted); line-height: 1.45; }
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
.step { margin: 0; color: var(--light-muted); font-size: 14px; }
.price { margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.03em; }
.credit {
  margin: 12px 0 0;
  padding: 16px 18px;
  border-radius: 16px;
  border: 1px solid var(--light-line);
  background: var(--light-paper);
  color: var(--light-ink);
  line-height: 1.45;
}
.pay-actions { margin-top: 18px; }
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
  display: flex;
  flex-direction: column;
  width: min(760px, 100%);
  max-height: 100%;
  margin: 0 auto;
  background: var(--light-paper);
  border-radius: 20px;
  overflow: hidden;
}
.sheet-bar { display: flex; gap: 8px; align-items: flex-start; padding: 16px 16px 0; }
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
  flex: none;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--light-ink);
  cursor: pointer;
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
  .stages, .outcomes { grid-template-columns: 1fr; }
  .scope-extra { flex-wrap: wrap; align-items: flex-start; }
  .scope-extra .scope-btn { margin-left: 0; }
}
</style>
