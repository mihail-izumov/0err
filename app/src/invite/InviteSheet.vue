<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import type { InvitePartner } from './content'
import { keep } from './typography'
import BottomSheet from './BottomSheet.vue'
import InviteFace from './InviteFace.vue'
import InviteCta from './InviteCta.vue'
import './invite-sheet.css'

const props = withDefaults(
  defineProps<{ partner: InvitePartner; preview?: boolean; welcome?: boolean }>(),
  { preview: false, welcome: false },
)
const emit = defineEmits<{ close: [] }>()

const open = ref(false)
const barReady = ref(false)

const RISE = 600
const SEEN = '0err-invite-seen'

function marked(text: string) {
  return text.split(/(\[\[[^\]]+\]\])/).filter(Boolean).map((part) => {
    const m = part.startsWith('[[') && part.endsWith(']]')
    return { m, t: keep(m ? part.slice(2, -2) : part) }
  })
}

function show() {
  open.value = true
}
function hide() {
  open.value = false
  if (props.preview) emit('close')
}

const THRESHOLD = 12
let startY: number | null = null
function onBarTouchStart(e: TouchEvent) {
  startY = e.touches[0].clientY
}
function onBarTouchMove(e: TouchEvent) {
  if (startY === null) return
  if (startY - e.touches[0].clientY > THRESHOLD) {
    startY = null
    show()
  }
}

function outside(e: Event) {
  const t = e.target as Element | null
  return !(t && typeof t.closest === 'function' && t.closest('.invite-sheet-panel'))
}
function onWheel(e: WheelEvent) {
  if (open.value && outside(e)) hide()
}
function onTouchMove(e: TouchEvent) {
  if (open.value && outside(e)) hide()
}
watch(open, (v) => {
  if (!props.preview && !v) barReady.value = true
  if (v) {
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
  } else {
    window.removeEventListener('wheel', onWheel)
    window.removeEventListener('touchmove', onTouchMove)
  }
})

let riseTimer: ReturnType<typeof setTimeout> | null = null
onMounted(() => {
  if (props.preview) {
    barReady.value = false
    show()
    return
  }
  if (props.welcome) {
    riseTimer = setTimeout(() => {
      riseTimer = null
      show()
    }, RISE)
    return
  }
  let seen = false
  try {
    seen = sessionStorage.getItem(SEEN) === '1'
  } catch { /* storage closed */ }
  if (seen) {
    barReady.value = true
    return
  }
  riseTimer = setTimeout(() => {
    riseTimer = null
    show()
    try {
      sessionStorage.setItem(SEEN, '1')
    } catch { /* ignore */ }
  }, RISE)
})
onBeforeUnmount(() => {
  if (riseTimer !== null) clearTimeout(riseTimer)
  window.removeEventListener('wheel', onWheel)
  window.removeEventListener('touchmove', onTouchMove)
})
</script>

<template>
  <div v-if="!preview" class="inv-room" aria-hidden="true" />

  <Teleport to="body">
    <Transition v-if="!preview" name="inv-bar">
      <button
        v-if="barReady && !open"
        type="button"
        class="inv-bar"
        data-theme="invite"
        :aria-label="partner.hello"
        @click="show"
        @touchstart.passive="onBarTouchStart"
        @touchmove.passive="onBarTouchMove"
      >
        <span class="inv-grab" aria-hidden="true" />
        <span class="inv-row">
          <span class="inv-faces" aria-hidden="true">
            <InviteFace :src="partner.photo" :name="partner.name" size="28px" ring="2px" />
          </span>
          <span class="inv-hello">{{ partner.hello }}</span>
          <span class="inv-up" aria-hidden="true">
            <svg viewBox="0 0 12 12" width="14" height="14">
              <path d="M 6 10.6 V 1.6 M 2 5.4 L 6 1.4 L 10 5.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
        </span>
      </button>
    </Transition>
  </Teleport>

  <BottomSheet :open="open" @close="hide">
    <div class="inv-body">
      <h2 class="inv-hi">{{ partner.hello }}</h2>
      <p v-if="partner.title" class="inv-title">{{ keep(partner.title) }}</p>
      <p v-for="(line, i) in partner.letter" :key="i" class="inv-line">{{ keep(line) }}</p>

      <p v-if="partner.more" class="inv-line">
        <template v-for="(p, i) in marked(partner.more)" :key="i">
          <mark v-if="p.m" class="inv-mark">{{ p.t }}</mark>
          <template v-else>{{ p.t }}</template>
        </template>
      </p>

      <div class="inv-sign">
        <span class="inv-faces" aria-hidden="true">
          <InviteFace :src="partner.photo" :name="partner.name" size="30px" ring="2px" />
        </span>
        <span>{{ partner.sign }}</span>
      </div>

      <div class="inv-act">
        <InviteCta :partner="partner" @close="hide" />
        <button type="button" class="inv-later" @click="hide">{{ partner.laterLabel }}</button>
      </div>
    </div>
  </BottomSheet>
