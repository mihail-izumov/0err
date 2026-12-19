<script setup lang="ts">
import { Play, X } from 'lucide-vue-next'
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { reels, type Reel } from 'virtual:reels'

const current = ref<Reel | null>(null)
const started = ref(false)
const dialog = ref<HTMLDialogElement | null>(null)
const player = ref<HTMLVideoElement | null>(null)
const trackEl = ref<HTMLElement | null>(null)

const hasOverflow = ref(false)
const thumbWidth = ref(36)
const thumbOffset = ref(0)

let targetScrollLeft = 0
let animFrameId: number | null = null

function updateProgress() {
  const el = trackEl.value
  if (!el) return
  const maxScroll = el.scrollWidth - el.clientWidth
  if (maxScroll <= 2) {
    hasOverflow.value = false
    thumbWidth.value = 100
    thumbOffset.value = 0
    return
  }
  hasOverflow.value = true
  const ratio = el.clientWidth / el.scrollWidth
  const widthPct = Math.min(72, Math.max(24, ratio * 100))
  const progress = Math.min(1, Math.max(0, el.scrollLeft / maxScroll))
  thumbWidth.value = widthPct
  thumbOffset.value = progress * (100 - widthPct)
}

function stopSmoothScroll() {
  if (animFrameId !== null) {
    cancelAnimationFrame(animFrameId)
    animFrameId = null
  }
  if (trackEl.value) {
    targetScrollLeft = trackEl.value.scrollLeft
  }
}

function stepSmoothScroll() {
  const el = trackEl.value
  if (!el) {
    animFrameId = null
    return
  }
  const diff = targetScrollLeft - el.scrollLeft
  if (Math.abs(diff) < 0.6) {
    el.scrollLeft = targetScrollLeft
    animFrameId = null
    updateProgress()
    return
  }
  el.scrollLeft += diff * 0.16
  updateProgress()
  animFrameId = requestAnimationFrame(stepSmoothScroll)
}

function onTrackWheel(e: WheelEvent) {
  const el = trackEl.value
  if (!el) return
  const maxScroll = el.scrollWidth - el.clientWidth
  if (maxScroll <= 2) return
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.deltaY !== 0) {
    e.preventDefault()
    if (animFrameId === null) {
      targetScrollLeft = el.scrollLeft
    }
    targetScrollLeft = Math.min(maxScroll, Math.max(0, targetScrollLeft + e.deltaY * 1.15))
    if (animFrameId === null) {
      animFrameId = requestAnimationFrame(stepSmoothScroll)
    }
  }
}

function onTrackScroll() {
  if (animFrameId === null && trackEl.value) {
    targetScrollLeft = trackEl.value.scrollLeft
  }
  updateProgress()
}

function open(reel: Reel) {
  stopSmoothScroll()
  started.value = false
  current.value = reel
  nextTick(() => {
    dialog.value?.showModal()
    void player.value?.play()
  })
}

function close() {
  player.value?.pause()
  started.value = false
  if (dialog.value?.open) dialog.value.close()
  current.value = null
}

onMounted(() => {
  nextTick(() => {
    if (trackEl.value) {
      targetScrollLeft = trackEl.value.scrollLeft
    }
    updateProgress()
  })
  window.addEventListener('resize', updateProgress)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateProgress)
  stopSmoothScroll()
})
</script>

