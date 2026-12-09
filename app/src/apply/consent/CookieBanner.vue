<script setup lang="ts">
// CookieBanner.vue — окно про cookies (UL-14). Карточка снизу и модалка с переключателями.
import { onMounted, onUnmounted } from 'vue'
import {
  applySavedConsent,
  bannerOpen,
  bannerView,
  choice,
  closeCookieBanner,
  decide,
  draftAnalytics,
  flushConsent,
  openCookieSettings,
  saveCookieSettings,
  setBannerText,
  startConsent,
} from './consent'
import {
  COOKIE_ACCEPT,
  COOKIE_ANALYTICS_SUB,
  COOKIE_ANALYTICS_TITLE,
  COOKIE_BODY,
  COOKIE_MORE,
  COOKIE_NECESSARY,
  COOKIE_NECESSARY_SUB,
  COOKIE_NECESSARY_TITLE,
  COOKIE_SAVE,
  COOKIE_SETTINGS_TITLE,
  COOKIE_TEXT,
  COOKIE_TITLE,
} from '../legal/presentation'

const POLICY_COOKIES = '/legal/policy#cookies'

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !bannerOpen.value) return
  if (bannerView.value === 'settings') closeCookieBanner()
}

onMounted(() => {
  try {
    if (window.self !== window.top) return
  } catch {
    return
  }
  setBannerText(COOKIE_TEXT)
  applySavedConsent()
  startConsent()
  void flushConsent()
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="rs-cookie">
      <section
        v-if="bannerOpen && bannerView === 'intro'"
        class="rs-cookie"
        role="dialog"
        aria-live="polite"
        :aria-label="COOKIE_TITLE"
      >
        <p class="rs-cookie__title">{{ COOKIE_TITLE }}</p>
        <p class="rs-cookie__text">
          {{ COOKIE_BODY }}
          <a :href="POLICY_COOKIES">{{ COOKIE_MORE }}</a>
        </p>
        <div class="rs-cookie__actions">
          <button type="button" class="rs-cookie__btn rs-cookie__btn--main" @click="decide('all')">{{ COOKIE_ACCEPT }}</button>
          <button type="button" class="rs-cookie__btn" @click="decide('necessary')">{{ COOKIE_NECESSARY }}</button>
        </div>
        <button type="button" class="rs-cookie__link" @click="openCookieSettings">Настроить</button>
      </section>
    </Transition>

    <Transition name="rs-cookie-modal">
      <div
        v-if="bannerOpen && bannerView === 'settings'"
        class="rs-cookie-scrim"
        role="presentation"
        @click.self="closeCookieBanner"
      >
        <section
          class="rs-cookie-panel"
          role="dialog"
          aria-modal="true"
          :aria-label="COOKIE_SETTINGS_TITLE"
        >
          <header class="rs-cookie-panel__head">
            <h2 class="rs-cookie-panel__title">{{ COOKIE_SETTINGS_TITLE }}</h2>
            <button
              v-if="choice"
              type="button"
              class="rs-cookie-panel__close"
              aria-label="Закрыть"
              @click="closeCookieBanner"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
            </button>
          </header>
          <p class="rs-cookie-panel__lead">
            {{ COOKIE_BODY }}
            <a :href="POLICY_COOKIES">{{ COOKIE_MORE }}</a>
          </p>

          <ul class="rs-cookie-cats">
            <li class="rs-cookie-cat">
              <div class="rs-cookie-cat__txt">
                <p class="rs-cookie-cat__name">{{ COOKIE_NECESSARY_TITLE }}</p>
                <p class="rs-cookie-cat__sub">{{ COOKIE_NECESSARY_SUB }}</p>
              </div>
              <button
                type="button"
                class="rs-switch on locked"
                role="switch"
                aria-checked="true"
                aria-disabled="true"
                disabled
              >
                <span />
              </button>
            </li>
            <li class="rs-cookie-cat">
              <div class="rs-cookie-cat__txt">
                <p class="rs-cookie-cat__name">{{ COOKIE_ANALYTICS_TITLE }}</p>
                <p class="rs-cookie-cat__sub">{{ COOKIE_ANALYTICS_SUB }}</p>
              </div>
              <button
                type="button"
                class="rs-switch"
                :class="{ on: draftAnalytics }"
                role="switch"
                :aria-checked="draftAnalytics"
                @click="draftAnalytics = !draftAnalytics"
              >
                <span />
              </button>
            </li>
          </ul>

          <div class="rs-cookie-panel__actions">
            <button type="button" class="rs-cookie__btn rs-cookie__btn--main" @click="decide('all')">{{ COOKIE_ACCEPT }}</button>
            <button type="button" class="rs-cookie__btn" @click="saveCookieSettings">{{ COOKIE_SAVE }}</button>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* Палитра главной и «Всё прозрачно» — `palette.css`, как в invite-sheet */
.rs-cookie,
.rs-cookie-panel {
  --ck-paper: var(--light-paper);
  --ck-ink: var(--light-ink);
  --ck-muted: var(--light-muted);
  --ck-quiet: var(--light-quiet);
  --ck-plate: var(--light-plate);
  --ck-track: var(--light-track);
  --ck-line: var(--light-line);
  --ck-on-ink: var(--light-on-ink);
  --ck-shadow: 0 24px 64px var(--light-key-shadow);
  --ck-focus: var(--light-ink);
}

.rs-cookie {
  position: fixed;
  z-index: 9000;
  left: 50%;
  bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  width: min(520px, calc(100vw - 24px));
  box-sizing: border-box;
  padding: 20px 22px 18px;
  border-radius: 18px;
  background: var(--ck-paper);
  border: 1px solid var(--ck-line);
  box-shadow: var(--ck-shadow);
  color: var(--ck-ink);
  font-family: inherit;
  -webkit-font-smoothing: antialiased;
}
.rs-cookie__title {
  margin: 0 0 8px;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.25;
}
.rs-cookie__text {
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--ck-muted);
  text-wrap: pretty;
}
.rs-cookie__text a {
  color: var(--ck-ink);
  text-decoration: underline;
  text-underline-offset: 3px;
  white-space: nowrap;
}
.rs-cookie__actions {
  display: flex;
  gap: 10px;
}
.rs-cookie__btn {
  flex: 1;
  min-height: 46px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1.5px solid var(--ck-line);
  background: transparent;
  color: var(--ck-ink);
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 160ms ease, border-color 160ms ease;
}
.rs-cookie__btn:hover {
  border-color: color-mix(in srgb, var(--ck-ink) 28%, transparent);
  background: var(--ck-plate);
}
.rs-cookie__btn--main {
  border-color: var(--ck-ink);
  background: var(--ck-ink);
  color: var(--ck-on-ink);
}
.rs-cookie__btn--main:hover {
  border-color: var(--light-ink-hover);
  background: var(--light-ink-hover);
}
.rs-cookie__btn:focus { outline: none; }
.rs-cookie__btn:focus-visible { outline: 2px solid var(--ck-focus); outline-offset: 2px; }
.rs-cookie__link {
  display: block;
  width: 100%;
  margin: 12px 0 0;
  padding: 6px 0;
  border: 0;
  background: transparent;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  color: var(--ck-muted);
  text-align: center;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.rs-cookie__link:hover { color: var(--ck-ink); }
.rs-cookie__link:focus-visible { outline: 2px solid var(--ck-focus); outline-offset: 2px; border-radius: 8px; }

.rs-cookie-scrim {
  position: fixed;
  inset: 0;
  z-index: 9100;
  display: grid;
  place-items: center;
  padding: 20px 16px;
  background: color-mix(in srgb, var(--light-ink-deep) 45%, transparent);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
}
.rs-cookie-panel {
  width: min(480px, 100%);
  max-height: min(90dvh, 640px);
  overflow: auto;
  box-sizing: border-box;
  padding: 22px 22px 20px;
  border-radius: 20px;
  background: var(--ck-paper);
  border: 1px solid var(--ck-line);
  box-shadow: var(--ck-shadow);
  color: var(--ck-ink);
}
.rs-cookie-panel__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}
.rs-cookie-panel__title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.2;
}
.rs-cookie-panel__close {
  flex: none;
  width: 36px;
  height: 36px;
  margin: -4px -4px 0 0;
  border: 0;
  border-radius: 999px;
  background: var(--ck-plate);
  color: var(--ck-ink);
  cursor: pointer;
  display: grid;
  place-items: center;
}
.rs-cookie-panel__close:hover { background: var(--ck-track); }
.rs-cookie-panel__close:focus-visible { outline: 2px solid var(--ck-focus); outline-offset: 2px; }
.rs-cookie-panel__lead {
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--ck-muted);
}
.rs-cookie-panel__lead a {
  color: var(--ck-ink);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.rs-cookie-cats {
  list-style: none;
  margin: 0 0 20px;
  padding: 0;
  border-radius: 14px;
  border: 1px solid var(--ck-line);
  overflow: hidden;
}
.rs-cookie-cat {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 16px;
  background: var(--ck-plate);
}
.rs-cookie-cat + .rs-cookie-cat { border-top: 1px solid var(--ck-line); }
.rs-cookie-cat__txt { min-width: 0; }
.rs-cookie-cat__name {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.25;
}
.rs-cookie-cat__sub {
  margin: 0;
  font-size: 13px;
  line-height: 1.35;
  color: var(--ck-quiet);
}
.rs-switch {
  flex: none;
  position: relative;
  width: 50px;
  height: 30px;
  border: 0;
  border-radius: 999px;
  padding: 0;
  background: var(--ck-track);
  cursor: pointer;
  transition: background 160ms ease;
}
.rs-switch span {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--ck-paper);
  box-shadow: 0 2px 6px var(--light-shadow);
  transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
}
.rs-switch.on { background: var(--ck-ink); }
.rs-switch.on span { transform: translateX(20px); }
.rs-switch.locked { opacity: 0.85; cursor: default; }
.rs-switch:focus { outline: none; }
.rs-switch:focus-visible { outline: 2px solid var(--ck-focus); outline-offset: 2px; }
.rs-cookie-panel__actions {
  display: flex;
  gap: 10px;
}

