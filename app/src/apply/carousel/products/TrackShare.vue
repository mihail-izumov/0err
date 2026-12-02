<!-- Шторка «Поделитесь ростом» Трека — месяц по ссылке, с суммами или без (UL-15, UD-135).
     Его слово 10.10, 17:12, п. 7: «проверь по странице описания Трека, которую ты сделал — кажется, надо добавить слайды
     на главную в слайдер Трека». На странице Трека группа «Поделиться ростом» есть, в слайдах Трека её не было.

     Источник — первая шторка отправки месяца gderost `components/share/SharePreviewSheet.vue`: заголовок, три строки
     с галочкой, переключатель «Показать выручку» с подстрочником адресата и строка о ключе. Слова приходят из генерата
     `trackIntro.json` (`node tools/онбординг-трека.mjs` читает их из шторки и `i18n/share.js`).

     ⚠ ЧЕМ ОТЛИЧАЕТСЯ ОТ ИСТОЧНИКА, НАЗВАНО ВСЛУХ:
       · в Треке переключатель жмёт человек; здесь он включается сам через полторы секунды и выключается на новом круге
         показа — видно оба положения и кому годится каждое;
       · с включённой выручкой встаёт четвёртая строка «Факт, прогноз и сколько осталось до плана» — что добавляется
         в ссылку с суммами (`СПРАВКА-Трек.md`, «Поделиться ростом»; в Треке это видно следующим шагом, в предпросмотре);
       · кнопки «Предпросмотр» нет: на слайде нажимать нечего. -->
<script setup lang="ts">
// @ts-nocheck
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Check } from 'lucide-vue-next'
import INTRO from '../trackIntro.json'
import { TRACK_SHARE_FULL } from '../products'

const props = withDefaults(defineProps<{ cycle?: number }>(), { cycle: 0 })
const S = INTRO.share

const on = ref(false)
let timers: ReturnType<typeof setTimeout>[] = []
let loop: ReturnType<typeof setInterval> | null = null
const reduced = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
function play() {
  timers.forEach(clearTimeout)
  timers = []
  on.value = false
  if (reduced) { on.value = true; return }
  timers.push(setTimeout(() => { on.value = true }, 1500))
}
onMounted(() => {
  play()
  if (props.cycle && !reduced) loop = setInterval(play, props.cycle)
})
onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  if (loop) clearInterval(loop)
})
</script>

<template>
  <article class="ts gr-solid gr-rim" data-anchor="track-share">
    <p class="ts-h">{{ S.title }}</p>
    <ul class="ts-rows">
      <li v-for="r in S.rows" :key="r"><Check class="ts-ic" :stroke-width="3" aria-hidden="true" /><span>{{ r }}</span></li>
      <!-- Строка выручки держит место в обоих положениях: без этого переключатель прыгал бы при включении. -->
      <li class="ts-extra" :class="{ on }" :aria-hidden="!on"><Check class="ts-ic" :stroke-width="3" aria-hidden="true" /><span>{{ TRACK_SHARE_FULL }}</span></li>
    </ul>
    <div class="ts-sw" role="img" :aria-label="`${S.toggle}: ${on ? S.fullNote : S.growthNote}`">
      <span class="ts-sw-t">
        <b>{{ S.toggle }}</b>
        <Transition name="ts-note" mode="out-in"><small :key="on ? 'full' : 'growth'">{{ on ? S.fullNote : S.growthNote }}</small></Transition>
      </span>
      <span class="ts-tg" :class="{ on }" aria-hidden="true"><span /></span>
    </div>
    <p class="ts-key">{{ S.keyNote }}</p>
  </article>
</template>

<style scoped>
.ts { border-radius: 20px; padding: 18px 16px; background: var(--surface); text-align: left; }
.ts-h { margin: 0; font-size: 1.125rem; font-weight: 700; line-height: 1.25; color: var(--text); }
.ts-rows { list-style: none; margin: 12px 0 0; padding: 0; display: grid; gap: 8px; }
.ts-rows li { display: flex; align-items: flex-start; gap: 8px; font-size: 0.9375rem; line-height: 1.35; color: var(--text-secondary); }
.ts-ic { width: 16px; height: 16px; flex: none; margin-top: 2px; color: var(--action-text); }
.ts-extra { opacity: 0; transform: translateY(6px); transition: opacity 0.4s ease, transform 0.4s ease; }
.ts-extra.on { opacity: 1; transform: none; }
.ts-sw { margin-top: 14px; display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 16px; background: var(--surface-2); }
.ts-sw-t { flex: 1; min-width: 0; display: grid; gap: 2px; }
.ts-sw-t b { font-size: 0.9375rem; font-weight: 600; color: var(--text); }
/* Место под две строки подстрочника держится в обоих положениях, как в Треке. */
.ts-sw-t small { min-height: 2.6em; font-size: 0.8125rem; line-height: 1.3; color: var(--text-muted); }
.ts-tg { position: relative; width: 51px; height: 31px; flex: none; border-radius: 999px; background: var(--line); transition: background 0.3s ease; }
.ts-tg span { position: absolute; top: 2px; left: 2px; width: 27px; height: 27px; border-radius: 50%; background: var(--surface); transition: left 0.3s ease; }
.ts-tg.on { background: var(--action); }
.ts-tg.on span { left: 22px; }
.ts-key { margin: 10px 0 0; font-size: 0.8125rem; line-height: 1.35; color: var(--text-muted); }
.ts-note-enter-active, .ts-note-leave-active { transition: opacity 0.2s ease; }
.ts-note-enter-from, .ts-note-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .ts-extra, .ts-tg, .ts-tg span { transition: none; }
}
</style>
