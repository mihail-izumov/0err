<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const props = defineProps<{
  hero: HTMLElement | null
  target: HTMLElement | null
  landEnd?: HTMLElement | null
}>()

const root = ref<HTMLButtonElement | null>(null)
const isUp = ref(false)
const hidden = ref(false)
const sumEdit = ref(false)
let signHold = false
let signWas = 0
let raf = 0

const LETTER: Record<string, string[]> = {
  Б: ['111', '100', '110', '101', '111'],
  О: ['111', '101', '101', '101', '111'],
  Л: ['0111', '0101', '0101', '0101', '1101'],
  Ь: ['100', '100', '110', '101', '111'],
  Ш: ['10101', '10101', '10101', '10101', '11111'],
  Е: ['111', '100', '110', '100', '111'],
  М: ['10001', '11011', '10101', '10001', '10001'],
  Н: ['1001', '1001', '1111', '1001', '1001'],
}

function dotWord(text: string, className: string): string {
  const cells: [number, number][] = []
  let x = 0
  for (let i = 0; i < text.length; i += 1) {
    const rows = LETTER[text[i]]
    if (!rows) continue
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < rows[r].length; c += 1) {
        if (rows[r][c] === '1') cells.push([x + c, r])
      }
    }
    x += rows[0].length + 1
  }
  const circles = cells.map(([cx, cy]) => `<circle cx="${cx * 3 + 1}" cy="${cy * 3 + 1}" r="1"/>`).join('')
  const width = (x - 2) * 3 + 2
  return `<svg class="${className}" viewBox="0 0 ${width} 14" width="${width}" height="14" fill="currentColor" aria-hidden="true">${circles}</svg>`
}

const wordPlus = dotWord('БОЛЬШЕ', 'word-plus')
const wordMinus = dotWord('МЕНЬШЕ', 'word-minus')

function onFirstScreen(): boolean {
  const hero = props.hero
  if (!hero) return true
  return hero.getBoundingClientRect().top > -hero.offsetHeight * 0.35
}

function belowTransparent(): boolean {
  const el = props.landEnd ?? document.getElementById('transparent')
  if (!el) return false
  // Низ «Всё прозрачно» выше низа окна — пользователь уже в подвале.
  return el.getBoundingClientRect().bottom < window.innerHeight
}

function setSign(minus: boolean) {
  isUp.value = minus
  root.value?.setAttribute('aria-label', minus ? 'Меньше' : 'Больше')
}

function frame() {
  hidden.value = belowTransparent()
  const minus = !onFirstScreen()
  const now = window.scrollY
  if (signHold) {
    const against = isUp.value ? now < signWas - 2 : now > signWas + 2
    if (isUp.value === minus) signHold = false
    else if (against) {
      signHold = false
      setSign(minus)
    }
  } else if (isUp.value !== minus) {
    setSign(minus)
  }
  signWas = now
  raf = window.requestAnimationFrame(frame)
}

function onClick() {
  const smooth = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  const toMinus = !isUp.value
  setSign(toMinus)
  signHold = true
  signWas = window.scrollY
  if (toMinus) {
    const title = document.getElementById('check-buy-title')
    const anchor = props.target ?? document.getElementById('home-more-land')
    const node = title ?? anchor
    if (node) {
      const margin = title
        ? 104
        : Number.parseFloat(getComputedStyle(anchor ?? node).scrollMarginTop) || 96
      const top = node.getBoundingClientRect().top + window.scrollY - margin
      window.scrollTo({ top: Math.max(0, top), behavior: smooth })
    }
  } else if (props.hero) {
    const top = props.hero.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: Math.max(0, top), behavior: smooth })
  }
}

let sumWatch: MutationObserver | null = null

function syncSumEdit() {
  sumEdit.value = document.documentElement.classList.contains('sum-edit')
}

onMounted(() => {
  setSign(!onFirstScreen())
  syncSumEdit()
  sumWatch = new MutationObserver(syncSumEdit)
  sumWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  raf = window.requestAnimationFrame(frame)
})

onUnmounted(() => {
  window.cancelAnimationFrame(raf)
  sumWatch?.disconnect()
})
</script>

