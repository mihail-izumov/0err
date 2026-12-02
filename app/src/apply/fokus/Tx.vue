<script setup lang="ts">
// @ts-nocheck
// Tx.vue — строка, в которой знак модели «×N» стоит плашкой (UD-120, gderost D-1273). Его слово 09.10, 18:05, п. 37:
// «везде замени x текстовый на большой X и цифра — внутри бейджа (меняет цвет в зависимости от ситуации и всё в стиле
// точек…)». Одно правило — одно место (Н-44 gderost): имя модели в радиокнопке, в заголовке, в сравнении, в заказе и
// в шторке пишется через этот компонент, плашка — `Instr` размером `tx` (в строку текста). `on` — синяя плашка у
// выбранного, светлая у остального. Кнопки знака не несут: они называют вариант (UD-120), «×2» в тексте — «в разы».
import { computed } from 'vue'
import Instr from './Instr.vue'

const props = withDefaults(defineProps<{ t: string; on?: boolean }>(), { on: true })
// UD-124: плашка держится за последнее слово перед ней (баг на снимке 08:24 — в узкой строке «×1» уезжала на новую строку
// одна, отдельно от «Фокус»). Последнее слово и плашка стоят в одном неразрывном куске.
type Bit = { pre: string; word: string; plate?: string }
const bits = computed<Bit[]>(() => {
  const parts = props.t.split(/\s?(×\d+)/).filter((s) => s.length)
  const out: Bit[] = []
  for (let i = 0; i < parts.length; i++) {
    const s = parts[i]
    if (/^×\d+$/.test(s)) { out.push({ pre: '', word: '', plate: s }); continue }
    const next = parts[i + 1]
    if (next && /^×\d+$/.test(next)) {
      const k = s.lastIndexOf(' ')
      out.push({ pre: k >= 0 ? s.slice(0, k + 1) : '', word: k >= 0 ? s.slice(k + 1) : s, plate: next })
      i++
    } else out.push({ pre: s, word: '' })
  }
  return out
})
</script>

<template>
  <template v-for="(b, i) in bits" :key="i">{{ b.pre }}<span v-if="b.plate" class="tx-k">{{ b.word }}<Instr class="tx-i" :value="b.plate" :on="on" size="tx" role="img" :aria-label="b.plate.replace('×', 'икс ')" /></span></template>
</template>

<style scoped>
.tx-k { white-space: nowrap; }
.tx-i { margin-left: 0.32em; }
</style>
