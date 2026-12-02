<script setup lang="ts">
// @ts-nocheck
// DutyModal.vue — «Доводим до результата» на странице «Чекап» (UL-19, UD-156). Его слово 13.10.2026, 20:01, п. 6:
// «добавь бейдж со ссылкой на модалку про гарантию результата». Копия модалки обязательства `/join`
// (`fokus/FokusApp.vue`, блок `modal === 'duty'`, UD-111…UD-120): четыре вкладки — что обещаем, почему не обещаем рост
// в разы, что значит «по нашей вине», для кого. Слова — те же (`fokus/content.ts` → `DUTY`), второго текста нет
// (gderost Н-44); разметка и стили `fk-duty…` — копией правил `/join` (стиль там `scoped`), меняется там — переносится сюда.
import { ref, watch } from 'vue'
import Modal from '../fokus/Modal.vue'
import { DUTY, type DutyTab } from '../fokus/content'
import { keep } from '../text'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()
const tab = ref<DutyTab>('promise')
watch(() => props.open, (v) => { if (v) tab.value = 'promise' })
</script>

<template>
  <Modal :open="open" :title="DUTY.title" wide @close="emit('close')">
    <div class="fk-duty">
      <div class="fk-duty-tabs" role="tablist">
        <button v-for="d in DUTY.tabs" :key="d.id" type="button" role="tab" :aria-selected="tab === d.id" :class="{ sel: tab === d.id }" @click="tab = d.id">{{ d.name }}</button>
      </div>
      <div class="fk-duty-panel" role="tabpanel">
        <template v-if="tab === 'why'">
          <p class="fk-p">{{ keep(DUTY.why.lead) }}</p>
          <ul class="fk-dash"><li v-for="s in DUTY.why.list" :key="s">{{ keep(s) }}</li></ul>
          <p class="fk-duty-end">{{ keep(DUTY.why.end) }}</p>
        </template>
        <template v-else-if="tab === 'promise'">
          <div class="fk-duty-cols">
            <div v-for="g in DUTY.promise.groups" :key="g.name" class="fk-duty-col">
              <h3>{{ g.name }}</h3>
              <div class="fk-ptiles"><p v-for="s in g.list" :key="s" class="fk-ptile">{{ keep(s) }}</p></div>
            </div>
          </div>
          <p class="fk-duty-end">{{ keep(DUTY.promise.end) }}</p>
        </template>
        <template v-else-if="tab === 'fault'">
          <div class="fk-duty-cols">
            <div class="fk-duty-col">
              <h3>{{ DUTY.fault.yesTitle }}</h3>
              <div class="fk-ptiles"><p v-for="s in DUTY.fault.yes" :key="s" class="fk-ptile">{{ keep(s) }}</p></div>
            </div>
            <div class="fk-duty-col">
              <h3>{{ DUTY.fault.noTitle }}</h3>
              <ul class="fk-dash"><li v-for="s in DUTY.fault.no" :key="s">{{ keep(s) }}</li></ul>
            </div>
          </div>
          <p class="fk-duty-end">{{ keep(DUTY.fault.end) }}</p>
        </template>
        <template v-else>
          <div class="fk-duty-cols">
            <div class="fk-duty-col">
              <h3>{{ DUTY.fit.yesTitle }}</h3>
              <div class="fk-ptiles"><p v-for="s in DUTY.fit.yes" :key="s" class="fk-ptile">{{ keep(s) }}</p></div>
            </div>
            <div class="fk-duty-col">
              <h3>{{ DUTY.fit.noTitle }}</h3>
              <ul class="fk-dash"><li v-for="s in DUTY.fit.no" :key="s">{{ keep(s) }}</li></ul>
            </div>
          </div>
          <p class="fk-duty-end">{{ keep(DUTY.fit.end) }}</p>
        </template>
      </div>
    </div>
  </Modal>
</template>

<style scoped>
/* Копия правил обязательства `/join` (`fokus/FokusApp.vue`: `.fk-duty…`, `.fk-ptile…`, `.fk-dash`, `.fk-p`). */
.fk-duty { display: grid; gap: 10px; justify-items: center; }
.fk-duty-tabs { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 4px 0 6px; }
.fk-duty-tabs button { border: 1.5px solid var(--line); background: var(--surface); color: var(--text); border-radius: 999px; padding: 9px 16px; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
.fk-duty-tabs button.sel { border-color: var(--text); background: var(--text); color: var(--surface); }
.fk-duty-tabs button:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
.fk-duty-panel { width: 100%; max-width: 980px; display: grid; gap: 18px; text-align: left; }
.fk-duty-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
.fk-duty-col { border: 1px solid var(--line); border-radius: 14px; padding: 20px 20px 22px; display: grid; gap: 14px; align-content: start; }
.fk-duty-col h3 { margin: 0; font-size: 17px; font-weight: 700; }
.fk-duty-end { margin: 0; padding: 16px 18px; border-radius: 12px; background: var(--surface-2); font-size: 16px; font-weight: 600; color: var(--text); }
.fk-ptiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.fk-ptile { margin: 0; padding: 14px; border-radius: 14px; background: var(--surface-2); font-size: 14px; line-height: 1.35; font-weight: 600; color: var(--text); }
.fk-p { margin: 0; color: var(--text-secondary); font-size: 16px; }
.fk-dash { list-style: none; margin: 0; padding: 0; display: grid; gap: 9px; }
.fk-dash li { position: relative; padding-left: 26px; font-size: 15px; line-height: 1.4; color: var(--text); }
.fk-dash li::before { content: ''; position: absolute; left: 2px; top: 0.7em; width: 14px; height: 2px; border-radius: 1px; background: var(--text-muted); }
@media (max-width: 760px) {
  .fk-duty-cols { grid-template-columns: 1fr; }
  .fk-duty-tabs button { font-size: 14px; padding: 8px 13px; }
  .fk-ptiles { grid-template-columns: 1fr; }
}
</style>