</template>

<style scoped>
.inv-room {
  height: calc(76px + env(safe-area-inset-bottom));
}

.inv-bar {
  position: fixed;
  left: 50%;
  bottom: var(--lp-edge-bottom, 0px);
  z-index: 55;
  width: 100%;
  max-width: 430px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  padding: 8px 12px max(10px, env(safe-area-inset-bottom)) 16px;
  border: 0;
  border-radius: 16px 16px 0 0;
  background: var(--sheet);
  color: var(--text);
  box-shadow: 0 -12px 32px -18px var(--scrim);
  font: inherit;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.inv-bar:active { opacity: 0.85; }
.inv-bar::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  height: 50vh;
  background: var(--sheet);
}
.inv-grab {
  align-self: center;
  width: 36px;
  height: 4px;
  border-radius: 999px;
  background: var(--line);
}
.inv-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.inv-hello {
  flex: 1;
  min-width: 0;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.25;
}
.inv-up {
  position: relative;
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--action);
  color: var(--action-ink);
}
.inv-bar { animation: inv-call 15s ease-in-out infinite; }
.inv-up::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid var(--action);
  opacity: 0;
  animation: inv-ring 15s ease-out infinite;
}
@keyframes inv-call {
  0%, 93%, 100% { translate: 0 0; }
  94.5% { translate: 0 -10px; }
  96% { translate: 0 0; }
  97% { translate: 0 -5px; }
  98% { translate: 0 0; }
}
@keyframes inv-ring {
  0%, 93% { opacity: 0; transform: scale(1); }
  94% { opacity: 0.9; transform: scale(1); }
  100% { opacity: 0; transform: scale(2.1); }
}
.inv-faces { display: inline-flex; flex: none; align-items: center; }

.inv-bar-enter-active { transition: transform 0.42s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.2s ease; }
.inv-bar-leave-active { transition: transform 0.2s ease, opacity 0.2s ease; }
.inv-bar-enter-from,
.inv-bar-leave-to { transform: translate(-50%, 100%); opacity: 0; }

.inv-body { text-align: left; padding-top: 4px; padding-bottom: 20px; }
.inv-hi {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: var(--text);
}
.inv-title {
  margin: 10px 0 0;
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 1.3;
  color: var(--text);
}
.inv-line {
  margin: 12px 0 0;
  font-size: 0.9375rem;
  line-height: 1.5;
  color: var(--text-secondary);
}
.inv-sign {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--text);
}
.inv-act {
  position: sticky;
  bottom: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 18px;
  padding-top: 10px;
  background: var(--sheet);
  box-shadow: 0 24px 0 var(--sheet);
}
.inv-act::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 100%;
  height: 20px;
  background: linear-gradient(to bottom, transparent, var(--sheet));
  pointer-events: none;
}
.inv-later {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 13.5px 20px;
  border: 1.5px solid var(--action);
  border-radius: 999px;
  background: none;
  color: var(--action-text);
  font: inherit;
  font-size: 16px;
  font-weight: 700;
  line-height: normal;
  text-align: center;
  cursor: pointer;
}
.inv-later:active { opacity: 0.8; }
.inv-mark {
  padding: 0.05em 0.1em;
  border-radius: 0;
  background: var(--action-halo);
  color: var(--text);
  font-weight: 600;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

@media (prefers-reduced-motion: reduce) {
  .inv-bar-enter-active,
  .inv-bar-leave-active { transition: none; }
  .inv-bar,
  .inv-up::after { animation: none; }
}
</style>