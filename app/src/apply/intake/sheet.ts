<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  AMOUNT_PRESETS,
  BREAKDOWN_ROWS,
  CARD_ARTIFACT_SECTIONS,
  DOCS,
  getAmountHint,
  getAmountLabel,
  getAmountPlaceholder,
  getIntentLabel,
  type IntakeFormState,
  type SheetKey,
} from './model';

const props = defineProps<{
  sheet: SheetKey | null;
  form: IntakeFormState;
  ticketId: string;
  ticketTimestamp: string;
}>();

const emit = defineEmits<{
  close: [];
  'update:amount': [value: string];
}>();

const amountDraft = ref('');
const amountInput = ref<HTMLInputElement | null>(null);
const showModerationNote = ref(false);

const amountLabel = computed(() => getAmountLabel(props.form.intent));
const amountPlaceholder = computed(() => getAmountPlaceholder(props.form.intent));
const amountHint = computed(() => getAmountHint(props.form.intent));

const header = computed(() => {
  if (!props.sheet) return { title: '', sub: '' };
  if (props.sheet === 'price') {
    return {
      title: 'Сбор за телемост',
      sub: `Запрос ${props.ticketId} · слот открыт`,
    };
  }
  if (props.sheet === 'amount') {
    return {
      title: amountLabel.value,
      sub: amountHint.value,
    };
  }
  return DOCS[props.sheet];
});

watch(
  () => props.sheet,
  (next) => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = next ? 'hidden' : '';
    }
    if (next === 'amount') {
      amountDraft.value = props.form.amount;
      requestAnimationFrame(() => amountInput.value?.focus());
    }
    if (next === 'price') {
      showModerationNote.value = false;
    }
  }
);

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
});

function pickPreset(val: string) {
  emit('update:amount', val);
  emit('close');
}

function saveAmount() {
  emit('update:amount', amountDraft.value.trim());
  emit('close');
}
</script>

