<!-- ⚠ КОПИЯ из gderost (`app/src/components/BottomSheet.vue`) от 29.09.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03). -->
<script setup>
// @ts-nocheck
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
import { lockPage } from '../composables/pageLock.js'

// ⚠ Холст панели — свой токен `--sheet`, а не холст страницы. На светлом
// они совпадают, и правка выглядит лишней: там панель отделяет затемнение,
// страница под ней уходит в серый. На тёмном затемнять нечего — чёрное
// на чёрном границы не даёт, и панель, взявшая холст страницы, сливается
// с ней в одно пятно.
//
// Канта по верхнему краю у панели НЕТ. Он ставился, пока панель была темнее:
// тогда это была единственная граница. На нынешней светлоте граница читается
// сама, а линия поверх неё превращается в обводку — предмет, обведённый
// по контуру, читается наклейкой, а не поверхностью.
//
// Шторка. Одна на всё приложение — как у Whoosh: всегда снизу, сверху
// ручка-грабер, закрывается свайпом вниз, тапом по затемнению или кнопкой
// внизу содержимого. Крестиков нет: выход всегда в одном месте, и палец
// не ищет его по углам.
//
// Свайп закрывает только от верха прокрутки: пока содержимое листается,
// жест принадлежит списку, а не шторке. Иначе длинный паспорт нельзя было бы
// прочитать до конца — любая попытка проскроллить закрывала бы его.
//
// Панель следует за пальцем — обрыв без обратной связи читается как глюк,
// а не как жест.
//
// ── Как она приходит и уходит ───────────────────────────────────────────────
//
// Раньше шторка появлялась и пропадала кадром: `v-if` без перехода. Панель
// без движения не сообщает, откуда она взялась и куда делась, — экран просто
// подменяется, и человек теряет место, на котором стоял.
//
// Кривая `cubic-bezier(0.32, 0.72, 0, 1)` — та же, по которой ездит системная
// шторка в iOS: почти весь путь проходится в первой трети времени, дальше
// панель мягко доезжает. Поэтому движение читается как вес предмета,
// а не как равномерная анимация.
//
// Уход короче прихода (0,3 против 0,42 с). Появление показывает новое и может
// себе позволить быть заметным; закрытие человек уже решил — тянуть его
// значит держать его на месте, где он больше не хочет быть.
//
// Смещение пальцем передаётся переменной `--gr-dy`, а не инлайновым
// `transform`. Инлайновый стиль сильнее любого класса: с ним панель, брошенная
// за порогом, дёргалась бы обратно наверх и только потом уезжала вниз.
// С переменной класс ухода перебивает её штатно, и панель уезжает с того
// места, где её отпустили.

// ⚠ Шторка уезжает в `body`, то есть наружу оболочки, и набор токенов раздела
// до неё не долетает. Поэтому раздел со своим холстом передаёт его сюда сам:
// шторка выезжает из страницы и является её продолжением, а белая панель,
// выехавшая из почти чёрной страницы, читается переходом в другое приложение
// и бьёт по глазам в темноте. Содержимое внутри собрано на токенах и одевается
// вместе с ней.
const props = defineProps({
  open: { type: Boolean, default: false },
  theme: { type: String, default: '' },
})
const emit = defineEmits(['close'])

// Замок страницы под шторкой — общий с календарём выбора даты, поэтому
// живёт модулем `composables/pageLock.js`; почему он нужен — там же.
watch(() => props.open, (v) => lockPage(v), { immediate: true })
// Шторка может уйти вместе с экраном, не закрывшись: замок обязан сняться
// и в этом случае, иначе страница остаётся замороженной навсегда.
onBeforeUnmount(() => { if (props.open) lockPage(false) })

const panel = ref(null)
const dy = ref(0)
const dragging = ref(false)
let startY = null

// ⚠ БРАУЗЕР ТЕЛЕГРАМА (D-1137, 29.09, находка Н-191). Встроенный браузер
// Телеграма сворачивается целиком жестом вниз, если прокрутка под пальцем
// стоит на самом верху, — и панель шторки с длинным содержимым прокручивается
// сама, отдельно от страницы. На iPhone Михаила жест вниз по шторке «Михаил
// и Павел» сворачивал весь браузер вместо шторки. Поэтому панель, которой
// есть что листать, держится на NUDGE пикселей ниже верха: при подъёме,
// после перехода и когда прокрутка успокоилась у верха. Для жеста «тащу
// шторку вниз» эти пиксели — всё ещё верх. Ручка прилипает к верху панели,
// сдвиг на два пикселя не виден.
const NUDGE = 2
function nudgePanel() {
  const el = panel.value
  if (!el || el.scrollHeight - el.clientHeight <= NUDGE) return
  if (el.scrollTop < NUDGE) el.scrollTop = NUDGE
}
let settle = 0
function onScroll() {
  clearTimeout(settle)
  settle = setTimeout(nudgePanel, 160)
}
watch(panel, (el) => { if (el) nextTick(nudgePanel) })
onBeforeUnmount(() => clearTimeout(settle))

