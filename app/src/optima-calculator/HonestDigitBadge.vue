<script setup>
import { onMounted, ref } from 'vue'
import HonestMark from '../components/HonestMark.vue'

// Только кадры role: 'code' в HonestMark.vue — без стрелок, «порядок как у QR».
const HONEST_MARK_CODE_FRAMES = [0, 2, 4, 6, 8, 10]

defineProps({
  label: {
    type: String,
    default: 'Технологический партнёр | Честная цифра',
  },
  showDot: {
    type: Boolean,
    default: true,
  },
  showMark: {
    type: Boolean,
    default: false,
  },
  placement: {
    type: String,
    default: 'footer',
  },
  href: {
    type: String,
    default: 'https://0err.ru/',
  },
})

const markFrame = ref(0)

onMounted(() => {
  const i = Math.floor(Math.random() * HONEST_MARK_CODE_FRAMES.length)
  markFrame.value = HONEST_MARK_CODE_FRAMES[i]
})
</script>

<template>
  <div class="osc-badge-wrapper" :class="`osc-badge-wrapper--${placement}`">
    <a :href="href" target="_blank" rel="noopener noreferrer" class="osc-partner-badge">
      <div class="osc-radar-scan"></div>
      <HonestMark
        v-if="showMark"
        class="osc-badge-mark"
        :still="true"
        :frame="markFrame"
      />
      <div v-else-if="showDot" class="osc-radar-dot"></div>
      <span class="osc-badge-text">{{ label }}</span>
    </a>
  </div>
</template>

<style scoped>
.osc-badge-wrapper {
  display: flex;
  justify-content: center;
}

.osc-badge-wrapper--footer {
  margin-top: 48px;
  margin-bottom: 24px;
}

.osc-badge-wrapper--header {
  margin-bottom: 20px;
}

.osc-partner-badge {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  border: 1px solid var(--light-field);
  border-radius: 8px;
  text-decoration: none;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 0 10px rgba(235, 241, 229, 0.25), 0 0 20px rgba(235, 241, 229, 0.08);
  background: linear-gradient(180deg, color-mix(in srgb, var(--light-ink) 92%, var(--light-field)) 0%, var(--light-ink-deep) 100%);
}

.osc-partner-badge:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 20px rgba(235, 241, 229, 0.4), 0 0 40px rgba(235, 241, 229, 0.15);
  border-color: var(--light-field);
}

.osc-radar-scan {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(235, 241, 229, 0.15), transparent);
  animation: osc-radar-scan 4s linear infinite;
}

@keyframes osc-radar-scan {
  0% { left: -100%; }
  100% { left: 100%; }
}

.osc-badge-mark {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
  color: var(--light-field);
}

.osc-radar-dot {
  width: 8px;
  height: 8px;
  background: var(--light-field);
  border-radius: 50%;
  animation: osc-radar-dot-pulse 3s ease-in-out infinite;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
}

@keyframes osc-radar-dot-pulse {
  0%, 100% {
    opacity: 1;
    box-shadow: 0 0 12px var(--light-field);
  }
  50% {
    opacity: 0.4;
    box-shadow: 0 0 4px var(--light-field);
  }
}

.osc-badge-text {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
  font-size: 11px;
  color: var(--light-field);
  text-transform: uppercase;
  letter-spacing: 1px;
  position: relative;
  z-index: 1;
}
</style>