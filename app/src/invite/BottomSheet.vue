<script setup lang="ts">
// @ts-nocheck — pageLock: копия gderost, без типов.
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
import { lockPage } from '../apply/ultra/composables/pageLock.js'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

watch(() => props.open, (v) => lockPage(v), { immediate: true })
onBeforeUnmount(() => { if (props.open) lockPage(false) })

const panel = ref<HTMLElement | null>(null)
const dy = ref(0)
const dragging = ref(false)
let startY: number | null = null

const NUDGE = 2
function nudgePanel() {
  const el = panel.value
  if (!el || el.scrollHeight - el.clientHeight <= NUDGE) return
  if (el.scrollTop < NUDGE) el.scrollTop = NUDGE
}
let settle = 0
function onScroll() {
  clearTimeout(settle)
  settle = window.setTimeout(nudgePanel, 160)
}
watch(panel, (el) => { if (el) nextTick(nudgePanel) })
onBeforeUnmount(() => clearTimeout(settle))

function onTouchStart(e: TouchEvent) {
  if (panel.value && panel.value.scrollTop > NUDGE) { startY = null; return }
  startY = e.touches[0].clientY
  dragging.value = false
}

function onTouchMove(e: TouchEvent) {
  if (startY === null) return
  const delta = e.touches[0].clientY - startY
  if (delta <= 0 && !dragging.value) { startY = null; dy.value = 0; return }
  if (delta > 6) dragging.value = true
  dy.value = Math.max(0, delta)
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
        class="invite-sheet-overlay"
        data-theme="invite"
        role="presentation"
      >
        <div class="invite-sheet-scrim" @click="emit('close')" />
        <div
          ref="panel"
          class="invite-sheet-panel"
          :class="{ 'is-dragging': dragging }"
          :style="{ '--gr-dy': `${dy}px` }"
          @scroll.passive="onScroll"
          @touchstart.passive="onTouchStart"
          @touchmove="onTouchMove"
          @touchend="onTouchEnd"
          @touchcancel="onTouchEnd"
        >
          <div class="invite-sheet-grab-wrap" aria-hidden="true">
            <span class="invite-sheet-grab" />
          </div>
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>