<template>
  <div
    class="scrim"
    :class="{ open: !!sheet }"
    :aria-hidden="!sheet"
    @click.self="emit('close')"
  >
    <section
      class="sheet"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheetTitle"
    >
      <div class="sheet-grab" aria-hidden="true"></div>
      <div class="sheet-top">
        <div class="sheet-head-group">
          <div id="sheetTitle" class="sheet-title">{{ header.title }}</div>
          <div v-if="header.sub" class="sheet-sub">{{ header.sub }}</div>
        </div>
        <button
          class="sheet-x"
          type="button"
          aria-label="Закрыть"
          @click="emit('close')"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="sheet-body">
        <template v-if="sheet === 'price'">
          <div class="price-hero">
            <div class="big-num">10 000 ₽</div>
            <div class="badge-row">
              <span class="tag-pill">Без НДС</span>
              <span class="tag-pill">100% в зачёт чекапа</span>
            </div>
          </div>

          <div class="eng-table" role="table" aria-label="Этапы и сборы">
            <div
              v-for="(row, idx) in BREAKDOWN_ROWS"
              :key="row.step"
              class="eng-row"
              :class="{ current: idx === 0 }"
              role="row"
            >
              <div class="eng-top">
                <div class="eng-step">{{ row.step }}</div>
                <div class="eng-pills">
                  <span class="eng-term">{{ row.term }}</span>
                  <span class="eng-fee">{{ row.fee }}</span>
                </div>
              </div>
              <div class="eng-res">{{ row.result }}</div>
              <div v-if="row.note" class="eng-note">{{ row.note }}</div>
            </div>
          </div>

          <div class="artifact-box">
            <div class="artifact-head">
              <div class="artifact-title-row">
                <span class="artifact-kicker">Итоговый артефакт этапа 2</span>
                <span class="artifact-name">Карта чекапа</span>
              </div>
              <span class="artifact-code">{{ ticketId }} · PDF</span>
            </div>
            <div class="artifact-list">
              <div
                v-for="sec in CARD_ARTIFACT_SECTIONS"
                :key="sec.code"
                class="artifact-item"
              >
                <span class="artifact-num">{{ sec.code }}</span>
                <div class="artifact-copy">
                  <div class="artifact-item-title">{{ sec.title }}</div>
                  <div class="artifact-item-sub">{{ sec.sub }}</div>
                </div>
              </div>
            </div>
          </div>

          <button
            class="opt-toggle"
            type="button"
            :aria-expanded="showModerationNote"
            @click="showModerationNote = !showModerationNote"
          >
            <span>Доп. опция на основном чекапе: +70 000 ₽</span>
            <span class="opt-chevron" :class="{ open: showModerationNote }">▾</span>
          </button>
          <div v-if="showModerationNote" class="opt-panel">
            Очная или онлайн-модерация 2-часовой командной сессии «Разбор полётов» ведущим экспертом. Выбирается только после получения Карты чекапа.
          </div>

          <div class="sel-strip">
            <span class="sel-pill">Запрос: <strong>{{ getIntentLabel(form.intent) }}</strong></span>
            <span class="sel-pill">{{ amountLabel }}: <strong>{{ form.amount || 'уточнить' }}</strong></span>
            <span class="sel-pill">Талон: <strong>{{ ticketId }} · {{ ticketTimestamp }}</strong></span>
          </div>
        </template>

        <template v-else-if="sheet === 'amount'">
          <div class="presets">
            <button
              v-for="val in AMOUNT_PRESETS"
              :key="val"
              type="button"
              class="preset"
              :class="{ on: form.amount === val }"
              @click="pickPreset(val)"
            >
              {{ val }}
            </button>
          </div>
          <div class="sheet-row">
            <input
              ref="amountInput"
              v-model="amountDraft"
              type="text"
              :placeholder="amountPlaceholder"
              @keydown.enter.prevent="saveAmount"
            />
            <button class="btn-dark" type="button" @click="saveAmount">
              Готово
            </button>
          </div>
        </template>

        <template v-else-if="sheet === 'terms'">
          <p><strong>Запрос на телемост.</strong> Заполнение страницы и оплата 10 000 ₽ (без НДС) фиксируют ваш запрос и запускают проведение 30-минутного телемоста с ведущим экспертом.</p>
          <p><strong>Чек-лист первичных данных.</strong> По итогам телемоста вы получаете список первичных данных, необходимых для сборки Карты чекапа. Передача файлов остаётся на ваше усмотрение.</p>
          <p><strong>Сборка Карты чекапа и основной этап.</strong> После получения первичных данных и оплаты 15 000 ₽ мы в течение 1–2 рабочих дней готовим Карту чекапа с точной стоимостью (от 350 000 ₽) и графиком 30 рабочих дней. Все оплаченные 25 000 ₽ полностью засчитываются в основной чекап.</p>
          <p><strong>Кто за что отвечает.</strong> Вы передаёте достоверные сведения в согласованном объёме. «Честная цифра» отвечает за методологию, сроки и сохранность полученных материалов.</p>
        </template>

        <template v-else-if="sheet === 'privacy'">
          <p><strong>Режим конфиденциальности с первой минуты.</strong> Вся информация, которую вы передаёте в запросе, на телемосте и при сборке Карты чекапа, считается конфиденциальной и не раскрывается третьим лицам.</p>
          <p><strong>NDA до обмена цифрами.</strong> По запросу оформляем двухстороннее соглашение о неразглашении до передачи управленческих данных.</p>
          <p><strong>Только под вашу задачу.</strong> Сведения не используются в маркетинге, не объединяются с чужими базами и не передаются брокерам или инвесторам без вашего письменного согласия.</p>
        </template>

        <template v-else-if="sheet === 'security'">
          <p><strong>Куда попадает запрос.</strong> Данные из этой формы передаются в защищённый рабочий контур «Честной цифры» для подготовки телемоста.</p>
          <p><strong>Кто видит.</strong> Доступ есть только у ведущего эксперта и аналитика, закреплённого за вашим запросом.</p>
          <p><strong>Срок хранения и удаление.</strong> Если вы решите не продолжать работу, удалим материалы и переписку по первому письму в течение 3 рабочих дней.</p>
        </template>

        <template v-else-if="sheet === 'cookies'">
          <p><strong>Технические cookies.</strong> Сохраняют выбранный сценарий, рынок и черновик полей, чтобы запрос не сбросился при обновлении вкладки.</p>
          <p><strong>Аналитика сайта.</strong> Используем обезличенную статистику посещений без привязки к финансовым показателям вашего бизнеса.</p>
          <p><strong>Как отключить.</strong> Вы можете ограничить или очистить cookies в настройках браузера в любой момент.</p>
        </template>
      </div>
    </section>
  </div>
</template>

<style scoped>
.scrim {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(15, 22, 16, 0.36);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.scrim.open {
  opacity: 1;
  pointer-events: auto;
}

.sheet {
  width: 100%;
  max-width: 640px;
  max-height: 90dvh;
  background: var(--bg);
  color: var(--ink);
  border-radius: 22px 22px 0 0;
  box-shadow: 0 -18px 50px rgba(0, 0, 0, 0.22);
  display: flex;
  flex-direction: column;
  transform: translateY(100%);
  transition: transform 0.26s cubic-bezier(0.2, 0.9, 0.3, 1);
  overflow: hidden;
}

.scrim.open .sheet {
  transform: translateY(0);
}

@media (min-width: 720px) {
  .scrim {
    align-items: center;
    padding: 24px;
  }

  .sheet {
    border-radius: 22px;
    max-height: 86dvh;
    transform: translateY(14px) scale(0.98);
  }

  .scrim.open .sheet {
    transform: translateY(0) scale(1);
  }
}

.sheet-grab {
  width: 38px;
  height: 4px;
  border-radius: 99px;
  background: rgba(20, 24, 16, 0.2);
  margin: 10px auto 2px;
  flex: none;
}

@media (min-width: 720px) {
  .sheet-grab {
    display: none;
  }
}

.sheet-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px 10px;
  flex: none;
}

