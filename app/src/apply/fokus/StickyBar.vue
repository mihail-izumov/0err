<script setup lang="ts">
// @ts-nocheck
// StickyBar.vue — стики-низ `/join` на всех шагах (UD-117). Перенос по образцу светильника WOODLED:
// `woodled-studio/.vitepress/customizer/components/FxEditor.vue` (sticky-низ: «{цена} ⌄» и «Купить») и
// `PriceDetailsModal.vue` («Детали сборки»: итог, что внутри, мой выбор). Его слово 09.10, 11:45: «внизу нужно
// сделать стики-блок на всех страницах, чтобы кнопка к заявке или отправить была всегда на виду и детали копились
// там же… сверху накидываю, что хочу, и выбираю, снизу всегда факт наготове прямо сейчас к заказу».
// ⚠ 09.10, 13:23 (UD-118): разбор 13:00 показал, что низ был собран по мотивам — пилюля капсом, стрелка вверх,
// ширина 720. Приведён к образцу: ширина до 480 по центру, цена 26 px средним весом с цифрами одной ширины
// и стрелкой вниз, подпись 13 px, кнопка со скруглением 12 px, 16 px полужирным без капса — как `FxEditor.vue`.
// Отличия от образца: светлая тема на токенах `/join` вместо тёмной WOODLED;
// под ценой — строка, когда платить (сегодня 0 ₽); на шаге заявки кнопку подставляет `FormConsent` через слот
// (Teleport), чтобы отправка шла мимо галочки согласия никогда (правовой блок, UL-14).
// ⚠ 09.10, 18:05 (UD-119, gderost D-1272): стрелки у цены нет; под ценой одна строка, которая помогает решить, — вариант
// модели (тест-драйв, месяц, Буткемп, подписка), и через тире подчёркнутое «изменить» с маленькой буквы, как «S — Change»
// у Bell & Ross (`materials/образец-инструменты-и-крышка-2026-10-09/05-стики-bell-ross-change.png`). Его слово, п. 29:
// «в стики-блоке дублируется название продукта дважды… там нужно писать что-то полезное одно — ключевое для принятия
// решения»; п. 48: «убери стрелку и добавь, чтобы было слово с подчёркиванием с маленькой буквы — изменить». Цена по-прежнему
// открывает детали петли; «изменить» ведёт к выбору — страница решает куда (`FokusApp.vue`).
// UL-19 (UD-151): тот же низ стоит на странице «Чекап» (`checkup/CheckupApp.vue`) — там цена показывает, сколько
// обязательного готово, и открывает текст Павлу; подпись кнопки цены страница даёт своя (`priceLabel`).
defineProps<{ price: string; caption: string; change?: string; cta?: string; disabled?: boolean; priceLabel?: string }>()
const emit = defineEmits<{ (e: 'open'): void; (e: 'go'): void; (e: 'change'): void }>()
</script>

<template>
  <div class="sb" role="region" aria-label="Итог и кнопка">
    <div class="sb-in">
      <div class="sb-left">
        <button type="button" class="sb-price" :aria-label="priceLabel || 'Открыть детали петли'" @click="emit('open')">{{ price }}</button>
        <span class="sb-cap">{{ caption }}<template v-if="change"> — <button type="button" class="sb-change" @click="emit('change')">{{ change }}</button></template></span>
      </div>
      <div id="fk-sb-slot" class="sb-go">
        <button v-if="cta" type="button" class="sb-btn" :class="{ off: disabled }" @click="emit('go')">{{ cta }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* UD-123 (п. 22): «в десктоп-версии стики-блок внизу должен занимать всю строку, сборку и центрирование менять не надо,
   только ширину блока». Подложка — на всю ширину окна; содержимое по-прежнему до 480 px по центру. */
.sb { position: fixed; left: 0; right: 0; bottom: 0; z-index: 30; background: var(--surface); border-top: 1px solid var(--line); border-top-left-radius: 14px; border-top-right-radius: 14px; box-shadow: var(--card-shadow-float); padding: 0 16px env(safe-area-inset-bottom, 0px); }
.sb-in { width: 100%; max-width: 480px; margin: 0 auto; box-sizing: border-box; padding: 12px 0; display: flex; align-items: center; gap: 12px; }
@media (min-width: 761px) { .sb { border-radius: 0; } }
.sb-left { flex: 0 1 auto; max-width: 54%; display: grid; justify-items: start; gap: 3px; padding: 2px 4px; min-width: 0; }
.sb-price { background: none; border: 0; padding: 0; cursor: pointer; color: var(--text); font: inherit; font-size: 26px; font-weight: 500; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; line-height: 1; white-space: nowrap; text-align: left; }
.sb-cap { overflow-wrap: anywhere; font-size: 13px; color: var(--text-secondary); line-height: 1.25; letter-spacing: 0.1px; }
.sb-change { background: none; border: 0; padding: 0; color: var(--text); font: inherit; font-size: 13px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.sb-go { flex: 1; display: flex; }
.sb-go :deep(.sb-btn), .sb-btn { flex: 1; width: 100%; white-space: nowrap; border: 0; border-radius: 12px; padding: 14px; background: var(--action); color: var(--action-ink); font: inherit; font-size: 16px; font-weight: 600; letter-spacing: 0.2px; cursor: pointer; }
.sb-go :deep(.sb-btn.off), .sb-btn.off { background: var(--surface-3); color: var(--text-muted); }
.sb-btn:focus-visible, .sb-price:focus-visible, .sb-change:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
@media (max-width: 420px) { .sb-price { font-size: 22px; } .sb-go :deep(.sb-btn), .sb-btn { padding: 13px 10px; font-size: 15px; } }
</style>
