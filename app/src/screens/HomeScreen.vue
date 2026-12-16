<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import type { ComponentPublicInstance } from 'vue'
import CheckAndBuy from '../components/CheckAndBuy.vue'
import CheckupsNonstop from '../components/CheckupsNonstop.vue'
import HomeLandMore from '../components/HomeLandMore.vue'
import HomeReels from '../components/HomeReels.vue'
import HomeReadout from '../components/HomeReadout.vue'
import HonestMark from '../components/HonestMark.vue'
import Transparent from '../presale/Transparent.vue'
import InviteSheet from '../invite/InviteSheet.vue'
import { readPartner } from '../invite/partner'
import type { InvitePartner } from '../invite/content'

const invitePartner = shallowRef<InvitePartner | null>(null)

onMounted(() => {
  invitePartner.value = readPartner()
})

const heroEl = ref<HTMLElement | null>(null)
const scrollTarget = ref<HTMLElement | null>(null)
const transparentRef = ref<ComponentPublicInstance | null>(null)
const transparentEl = computed(() => {
  const el = transparentRef.value?.$el
  return el instanceof HTMLElement ? el : null
})
</script>

<template>
  <div class="home-page">
    <main ref="heroEl" class="home">
      <header class="lead">
        <div class="lead-copy">
          <HonestMark class="hero-mark" />
          <h1>
            <span class="desk">Аналитика</span>
            <span class="desk">бизнеса по</span>
            <span class="desk">доступной</span>
            <span class="desk">цене</span>
            <span class="mob">Аналитика бизнеса</span>
            <span class="mob">по доступной цене</span>
          </h1>
        </div>
        <HomeLandMore :hero="heroEl" :target="scrollTarget" :land-end="transparentEl" />
      </header>
      <HomeReadout />
    </main>
    <div id="home-more-land" ref="scrollTarget" class="home-more-land" aria-hidden="true" />
    <CheckAndBuy />
    <HomeReels />
    <CheckupsNonstop id="checkups-nonstop" />
    <Transparent ref="transparentRef" />
    <InviteSheet v-if="invitePartner" :partner="invitePartner" />
  </div>
</template>

<style scoped>
.home-page {
  display: flex;
  flex-direction: column;
  flex: 1;
  width: 100%;
  background: var(--light-field);
}
/* Якорь «Больше»: выше «Проверено.», отступ под стики-пилюлю (~12px + капсула). */
.home-more-land {
  height: 0;
  scroll-margin-top: 96px;
}
.home-page :deep(.lx) {
  padding-bottom: 72px;
}
.home {
  flex: 1;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0;
  padding: 8px 16px 12px;
  background: var(--light-field);
  min-height: 0;
  box-sizing: border-box;
}
.lead {
  width: 100%;
  min-width: 0;
  text-align: center;
  margin: 0 0 2px;
}
/* Кегль заголовка. Контейнер не на .lead: в Safari container-type
   становится содержащим блоком для position:fixed, и «Больше» липнет к «цене». */
.lead-copy {
  container-type: inline-size;
  width: 100%;
  min-width: 0;
}
.lead h1 {
  margin: 0 auto;
  max-width: 100%;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-weight: 700;
  font-size: clamp(28px, 8.2vw, 64px);
  font-size: clamp(28px, 18.5cqi, 64px);
  letter-spacing: -0.03em;
  line-height: 1.05;
  text-wrap: balance;
  color: var(--light-ink);
}
.lead h1 span {
  display: block;
  max-width: 100%;
  margin-top: 6px;
  font-size: inherit;
  font-weight: 700;
  letter-spacing: -0.03em;
  text-wrap: pretty;
  overflow-wrap: break-word;
}
.lead h1 span:first-child {
  margin-top: 0;
}
.lead h1 span.mob {
  display: none;
}
.hero-mark {
  display: none;
}
@media (max-width: 999px) {
  .home {
    height: calc(100dvh - 72px);
    min-height: calc(100dvh - 72px);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: stretch;
    padding: 0 16px calc(12px + env(safe-area-inset-bottom));
  }
  .lead {
    margin: auto 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .lead-copy {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .hero-mark {
    display: block;
    width: 44px;
    height: 44px;
    flex: none;
    margin: 0 0 16px;
    color: var(--light-ink);
  }
  .lead h1 {
    max-width: 300px;
    margin: 0;
    text-align: center;
    font-size: clamp(26px, 7.5vw, 32px);
    line-height: 1.15;
    letter-spacing: -0.02em;
  }
  .lead h1 span {
    margin-top: 0;
    letter-spacing: -0.02em;
  }
  .lead h1 span.desk {
    display: none;
  }
  .lead h1 span.mob {
    display: block;
  }
  .home :deep(.readout) {
    width: 100%;
  }
  .home :deep(.card) {
    margin-bottom: 0;
  }
  .home :deep(.scene) {
    display: none;
  }
}
@media (min-width: 700px) and (max-width: 999px) {
  .lead h1 {
    max-width: 560px;
    font-size: clamp(40px, 5.2vw, 52px);
  }
}
@media (min-width: 901px) and (max-width: 999px) {
  .home {
    height: calc(100dvh - 78px);
    min-height: calc(100dvh - 78px);
  }
}
@media (min-width: 1000px) {
  .home {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: center;
    column-gap: 40px;
    width: 100%;
    max-width: 960px;
    margin-inline: auto;
    min-height: calc(100dvh - 72px);
    padding: 12px 16px 48px;
  }
  .lead {
    text-align: left;
    margin: 0;
  }
  .lead h1 {
    margin: 0;
    max-width: none;
    text-align: left;
  }
  .home :deep(.readout) {
    width: 100%;
    max-width: 640px;
    justify-self: end;
    display: flex;
    flex-direction: column;
    align-items: stretch;
  }
  .home :deep(.scene) {
    order: -1;
  }
  .home :deep(.card) {
    margin-top: 12px;
  }
}
</style>
