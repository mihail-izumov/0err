<script setup lang="ts">
import { ChevronRight, Heart } from 'lucide-vue-next'
import { onBeforeUnmount, onMounted, ref } from 'vue'

const investHref = '/optima-space/invest'
const presaleHref = '/checkups/presale'
const siteHref = 'https://optimaspace.ru/'

const sellOpen = ref(false)

function openSell() {
  sellOpen.value = true
}

function closeSell() {
  sellOpen.value = false
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && sellOpen.value) closeSell()
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <section class="check-buy" aria-labelledby="check-buy-title">
    <h2 id="check-buy-title">Проверить и купить.</h2>

    <div class="card-wrap">
      <article class="card">
        <div class="media">
          <img
            class="media-photo"
            src="/brand/optima-space-hero.webp"
            alt=""
            width="640"
            height="400"
            loading="lazy"
            decoding="async"
          />
          <span class="media-mask" aria-hidden="true" />
          <span class="round-badge">Раунд закрыт</span>
        </div>

        <div class="body">
          <div class="brand">
            <span class="brand-mark" role="img" aria-label="Optima Space" />
            <span class="brand-name">Optima Space</span>
          </div>

          <div class="actions">
            <a class="cta" :href="investHref">
              <span>Терминал инвестора</span>
              <ChevronRight :size="18" :stroke-width="2.2" aria-hidden="true" />
            </a>

            <a
              class="cta"
              :href="siteHref"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Смотреть сайт</span>
              <ChevronRight :size="18" :stroke-width="2.2" aria-hidden="true" />
            </a>
          </div>

          <p class="pitch">
            Сеть гибких сервисных офисов в Самаре. Готовые изолированные рабочие пространства
            класса А с полным бытовым и IT-обслуживанием. Компаниям больше не нужно замораживать
            миллионы рублей в ремонт, мебель и долгие договоры.
          </p>

          <div class="tags">
            <span class="tag tag-fill">НЕДВИЖИМОСТЬ</span>
            <span class="tag tag-line">ИНВЕСТИЦИИ</span>
          </div>
        </div>

        <button
          type="button"
          class="fav"
          aria-label="Продать бизнес с Честной цифрой"
          @click="openSell"
        >
          <Heart :size="22" :stroke-width="2" aria-hidden="true" />
        </button>
      </article>
    </div>

    <div v-if="sellOpen" class="sell" role="presentation" @pointerdown.self="closeSell">
      <div
        class="sell-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sell-title"
      >
        <button type="button" class="sell-close" aria-label="Закрыть" @click="closeSell">×</button>
        <h3 id="sell-title" class="sell-title">
          <span>Пройдите проверку, чтобы</span>
          <span>продать бизнес</span>
          <span>с Честной цифрой</span>
        </h3>
        <p class="sell-text">
          За 30 рабочих дней проведем чекап бизнеса, чтобы вы точно решили: продавать сейчас,
          растить или оставлять актив себе.
        </p>
        <a class="sell-cta" :href="presaleHref">Предпродажный чекап</a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.check-buy {
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  padding: 40px 16px 24px;
  box-sizing: border-box;
  color: var(--light-ink);
}
.check-buy h2 {
  margin: 0 0 26px;
  text-align: center;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: clamp(32px, 8vw, 44px);
  font-weight: 700;
  line-height: 1.04;
  letter-spacing: -0.03em;
}
.card-wrap {
  position: relative;
}
.card {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  align-items: stretch;
  overflow: hidden;
  border: 1px solid var(--light-line);
  border-radius: 20px;
  background: var(--light-paper);
  box-shadow: 0 12px 32px var(--light-shadow);
}
.media {
  position: relative;
  grid-column: 1;
  grid-row: 1;
  min-height: 200px;
  overflow: hidden;
  background: var(--light-track);
}
.media-photo {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 200px;
  object-fit: cover;
}
.media-mask {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(
      145deg,
      color-mix(in srgb, var(--light-field) 72%, transparent) 0%,
      color-mix(in srgb, var(--light-plate) 35%, transparent) 42%,
      color-mix(in srgb, var(--light-ink) 28%, transparent) 100%
    );
  mix-blend-mode: multiply;
}
.round-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
  padding: 6px 10px;
  border: 1px solid var(--light-line);
  border-radius: 999px;
  background: color-mix(in srgb, var(--light-ink) 88%, transparent);
  color: var(--light-on-ink);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: -0.01em;
  box-shadow: 0 4px 12px var(--light-shadow);
}
.fav {
  position: relative;
  z-index: 3;
  grid-column: 1;
  grid-row: 1;
  justify-self: end;
  align-self: start;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin: 12px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--light-paper);
  color: var(--light-ink);
  cursor: pointer;
  box-shadow: 0 6px 16px var(--light-shadow);
  pointer-events: auto;
}
.fav:hover {
  background: var(--light-paper);
}
.body {
  display: flex;
  grid-column: 2;
  grid-row: 1;
  flex-direction: column;
  gap: 14px;
  padding: 18px 18px 16px;
  background: var(--light-paper);
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.brand-mark {
  display: block;
  width: 40px;
  height: 40px;
  flex: none;
  background: currentColor;
  mask: url('/brand/optima-space-mark.png') center / contain no-repeat;
  mask-mode: alpha;
  -webkit-mask: url('/brand/optima-space-mark.png') center / contain no-repeat;
}
.brand {
  color: var(--light-ink);
}
.brand-name {
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.1;
}
.actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px;
  border: 0;
  border-radius: 12px;
  background: var(--light-plate);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--light-ink);
  text-decoration: none;
  transition: background 0.15s ease;
}
.cta:hover {
  background: var(--light-track);
}
.pitch {
  margin: 0;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.45;
  letter-spacing: -0.01em;
  color: var(--light-muted);
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
}
.tag {
  padding: 5px 10px;
  border-radius: 6px;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.tag-fill {
  border: 0;
  background: var(--light-ink);
  color: var(--light-on-ink);
}
.tag-line {
  border: 0;
  background: var(--light-muted);
  color: var(--light-on-ink);
}
.sell {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--light-field);
}
.sell-card {
  position: relative;
  width: min(420px, 100%);
  padding: 24px 22px 22px;
  border: 1.5px solid color-mix(in srgb, var(--light-field) 35%, transparent);
  border-radius: 12px;
  background: var(--light-ink);
  color: var(--light-on-ink);
}
.sell-close {
  position: absolute;
  top: 10px;
  right: 12px;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--light-on-ink-soft);
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
}
.sell-close:hover {
  color: var(--light-on-ink);
}
.sell-title {
  margin: 0 36px 12px 0;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: clamp(18px, 4.5vw, 22px);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.2;
}
.sell-title span {
  display: block;
}
.sell-text {
  margin: 0 0 18px;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 15px;
  font-weight: 400;
  line-height: 1.45;
  letter-spacing: -0.01em;
  color: var(--light-on-ink-soft);
}
.sell-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  background: var(--light-field);
  color: var(--light-ink);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.02em;
  text-decoration: none;
}
.sell-cta:hover {
  background: var(--light-plate);
}
@media (max-width: 640px) {
  .card {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto;
  }
  .media {
    grid-column: 1;
    grid-row: 1;
  }
  .body {
    grid-column: 1;
    grid-row: 2;
    padding-top: 20px;
  }
  .fav {
    grid-column: 1;
    grid-row: 1;
  }
}
</style>