<template>
  <section v-if="reels.length" class="reels" aria-labelledby="home-reels-title">
    <h2 id="home-reels-title">
      <span>Выбрать проблему.</span>
      <span>Забрать решение.</span>
    </h2>
    <a
      class="channel"
      href="https://youtube.com"
      target="_blank"
      rel="noopener noreferrer"
    >
      <span class="label">Короткие разборы</span>
      <svg
        xmlns="http://w3.org"
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.275"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <g transform="translate(12.6 12) scale(0.5) translate(-12 -12)">
          <path
            stroke-width="2.55"
            d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"
          />
        </g>
      </svg>
    </a>
    <div
      ref="trackEl"
      class="track"
      @pointerdown="stopSmoothScroll"
      @wheel="onTrackWheel"
      @scroll.passive="onTrackScroll"
    >
      <div v-for="reel in reels" :key="reel.src" class="slot">
        <button
          type="button"
          class="card"
          :aria-label="`Смотреть: ${reel.title}`"
          @click="open(reel)"
        >
          <img v-if="reel.poster" class="shot" :src="reel.poster" alt="" />
          <video
            v-else
            class="shot"
            :src="`${reel.src}#t=0.5`"
            muted
            playsinline
            preload="metadata"
            disablePictureInPicture
            tabindex="-1"
            @contextmenu.prevent
          />
          <span class="play" aria-hidden="true">
            <Play :size="22" :stroke-width="2.2" />
          </span>
          <span class="caption">
            <span class="caption-text">{{ reel.title }}</span>
          </span>
        </button>
      </div>
    </div>

    <div v-if="hasOverflow" class="progress-wrap" aria-hidden="true">
      <div class="progress-track">
        <div
          class="progress-thumb"
          :style="{
            width: `${thumbWidth}%`,
            transform: `translateX(${(thumbOffset / thumbWidth) * 100}%)`,
          }"
        />
      </div>
    </div>

    <dialog ref="dialog" class="player" aria-label="Ролик" @cancel.prevent="close" @click.self="close">
      <button type="button" class="close" aria-label="Закрыть" @click="close">
        <X :size="22" :stroke-width="2" />
      </button>
      <div v-if="current" class="stage" @click.stop>
        <video
          ref="player"
          class="film"
          :src="current.src"
          :poster="current.poster"
          controls
          controlsList="nodownload noremoteplayback"
          disablePictureInPicture
          playsinline
          autoplay
          preload="metadata"
          @contextmenu.prevent
          @playing="started = true"
        />
        <img
          v-if="current.poster && !started"
          class="cover"
          :src="current.poster"
          alt=""
        />
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.reels {
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  padding: 40px 16px 24px;
  color: var(--light-ink);
  text-align: center;
  box-sizing: border-box;
}
.reels h2 {
  margin: 0;
  text-align: center;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: clamp(32px, 8vw, 44px);
  font-weight: 700;
  line-height: 1.04;
  letter-spacing: -0.03em;
}
.reels h2 span {
  display: block;
}
.channel {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 16px auto 15px;
  color: var(--light-quiet);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 17px;
  font-weight: 500;
  line-height: 1.45;
  letter-spacing: -0.01em;
  text-decoration: none;
  transition: color 0.2s ease;
}
.channel .label {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.channel svg {
  flex: none;
  transition: transform 0.2s ease;
}
.channel:hover,
.channel:focus-visible {
  color: var(--light-ink);
}
.channel:hover svg,
.channel:focus-visible svg {
  transform: translateX(2px);
}
.track {
  display: flex;
  justify-content: safe center;
  gap: 20px;
  width: 100vw;
  margin-left: calc(50% - 50vw);
  margin-bottom: -14px;
  overflow-x: auto;
  overflow-y: visible;
  scrollbar-width: none;
  padding: 20px 28px 46px;
  box-sizing: border-box;
  -webkit-overflow-scrolling: touch;
}
.track::-webkit-scrollbar {
  display: none;
}
@media (min-width: 740px) {
  .track {
    justify-content: flex-start;
    padding-left: max(24px, calc(50vw - 364px));
    padding-right: max(40px, calc(50vw - 364px));
  }
}
.slot {
  flex: none;
  border-radius: 16px;
  box-shadow:
    0 14px 32px -6px rgba(46, 54, 39, 0.11),
    0 2px 6px rgba(46, 54, 39, 0.04);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.slot:hover {
  transform: translateY(-2px);
  box-shadow:
    0 18px 38px -6px rgba(46, 54, 39, 0.15),
    0 4px 10px rgba(46, 54, 39, 0.05);
}
.card {
  position: relative;
  display: block;
  width: min(50.4vw, 216px);
  aspect-ratio: 9 / 16;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 16px;
  background: var(--light-paper);
  color: var(--light-on-ink);
  cursor: pointer;
}
.card::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 16px;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.55);
  pointer-events: none;
}
.shot {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}
.play {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: var(--light-on-ink);
}
.play :deep(svg) {
  width: 44px;
  height: 44px;
  padding: 11px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--light-ink) 72%, transparent);
}
.caption {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 82%;
  display: flex;
  align-items: flex-end;
  padding: 16px 12px 12px;
  background: linear-gradient(
    to top,
    rgba(46, 54, 39, 0.84) 0%,
    rgba(46, 54, 39, 0.56) 24%,
    rgba(46, 54, 39, 0.24) 52%,
    rgba(46, 54, 39, 0.06) 78%,
    rgba(46, 54, 39, 0) 100%
  );
  pointer-events: none;
  box-sizing: border-box;
}
.caption-text {
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.02em;
  text-align: left;
  color: var(--light-on-ink);
}
.progress-wrap {
  display: flex;
  justify-content: center;
  margin-top: 2px;
}
.progress-track {
  width: 112px;
  height: 3px;
  border-radius: 999px;
  background: var(--light-plate);
  overflow: hidden;
}
.progress-thumb {
  height: 100%;
  border-radius: 999px;
  background: var(--light-ink);
  transition: width 0.2s ease;
  will-change: transform;
}
.player {
  padding: 24px;
  border: 0;
  background: transparent;
}
.player[open] {
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  display: grid;
  place-items: center;
}
.player::backdrop {
  background: color-mix(in srgb, var(--light-ink) 88%, transparent);
}
.stage {
  position: relative;
  width: min(420px, calc(100vw - 48px));
  max-height: calc(100dvh - 48px);
  aspect-ratio: 9 / 16;
}
.film,
.cover {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: 16px;
  background: var(--light-ink-deep);
}
.film {
  object-fit: contain;
}
.cover {
  object-fit: cover;
  pointer-events: none;
}
.close {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--light-paper);
  color: var(--light-ink);
  cursor: pointer;
}
</style>
