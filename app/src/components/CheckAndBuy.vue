<script setup lang="ts">
import { ExternalLink, Heart, Link } from 'lucide-vue-next'
import { ref } from 'vue'

const investHref = '/optima-space/invest'
const presaleHref = '/checkups/presale'
const siteHref = 'https://optimaspace.ru/'

const slides = ['optima', 'presale'] as const
type SlideId = (typeof slides)[number]

const slide = ref<SlideId>('optima')

function goSlide(id: SlideId) {
  slide.value = id
}

function openSell() {
  goSlide('presale')
}

</script>

<template>
  <section id="check-buy" class="check-buy" aria-labelledby="check-buy-title">
    <h2 id="check-buy-title">Проверено.</h2>

    <div class="card-wrap">
      <article class="card" :class="{ 'card--presale': slide === 'presale' }">
        <div class="slides">
          <div
            class="slide slide--optima"
            :class="{ 'slide--off': slide !== 'optima' }"
            :aria-hidden="slide !== 'optima'"
          >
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
                  <span>Ссылка для покупателей</span>
                  <Link :size="24" :stroke-width="2" class="preview-icon" aria-hidden="true" />
                </a>

                <a
                  class="cta"
                  :href="siteHref"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Смотреть сайт</span>
                  <ExternalLink :size="24" :stroke-width="2" class="preview-icon" aria-hidden="true" />
                </a>
              </div>

              <p class="pitch">
                Сеть гибких сервисных офисов. Готовые изолированные рабочие пространства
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
              :tabindex="slide === 'optima' ? 0 : -1"
              @click="openSell"
            >
              <Heart :size="22" :stroke-width="2" aria-hidden="true" />
            </button>
          </div>

          <div
            class="slide presale-slide"
            :class="{ 'slide--off': slide !== 'presale' }"
            :aria-hidden="slide !== 'presale'"
            aria-labelledby="sell-title"
          >
            <div class="presale-copy">
              <h3 id="sell-title" class="sell-title">
                <span>Пройдите проверку, чтобы</span>
                <span>продать бизнес с Честной цифрой</span>
              </h3>
              <p class="sell-text">
                За 30 рабочих дней проведем чекап бизнеса, чтобы вы точно решили: продавать сейчас,
                растить или оставлять актив себе.
              </p>
              <a class="sell-cta" :href="presaleHref" :tabindex="slide === 'presale' ? 0 : -1">
                Предпродажный чекап
              </a>
            </div>
          </div>
        </div>
      </article>

      <div class="pager" role="tablist" aria-label="Карточки блока">
        <button
          v-for="id in slides"
          :key="id"
          type="button"
          class="pager-dot"
          role="tab"
          :aria-selected="slide === id"
          :aria-label="id === 'optima' ? 'Optima Space' : 'Предпродажный чекап'"
          @click="goSlide(id)"
        />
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
  overflow: hidden;
  border: 1px solid var(--light-line);
  border-radius: 20px;
  background: var(--light-paper);
  box-shadow: 0 12px 32px var(--light-shadow);
}
.slides {
  display: grid;
  grid-template-areas: 'stack';
  align-items: stretch;
}
.slide {
  grid-area: stack;
  min-height: 100%;
}
.slide--off {
  visibility: hidden;
  pointer-events: none;
}
.slide--optima {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  align-items: stretch;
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
.card--presale {
  background: var(--light-ink);
  border-color: color-mix(in srgb, var(--light-field) 35%, transparent);
  box-shadow: 0 12px 32px var(--light-shadow);
}
.presale-slide {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  box-sizing: border-box;
  padding: 28px 32px;
  text-align: center;
  color: var(--light-on-ink);
}
.presale-copy {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}
.presale-slide .sell-title {
  margin: 0 0 12px;
  width: 100%;
  font-size: clamp(20px, 4.2vw, 28px);
  line-height: 1.15;
  text-wrap: balance;
}
.presale-slide .sell-text {
  margin: 0 0 12px;
  width: 100%;
  font-size: clamp(15px, 2.2vw, 17px);
  line-height: 1.5;
}
.pager {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
}
.pager-dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--light-ink) 22%, transparent);
  cursor: pointer;
  transition: width 0.15s ease, background 0.15s ease;
}
.pager-dot:hover {
  background: color-mix(in srgb, var(--light-ink) 40%, transparent);
}
.pager-dot[aria-selected='true'] {
  width: 22px;
  background: var(--light-ink);
}
.sell-title {
  margin: 0 0 12px;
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
.presale-slide .sell-cta {
  margin: 0;
}
@media (max-width: 640px) {
  .slide--optima {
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
  .presale-slide {
    padding: 22px 20px 20px;
  }
}
</style>