@media (max-width: 420px) {
  .rs-cookie { padding: 18px 18px 16px; }
  .rs-cookie__actions,
  .rs-cookie-panel__actions { flex-direction: column; }
}

.rs-cookie-enter-active { transition: transform 420ms cubic-bezier(0.16, 1, 0.3, 1), opacity 420ms ease; }
.rs-cookie-leave-active { transition: transform 300ms ease-in, opacity 300ms ease-in; }
.rs-cookie-enter-from,
.rs-cookie-leave-to { transform: translate(-50%, 40px); opacity: 0; }

.rs-cookie-modal-enter-active { transition: opacity 280ms ease; }
.rs-cookie-modal-leave-active { transition: opacity 200ms ease; }
.rs-cookie-modal-enter-active .rs-cookie-panel,
.rs-cookie-modal-leave-active .rs-cookie-panel { transition: transform 320ms cubic-bezier(0.16, 1, 0.3, 1), opacity 320ms ease; }
.rs-cookie-modal-enter-from,
.rs-cookie-modal-leave-to { opacity: 0; }
.rs-cookie-modal-enter-from .rs-cookie-panel,
.rs-cookie-modal-leave-to .rs-cookie-panel { transform: translateY(20px) scale(0.98); opacity: 0; }

@media (prefers-reduced-motion: reduce) {
  .rs-cookie-enter-active,
  .rs-cookie-leave-active,
  .rs-cookie-modal-enter-active,
  .rs-cookie-modal-leave-active,
  .rs-cookie-modal-enter-active .rs-cookie-panel,
  .rs-cookie-modal-leave-active .rs-cookie-panel { transition: opacity 200ms ease; }
  .rs-cookie-enter-from,
  .rs-cookie-leave-to { transform: translateX(-50%); }
}
</style>