.sheet-head-group {
  min-width: 0;
}

.sheet-title {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.sheet-sub {
  margin-top: 3px;
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}

.sheet-x {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 0;
  background: var(--pill);
  color: var(--ink);
  cursor: pointer;
  display: grid;
  place-items: center;
  flex: none;
}

.sheet-x:hover {
  background: var(--pill-h);
}

.sheet-body {
  padding: 4px 20px calc(22px + env(safe-area-inset-bottom));
  overflow-y: auto;
  display: grid;
  gap: 12px;
}

.sheet-body p {
  margin: 0;
  font-size: 14px;
  line-height: 1.52;
  color: var(--ink-soft);
}

.sheet-body p strong {
  color: var(--ink);
}

.price-hero {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 4px 0 2px;
}

.big-num {
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.05;
}

.badge-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-pill {
  display: inline-flex;
  align-items: center;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--pill);
  color: var(--ink);
  font-size: 12px;
  font-weight: 700;
}

.eng-table {
  display: grid;
  gap: 8px;
}

.eng-row {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 11px 13px;
  display: grid;
  gap: 4px;
}

.eng-row.current {
  background: #ffffff;
  border-color: var(--ink);
}

.eng-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.eng-step {
  font-size: 14px;
  font-weight: 800;
  color: var(--ink);
}

.eng-pills {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
}

.eng-term {
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--pill);
  color: var(--ink-soft);
  font-size: 12px;
  font-weight: 600;
}

.eng-fee {
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--ink);
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
}

.eng-row:not(.current) .eng-fee {
  background: var(--pill-h);
  color: var(--ink);
}

.eng-res {
  font-size: 13.5px;
  line-height: 1.42;
  color: var(--ink-soft);
}

.eng-note {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--muted);
}

.artifact-box {
  background: #ffffff;
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 12px 14px;
  display: grid;
  gap: 10px;
}

.artifact-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--line);
}

.artifact-title-row {
  display: grid;
  gap: 1px;
}

.artifact-kicker {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--muted);
}

.artifact-name {
  font-size: 15px;
  font-weight: 800;
  color: var(--ink);
}

.artifact-code {
  padding: 4px 9px;
  border-radius: 999px;
  background: var(--pill);
  color: var(--ink);
  font-size: 11.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  flex: none;
}

.artifact-list {
  display: grid;
  gap: 8px;
}

.artifact-item {
  display: grid;
  grid-template-columns: 24px 1fr;
  gap: 8px;
  align-items: start;
}

.artifact-num {
  font-size: 11.5px;
  font-weight: 800;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
  padding-top: 2px;
}

.artifact-copy {
  display: grid;
  gap: 1px;
}

.artifact-item-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.3;
}

.artifact-item-sub {
  font-size: 12px;
  color: var(--muted);
  line-height: 1.35;
}

.opt-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 13px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink-soft);
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  text-align: left;
}

.opt-toggle:hover {
  background: var(--pill);
}

.opt-chevron {
  transition: transform 0.16s ease;
}

.opt-chevron.open {
  transform: rotate(180deg);
}

.opt-panel {
  margin-top: -6px;
  padding: 10px 13px;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--line);
  font-size: 13px;
  line-height: 1.45;
  color: var(--ink-soft);
}

.sel-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 2px;
}

.sel-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--line);
  font-size: 12px;
  color: var(--muted);
}

.sel-pill strong {
  color: var(--ink);
  font-weight: 700;
}

.presets {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 2px;
}

.preset {
  height: 36px;
  padding: 0 13px;
  border-radius: 999px;
  border: 1px solid var(--line-strong);
  background: var(--white);
  color: var(--ink);
  font: inherit;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}

.preset:hover {
  background: var(--pill);
}

.preset.on {
  background: var(--ink);
  color: #fff;
  border-color: var(--ink);
}

.sheet-row {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.sheet-row input {
  flex: 1;
  min-width: 0;
  height: 46px;
  padding: 0 14px;
  border: 1.5px solid var(--line-strong);
  border-radius: 12px;
  background: var(--white);
  color: var(--ink);
  font: inherit;
  font-size: 16px;
}

.sheet-row input:focus {
  outline: none;
  border-color: var(--ink);
}

.btn-dark {
  height: 46px;
  padding: 0 18px;
  border: 0;
  border-radius: 999px;
  background: var(--ink);
  color: #fff;
  font: inherit;
  font-size: 14.5px;
  font-weight: 700;
  cursor: pointer;
  flex: none;
}

.btn-dark:hover {
  background: var(--ink-soft);
}
</style>
