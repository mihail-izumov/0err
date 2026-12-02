<script setup lang="ts">
// @ts-nocheck
// Instr.vue — прибор: число или класс точками в синей плашке (UD-119, gderost D-1272). Его слово 09.10, 18:05, п. 13:
// «петли роста, чекап и дни поставь в бейджи синие, например, чтобы было видно, как ключевые приборы на панели пилота
// истребителя — не иконки или просто текст»; п. 24: «букву типа L по центру синей квадратной плашки»; п. 37: «большой X
// и цифра — внутри бейджа (меняет цвет в зависимости от ситуации…)». Плашка синяя у выбранного, у невыбранного —
// светлая с синими точками: состояние видно цветом, как у переключателя. Подпись — под плашкой, если передана.
import DotGlyph from './DotGlyph.vue'

// UD-120: размер `tx` — плашка в строку текста (имя модели через `Tx.vue`); `xs` крупнее прежнего — буква класса
// в 22 px читалась крапинкой.
withDefaults(defineProps<{ value: string; label?: string; on?: boolean; size?: 'tx' | 'xs' | 'sm' | 'md' | 'lg' }>(), { on: true, size: 'md' })
</script>

<template>
  <span class="in" :class="[size, { on }]">
    <span class="in-plate"><DotGlyph :value="value" /></span>
    <span v-if="label" class="in-l">{{ label }}</span>
  </span>
</template>

<style scoped>
.in { display: inline-grid; justify-items: center; gap: 6px; min-width: 0; }
.in-plate { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; border-radius: 10px; background: var(--surface-2); color: var(--action); transition: background 160ms ease, color 160ms ease; }
.in.on .in-plate { background: var(--action); color: var(--action-ink); }
.in-l { font-size: 12px; line-height: 1.25; color: var(--text-muted); text-align: center; }
.xs .in-plate { min-width: 26px; height: 26px; padding: 0 4px; border-radius: 7px; font-size: 13px; }
/* UD-123 (п. 6): «ставить плашки ×1/×4 по центру слова Фокус/Ультра, чтобы подписи ниже были ближе к ним». Плашка
   выше строки, поэтому в строку она входит высотой в 1em и встаёт серединой на середину заглавных; выступ сверху и снизу
   строку не раздвигает, и подпись под именем стоит так же близко, как без плашки. */
.in.tx { display: inline-flex; align-items: center; height: 1em; vertical-align: middle; position: relative; top: -0.08em; }
.tx .in-plate { font-size: 0.7em; min-width: 1.9em; height: 1.9em; padding: 0 0.4em; border-radius: 0.45em; }
.sm .in-plate { min-width: 40px; height: 40px; padding: 0 9px; border-radius: 10px; font-size: 20px; }
.md .in-plate { min-width: 52px; height: 52px; padding: 0 11px; border-radius: 13px; font-size: 26px; }
.lg .in-plate { min-width: 72px; height: 72px; padding: 0 14px; border-radius: 16px; font-size: 38px; }
</style>
