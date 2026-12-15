<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { ArrowUpRight, BadgeCheck, ChevronRight, Cookie, FileLock, FileText, Handshake, Mail, Receipt, Scale, ShieldCheck } from 'lucide-vue-next'
import { RouterLink, useRoute } from 'vue-router'
import { choice, loadChoice, openCookieSettings } from '../apply/consent/consent'
import { OPERATOR, ROWS, type DocSlug } from './catalog'

const props = withDefaults(
  defineProps<{
    current?: DocSlug
    tone?: 'light' | 'dark'
    offerTitle?: string
  }>(),
  { tone: 'light' },
)

const rows = computed(() =>
  ROWS.map((row) =>
    row.slug === 'offer' && props.offerTitle ? { ...row, title: props.offerTitle } : row,
  ),
)

const route = useRoute()

const ICONS = {
  terms: FileText,
  confidentiality: FileLock,
  policy: ShieldCheck,
  consent: BadgeCheck,
  offer: Receipt,
  'partner-offer': Handshake,
  sla: Scale,
} as const

function docHref(slug: DocSlug): string {
  const prefix = route.path.startsWith('/checkups/presale/legal') ? '/checkups/presale/legal' : '/legal'
  return `${prefix}/${slug}`
}

const cookieState = computed(() =>
  choice.value === 'all' ? 'Приняты все' : choice.value === 'necessary' ? 'Только необходимые' : 'Как устроены и как их отключить',
)

onMounted(() => { loadChoice() })
</script>

