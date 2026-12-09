<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'

// Пилюля подвала с Ультры: связка, крестик, вторая связка, кружок с точками.
// Слева «Честная цифра» (неподвижный кадр 04), справа «Ранскеил». Кружок раскрывает текст.

const open = ref(false)
const note = ref<HTMLElement | null>(null)

function toggle() {
  open.value = !open.value
}

watch(open, (value) => {
  if (!value) return
  nextTick(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.setTimeout(() => {
      note.value?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
    }, reduce ? 0 : 720)
  })
})
</script>

<template>
  <footer class="partner">
    <div class="pill">
      <span class="spacer" aria-hidden="true" />
      <div class="pair">
        <RouterLink class="ch" to="/" aria-label="Честная цифра, на главную">
          <span class="stamp" aria-hidden="true" />
          <span class="ch-name">
            <span>честная</span>
            <span>цифра</span>
          </span>
        </RouterLink>
        <span class="cross" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="0.9" stroke-linecap="square">
            <line x1="5" y1="5" x2="27" y2="27" />
            <line x1="27" y1="5" x2="5" y2="27" />
          </svg>
        </span>
        <a class="rs" href="https://runscale.ru/" target="_blank" rel="noopener noreferrer" aria-label="Ранскеил">
          <span class="rs-chevron" aria-hidden="true" />
          <span class="rs-word">РАНСКЕИЛ</span>
        </a>
      </div>
      <button
        type="button"
        class="toggle"
        :class="{ open }"
        :aria-expanded="open"
        aria-controls="partner-note"
        :aria-label="open ? 'Скрыть подробнее' : 'Показать подробнее'"
        @click="toggle"
      >
        <span class="dots">
          <span class="dot" />
          <span class="dot" />
          <span class="dot" />
        </span>
      </button>
    </div>
    <div id="partner-note" ref="note" class="reveal" :class="{ open }" :inert="open ? undefined : true">
      <div class="clip">
        <div class="card">
          <p>О чём говорят цифры? Как принять точное и быстрое решение?</p>
          <p>Контроль над риском — это цифра, которой веришь, и быстрый ответ, который приходит вовремя. Словами это описать трудно, поэтому Честная цифра это делает. Каждый день.</p>
          <p>Точная и быстрая аналитика Честной цифры каждый день становится стандартом бизнес-аналитики благодаря технологиям <a href="https://runscale.ru/" target="_blank" rel="noopener noreferrer">Ранскеил</a>.</p>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.partner {
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  padding: 16px 16px 32px;
  box-sizing: border-box;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  color: var(--dark-ink);
}
.pill {
  display: grid;
  grid-template-columns: clamp(36px, 8vw, 40px) minmax(0, 1fr) clamp(36px, 8vw, 40px);
  align-items: center;
  width: 100%;
  padding: 12px clamp(14px, 3vw, 18px);
  box-sizing: border-box;
  background: var(--dark-card);
  border: 1px solid var(--dark-hairline);
  border-radius: 999px;
  box-shadow: 0 8px 28px var(--dark-shadow);
}
.pair {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(10px, 2.4vw, 18px);
  min-width: 0;
}
.ch,
.rs {
  display: inline-flex;
  align-items: center;
  flex-shrink: 1;
  min-width: 0;
  color: inherit;
  text-decoration: none;
}
.ch { gap: 8px; }
.stamp {
  width: clamp(24px, 5vw, 32px);
  height: clamp(24px, 5vw, 32px);
  flex-shrink: 0;
  display: block;
  background: currentColor;
  -webkit-mask: url('/brand/honest-digit.svg') center / contain no-repeat;
  mask: url('/brand/honest-digit.svg') center / contain no-repeat;
}
.ch-name {
  display: flex;
  flex-direction: column;
  font-weight: 500;
  font-size: clamp(11px, 2.6vw, 14px);
  line-height: 0.95;
  letter-spacing: 0.01em;
}
.cross {
  display: inline-flex;
  flex-shrink: 0;
  color: var(--dark-ink);
}
.cross svg { display: block; }
.rs {
  gap: 0.22em;
  flex-shrink: 0;
  font-family: 'Ranscale Display', 'Helvetica Neue Condensed', Impact, sans-serif;
  font-weight: 700;
  font-size: clamp(15px, 3.6vw, 22px);
  line-height: 1;
  white-space: nowrap;
}
.rs-chevron {
  display: block;
  flex: none;
  height: 0.73em;
  width: calc(0.73em * 1080 / 923.72);
  background: currentColor;
  -webkit-mask: url('/brand/runscale_chevron.svg') center / contain no-repeat;
  mask: url('/brand/runscale_chevron.svg') center / contain no-repeat;
}
.rs-word {
  display: block;
  line-height: 0.76;
}
.toggle {
  justify-self: end;
  width: clamp(32px, 7vw, 38px);
  height: clamp(32px, 7vw, 38px);
  border: 0;
  border-radius: 50%;
  padding: 0;
  background: var(--dark-card-raise);
  color: var(--dark-ink);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.toggle:focus-visible {
  outline: 2px solid var(--dark-ink);
  outline-offset: 2px;
}
.dots {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  transition: transform 400ms cubic-bezier(0.4, 0, 0.2, 1);
}
.toggle.open .dots { transform: rotate(90deg); }
.dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: currentColor;
}
.dot:nth-child(1) { animation: dot1 5.5s ease-in-out infinite; }
.dot:nth-child(2) { animation: dot2 5.5s ease-in-out infinite; }
.dot:nth-child(3) { animation: dot3 5.5s ease-in-out infinite; }
.toggle.open .dot { animation: none; }
.reveal {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  margin-top: 0;
  transition:
    grid-template-rows 700ms cubic-bezier(0.4, 0, 0.2, 1),
    opacity 400ms ease,
    margin-top 400ms ease;
}
.reveal.open {
  grid-template-rows: 1fr;
  opacity: 1;
  margin-top: 14px;
}
.clip {
  min-height: 0;
  overflow: hidden;
  border-radius: 22px;
  background: var(--dark-card);
}
.card {
  padding: clamp(22px, 5vw, 28px) clamp(20px, 5vw, 26px);
  border-radius: 22px;
  text-align: center;
  background: var(--dark-card);
  border: 1px solid var(--dark-hairline);
  box-shadow: 0 8px 28px var(--dark-shadow);
}
.card p {
  margin: 14px auto 0;
  max-width: 30rem;
  font-size: clamp(16px, 3.8vw, 18px);
  font-weight: 500;
  line-height: 1.5;
  text-wrap: pretty;
}
.card p:first-child { margin-top: 0; }
.card a {
  color: inherit;
  text-decoration-line: underline;
  text-decoration-style: solid;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.12em;
}
.card a:focus-visible {
  outline: 2px solid var(--dark-ink);
  outline-offset: 2px;
}
@keyframes dot1 {
  0%, 9%, 36%, 45%, 82%, 100% { transform: translateY(0); }
  14%, 55%, 75% { transform: translateY(-3px); }
  24%, 65% { transform: translateY(3px); }
}
@keyframes dot2 {
  0%, 9%, 35%, 45%, 82%, 100% { transform: translateY(0); }
  19%, 65% { transform: translateY(-3px); }
  29%, 55%, 75% { transform: translateY(3px); }
}
@keyframes dot3 {
  0%, 9%, 40%, 45%, 82%, 100% { transform: translateY(0); }
  24%, 55%, 75% { transform: translateY(-3px); }
  33%, 65% { transform: translateY(3px); }
}
@media (prefers-reduced-motion: reduce) {
  .dot { animation: none; }
  .dots, .reveal { transition: none; }
}
@supports (text-box: trim-both cap alphabetic) {
  .rs-word { text-box: trim-both cap alphabetic; line-height: 1; }
}
</style>

<style>
@font-face {
  font-family: 'Ranscale Display';
  src: url('/fonts/UniversLTCYR-67BoldCond.woff2') format('woff2');
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
</style>

<style>
/* Полоска инвайта fixed внизу — не наезжает на пилюлю Ранскеил. */
body:has(.inv-bar) footer.partner {
  padding-bottom: calc(
    32px + var(--invite-bar-gap, 12px) + var(--invite-bar-reserve, 76px) + env(safe-area-inset-bottom, 0px)
  );
}
</style>