<template>
  <button
    ref="root"
    type="button"
    class="land-more"
    :class="{ 'is-up': isUp, 'is-hidden': hidden || sumEdit }"
    :aria-hidden="hidden || sumEdit ? 'true' : undefined"
    :tabindex="hidden || sumEdit ? -1 : undefined"
    aria-label="Больше"
    @click="onClick"
  >
    <span class="land-word" v-html="wordPlus + wordMinus" />
    <span class="land-round" aria-hidden="true">
      <svg viewBox="0 0 44 44" width="44" height="44" fill="currentColor" aria-hidden="true">
        <circle cx="22" cy="1" r="1" /><circle cx="24.99" cy="1.21" r="1" /><circle cx="27.92" cy="1.85" r="1" />
        <circle cx="30.72" cy="2.9" r="1" /><circle cx="33.35" cy="4.33" r="1" /><circle cx="35.75" cy="6.13" r="1" />
        <circle cx="37.87" cy="8.25" r="1" /><circle cx="39.67" cy="10.65" r="1" /><circle cx="41.1" cy="13.28" r="1" />
        <circle cx="42.15" cy="16.08" r="1" /><circle cx="42.79" cy="19.01" r="1" /><circle cx="43" cy="22" r="1" />
        <circle cx="42.79" cy="24.99" r="1" /><circle cx="42.15" cy="27.92" r="1" /><circle cx="41.1" cy="30.72" r="1" />
        <circle cx="39.67" cy="33.35" r="1" /><circle cx="37.87" cy="35.75" r="1" /><circle cx="35.75" cy="37.87" r="1" />
        <circle cx="33.35" cy="39.67" r="1" /><circle cx="30.72" cy="41.1" r="1" /><circle cx="27.92" cy="42.15" r="1" />
        <circle cx="24.99" cy="42.79" r="1" /><circle cx="22" cy="43" r="1" /><circle cx="19.01" cy="42.79" r="1" />
        <circle cx="16.08" cy="42.15" r="1" /><circle cx="13.28" cy="41.1" r="1" /><circle cx="10.65" cy="39.67" r="1" />
        <circle cx="8.25" cy="37.87" r="1" /><circle cx="6.13" cy="35.75" r="1" /><circle cx="4.33" cy="33.35" r="1" />
        <circle cx="2.9" cy="30.72" r="1" /><circle cx="1.85" cy="27.92" r="1" /><circle cx="1.21" cy="24.99" r="1" />
        <circle cx="1" cy="22" r="1" /><circle cx="1.21" cy="19.01" r="1" /><circle cx="1.85" cy="16.08" r="1" />
        <circle cx="2.9" cy="13.28" r="1" /><circle cx="4.33" cy="10.65" r="1" /><circle cx="6.13" cy="8.25" r="1" />
        <circle cx="8.25" cy="6.13" r="1" /><circle cx="10.65" cy="4.33" r="1" /><circle cx="13.28" cy="2.9" r="1" />
        <circle cx="16.08" cy="1.85" r="1" /><circle cx="19.01" cy="1.21" r="1" />
        <g class="sign-bar">
          <circle cx="7" cy="22" r="1" /><circle cx="10" cy="22" r="1" /><circle cx="13" cy="22" r="1" />
          <circle cx="16" cy="22" r="1" /><circle cx="19" cy="22" r="1" /><circle cx="22" cy="22" r="1" />
          <circle cx="25" cy="22" r="1" /><circle cx="28" cy="22" r="1" /><circle cx="31" cy="22" r="1" />
          <circle cx="34" cy="22" r="1" /><circle cx="37" cy="22" r="1" />
        </g>
        <g class="sign-stem">
          <circle cx="22" cy="7" r="1" /><circle cx="22" cy="10" r="1" /><circle cx="22" cy="13" r="1" />
          <circle cx="22" cy="16" r="1" /><circle cx="22" cy="19" r="1" /><circle cx="22" cy="25" r="1" />
          <circle cx="22" cy="28" r="1" /><circle cx="22" cy="31" r="1" /><circle cx="22" cy="34" r="1" />
          <circle cx="22" cy="37" r="1" />
        </g>
      </svg>
    </span>
  </button>
</template>

<style scoped>
.land-more {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  border: 0;
  background: transparent;
  padding: 0;
  font: inherit;
  font-size: 17px;
  font-weight: 600;
  color: var(--light-muted);
  cursor: pointer;
  transition: opacity 220ms ease, visibility 220ms ease;
}
.land-more.is-hidden {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}
.land-round {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  background: transparent;
}
.land-round svg {
  display: block;
  width: 44px;
  height: 44px;
  fill: currentColor;
}
.land-word {
  display: flex;
  justify-content: center;
  min-height: 14px;
}
.land-word :deep(svg) {
  display: block;
  width: auto;
  height: 14px;
  fill: currentColor;
}
.land-word :deep(.word-minus) {
  display: none;
}
.land-more.is-up .land-word :deep(.word-plus) {
  display: none;
}
.land-more.is-up .land-word :deep(.word-minus) {
  display: block;
}
.sign-stem {
  transform-box: view-box;
  transform-origin: center;
  transition: transform 520ms cubic-bezier(0.45, 0.05, 0.2, 1);
}
.land-more.is-up .sign-stem {
  transform: rotate(90deg);
}
@media (prefers-reduced-motion: reduce) {
  .sign-stem {
    transition: none;
  }
  .land-more.is-up .sign-stem {
    opacity: 0;
    transform: none;
  }
}
.land-more:hover {
  color: var(--light-ink);
}
.land-more.is-up,
.land-more.is-up:hover {
  color: var(--light-ink);
}
.land-more:focus-visible {
  outline: 2px solid var(--light-ink);
  outline-offset: 4px;
  border-radius: 8px;
}
@media (max-width: 999px) {
  .land-more {
    position: static;
    width: 100%;
    margin-top: 20px;
  }
}
@media (min-width: 1000px) {
  .land-more {
    position: fixed;
    z-index: 6;
    left: 50%;
    bottom: max(28px, env(safe-area-inset-bottom));
    transform: translateX(-50%);
  }
}
</style>