<template>
  <section id="transparent" class="lx" :class="{ 'tone-dark': tone === 'dark' }" aria-labelledby="lx-title">
    <header class="lx-head">
      <h2 id="lx-title">Всё прозрачно.</h2>
      <p>
        <span>Данные не продаём.</span>
        <span>Заявки и cookies — без мелкого шрифта.</span>
      </p>
    </header>
    <div class="lx-card">
      <RouterLink
        v-for="row in rows"
        :key="row.slug"
        class="lx-row"
        :to="docHref(row.slug)"
        target="_blank"
        rel="noopener noreferrer"
        :aria-current="current === row.slug ? 'page' : undefined"
      >
        <span class="lx-ico" aria-hidden="true"><component :is="ICONS[row.slug]" :size="20" :stroke-width="1.9" /></span>
        <span class="lx-txt">
          <span class="lx-name">{{ row.title }}</span>
          <span class="lx-sub">{{ row.sub }}</span>
        </span>
        <ChevronRight class="lx-go" :size="20" aria-hidden="true" />
      </RouterLink>
      <button type="button" class="lx-row" @click="openCookieSettings">
        <span class="lx-ico" aria-hidden="true"><Cookie :size="20" :stroke-width="1.9" /></span>
        <span class="lx-txt">
          <span class="lx-name">Cookies и Метрика</span>
          <span class="lx-sub">{{ cookieState }}</span>
        </span>
        <span class="lx-pill">Настроить</span>
      </button>
      <a class="lx-row" :href="`mailto:${OPERATOR.email}`" target="_blank" rel="noopener noreferrer">
        <span class="lx-ico lx-ico--mail" aria-hidden="true"><Mail :size="20" :stroke-width="1.9" /></span>
        <span class="lx-txt">
          <span class="lx-name lx-mail">{{ OPERATOR.email }}</span>
          <span class="lx-sub">Вопросы о данных — ответим за 10 рабочих дней</span>
        </span>
        <ArrowUpRight class="lx-go" :size="20" aria-hidden="true" />
      </a>
      <dl class="lx-op">
        <div class="lx-op-who">
          <dt>Оператор данных</dt>
          <dd>{{ OPERATOR.name }}</dd>
        </div>
        <div><dt>ИНН</dt><dd>{{ OPERATOR.inn }}</dd></div>
        <div><dt>ОГРНИП</dt><dd>{{ OPERATOR.ogrnip }}</dd></div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.lx {
  scroll-margin-top: 84px;
  box-sizing: border-box;
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  padding: 0 16px;
  color: var(--light-ink);
}
.lx-head { text-align: center; margin-bottom: 26px; }
.lx-head h2 {
  margin: 0;
  font-size: clamp(32px, 8vw, 44px);
  font-weight: 700;
  line-height: 1.04;
  letter-spacing: -0.03em;
}
.lx-head p { margin: 12px auto 0; max-width: 22rem; color: var(--light-muted); font-size: 17px; line-height: 1.45; }
.lx-head span { display: block; }
.lx-card {
  border-radius: 22px;
  border: 1px solid var(--light-line);
  background: var(--light-paper);
  overflow: hidden;
}
.lx-row {
  width: 100%;
  display: grid;
  grid-template-columns: 40px 1fr auto;
  align-items: center;
  gap: 14px;
  min-height: 72px;
  padding: 14px 18px 14px 16px;
  border: 0;
  font: inherit;
  text-align: left;
  text-decoration: none;
  color: inherit;
  background: transparent;
  cursor: pointer;
}
.lx-card > * + * { border-top: 1px solid var(--light-line); }
.lx-row:hover { background: var(--light-plate); }
.lx-ico {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: var(--light-plate);
  color: var(--light-ink);
}
.lx-ico--mail { background: var(--light-ink); color: var(--light-on-ink); }
.lx-txt { display: grid; gap: 3px; min-width: 0; }
.lx-name { font-size: 17px; font-weight: 600; line-height: 1.25; letter-spacing: -0.01em; }
.lx-sub { font-size: 14px; line-height: 1.35; color: var(--light-quiet); }
.lx-go { color: var(--light-quiet); }
.lx-mail { color: var(--light-ink); }
.lx-row[aria-current='page'] .lx-name { text-decoration: underline; text-underline-offset: 3px; }
.lx-pill {
  padding: 8px 14px;
  border-radius: 999px;
  background: var(--light-plate);
  color: var(--light-ink);
  font-size: 14px;
  font-weight: 600;
  transition: background 160ms ease, color 160ms ease;
}
.lx-row:hover .lx-pill,
.lx-row:focus-visible .lx-pill {
  background: var(--light-ink);
  color: var(--light-on-ink);
}
.lx-op {
  margin: 0;
  padding: 16px 18px 18px;
  background: var(--light-plate);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px 18px;
}
.lx-op-who { grid-column: 1 / -1; }
.lx-op dt {
  margin: 0 0 4px;
  font-size: 12px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--light-quiet);
}
.lx-op dd { margin: 0; font-size: 14px; color: var(--light-muted); font-variant-numeric: tabular-nums; }
.lx-op-who dd { font-size: 15px; color: var(--light-ink); font-weight: 500; }
.lx.tone-dark {
  max-width: none;
  margin: 56px 0 0;
  padding: 0;
  color: var(--dark-ink);
}
.lx.tone-dark .lx-head { text-align: left; }
.lx.tone-dark .lx-head h2 {
  font-size: clamp(26px, 4vw, 34px);
  letter-spacing: -0.03em;
}
.lx.tone-dark .lx-head p {
  margin: 12px 0 0;
  max-width: 40rem;
  color: var(--dark-quiet);
}
.lx.tone-dark .lx-card {
  border-color: var(--dark-hairline);
  background: var(--dark-card);
}
.lx.tone-dark .lx-card > * + * { border-top-color: var(--dark-hairline); }
.lx.tone-dark .lx-row:hover { background: var(--dark-card-raise); }
.lx.tone-dark .lx-ico {
  background: var(--dark-card-raise);
  color: var(--dark-ink);
}
.lx.tone-dark .lx-ico--mail {
  background: var(--dark-ink);
  color: var(--dark-lime-ink);
}
.lx.tone-dark .lx-sub,
.lx.tone-dark .lx-go { color: var(--dark-quiet); }
.lx.tone-dark .lx-mail { color: var(--dark-ink); }
.lx.tone-dark .lx-pill {
  background: var(--dark-card-raise);
  color: var(--dark-ink);
}
.lx.tone-dark .lx-row:hover .lx-pill,
.lx.tone-dark .lx-row:focus-visible .lx-pill {
  background: var(--dark-ink);
  color: var(--dark-lime-ink);
}
.lx.tone-dark .lx-op { background: var(--dark-card-raise); }
.lx.tone-dark .lx-op dt { color: var(--dark-quiet); }
.lx.tone-dark .lx-op dd { color: var(--dark-prose); }
.lx.tone-dark .lx-op-who dd { color: var(--dark-ink); }
</style>