function onTouchStart(e) {
  // Жест берётся только когда содержимое стоит на верху: иначе это скролл.
  if (panel.value && panel.value.scrollTop > NUDGE) { startY = null; return }
  startY = e.touches[0].clientY
  dragging.value = false
}

function onTouchMove(e) {
  if (startY === null) return
  const delta = e.touches[0].clientY - startY
  // Палец пошёл вверх — жест принадлежит содержимому, шторка его отпускает
  // и больше в него не вмешивается до следующего касания.
  if (delta <= 0 && !dragging.value) { startY = null; dy.value = 0; return }
  if (delta > 6) dragging.value = true
  dy.value = Math.max(0, delta)
  // ⚠ Отменяем СРАЗУ, с первого пикселя вниз, а не после порога в шесть.
  // Порог решал, поехала ли панель за пальцем; отмена решает, поедет ли
  // страница под ней. Пропущенные первые пиксели и запускали отскок iOS.
  if (e.cancelable) e.preventDefault()
}

function onTouchEnd() {
  const closing = dragging.value && dy.value > 80
  dragging.value = false
  startY = null
  if (closing) emit('close')
  else dy.value = 0
}
</script>

<template>
  <Teleport to="body">
    <Transition name="gr-sheet" @after-enter="nudgePanel" @after-leave="dy = 0">
      <div
        v-if="open"
        class="gr-sheet-overlay z-[60] flex items-end justify-center"
        role="presentation"
        :data-theme="theme || null"
      >
        <!-- Затемнение занимает оверлей целиком, а оверлей нарочно выведен
             за края экрана (`main.css`, `.gr-sheet-overlay`): и слабая полоса
             размытия по борту, и любой остаточный отскок страницы остаются
             за экраном. Своих отрицательных полей у затемнения больше нет —
             двух источников бортика на один слой не бывает. -->
        <div
          class="gr-sheet-scrim absolute inset-0 bg-[var(--scrim)] backdrop-blur-sm"
          @click="emit('close')"
        ></div>
        <div
          ref="panel"
          class="gr-sheet-panel gr-sheet-max relative w-full max-w-[430px] overflow-y-auto
                 rounded-t-2xl bg-[var(--sheet)] px-4"
          :class="dragging ? 'is-dragging' : ''"
          :style="{ '--gr-dy': `${dy}px` }"
          @scroll.passive="onScroll"
          @touchstart.passive="onTouchStart"
          @touchmove="onTouchMove"
          @touchend="onTouchEnd"
          @touchcancel="onTouchEnd"
        >
          <!-- Ручка: видимое обещание, что шторку можно утащить вниз. -->
          <div class="sticky top-0 z-10 flex justify-center bg-[var(--sheet)] pb-2 pt-2.5" aria-hidden="true">
            <span class="h-[4px] w-9 rounded-full" :style="{ background: 'var(--line)' }"></span>
          </div>
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* Клавиатуру держит не панель, а её оверлей: `.gr-sheet-overlay` встаёт
   ровно по видимой области экрана (`visualViewport`), поэтому низ панели
   всегда над клавиатурой. Отсюда и высота в процентах — от оверлея,
   а не от окна: окно при открытой клавиатуре остаётся прежним и врёт. */
.gr-sheet-panel {
  padding-bottom: max(1rem, env(safe-area-inset-bottom));
  /* ⚠ Высоту и запрет перетекания прокрутки держит класс `.gr-sheet-max`
     в `main.css` — один на все четыре шторки приложения. Здесь их нет
     намеренно: описанный дважды класс перебивается scoped-стилем молча. */
  transform: translateY(var(--gr-dy, 0px));
  transition: transform 0.32s cubic-bezier(0.32, 0.72, 0, 1);
  will-change: transform;
}

/* Пока панель под пальцем, она обязана идти ровно за ним: любая длительность
   здесь читается как залипание. */
.gr-sheet-panel.is-dragging {
  transition: none;
}

.gr-sheet-enter-active .gr-sheet-panel {
  transition: transform 0.42s cubic-bezier(0.32, 0.72, 0, 1);
}
.gr-sheet-leave-active .gr-sheet-panel {
  transition: transform 0.3s cubic-bezier(0.32, 0.72, 0, 1);
}

.gr-sheet-enter-from .gr-sheet-panel,
.gr-sheet-leave-to .gr-sheet-panel {
  transform: translateY(100%);
}

.gr-sheet-scrim {
  transition: opacity 0.3s ease;
}
.gr-sheet-enter-from .gr-sheet-scrim,
.gr-sheet-leave-to .gr-sheet-scrim {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .gr-sheet-panel,
  .gr-sheet-enter-active .gr-sheet-panel,
  .gr-sheet-leave-active .gr-sheet-panel,
  .gr-sheet-scrim {
    transition: none;
  }
}
</style>
