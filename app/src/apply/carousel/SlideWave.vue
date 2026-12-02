<script setup lang="ts">
// @ts-nocheck
// Строка слайда: набор волной и маркер якорей — функции `разметка` и `волна`
// из перенесённого `typeWave.js`, тот же приём, что `WaveText` во входе Трека.
// Своя обёртка вместо копии `WaveText` по двум причинам (UD-20):
//   • имена контуров в заголовке К1 красятся цветом своего кольца
//     (`tint`, как строка под кольцами на странице Ультры), а `WaveText`
//     умеет только маркер;
//   • строка стоит набранной сразу (`play = false`) или набирается волной
//     один раз, когда карусель раскрывает карточку (UD-38); обратно
//     в `false` карусель её не переводит.
import { onMounted, ref, watch } from 'vue'
import { разметка, волна } from '../ultra/composables/typeWave.js'

const props = withDefaults(defineProps<{
  text: string
  tint?: Record<string, string>
  step?: number
  delay?: number
  play?: boolean
  tag?: string
}>(), { tint: () => ({}), step: 8, delay: 0, play: false, tag: 'p' })

// Тона колец — как `TONE` в `ContourRings.vue`.
const TONE: Record<string, string> = {
  blue: 'var(--action-text)',
  green: 'var(--positive)',
  amber: 'var(--warning)',
}

const el = ref<HTMLElement | null>(null)
const plain = (t: string) => String(t || '').replace(/\[\[(.+?)\]\]/g, '$1')

function html(): string {
  let h = разметка(props.text)
  // Ключи — слова кириллицей; в тегах разметки кириллицы нет, поэтому
  // подстановка по тексту не заденет разметку.
  Object.entries(props.tint).forEach(([word, tone]) => {
    h = h.split(word).join(`<span style="color: ${TONE[tone] || 'inherit'}">${word}</span>`)
  })
  return h
}

function render() {
  if (!el.value) return
  if (props.play) волна(el.value, html(), props.step, props.delay)
  else el.value.innerHTML = html()
}

onMounted(render)
watch(() => [props.text, props.play, props.delay], render)
</script>

<template>
  <component
    :is="tag"
    ref="el"
    class="gr-wave"
    :class="play ? '' : 'sw-still'"
    :aria-label="plain(text)"
  />
</template>

<style scoped>
/* Набранная сразу строка: маркер стоит прокрашенным без прохода. Плашка
   в карусели — ступень градиента на всю коробку (UD-38, `UltraCarousel.vue`),
   поэтому прокрашенная — 100 % на 100 %. Класс `.gr-wave` в селекторе
   поднимает вес над правилом карусели `.uc .gr-wave mark`: иначе при
   `prefers-reduced-motion` маркер оставался непрокрашенным. */
.gr-wave.sw-still :deep(mark) {
  animation: none;
  background-size: 100% 100%;
}
</style>
