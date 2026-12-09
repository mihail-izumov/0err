<script setup lang="ts">
// @ts-nocheck
// LegalLinks.vue — правовой блок внизу страниц (UL-14).
//
// Второй круг, слово Михаила 07.10, 10:17: «эти 4 ссылки и текст про ип
// по дизайну выглядит ну совсем сыро… сделай дизайн нижнего блока так чтобы
// было прям круто-круто в стиле ранскеил… и надо сделай заголовок». Поэтому
// блок — секция страницы, как «Ранскеил растёт на Ультре.»: ярлык шрифтом
// марки, заголовок с точкой, строка; документы — строками в стеклянной
// карточке, как карточки под людьми; cookies — строкой с текущим выбором
// и кнопкой. Слова — предложены (`tasks/UL-14-…/ЗАДАНИЕ.md` §6).
//
// Третий круг, его слово 10:31: разделители во всю ширину; всё одной плашкой —
// под cookies своей строкой почта («email дал отдельно… чтобы реально хотелось
// написать»), без слова «Почта» и не в ряду с ИНН; оператор с ИНН и ОГРНИП —
// нижним поясом той же карточки через разделитель (§7).
//
// Где стоит: подвал главной (`Footer.vue`, над пилюлей марки — пилюля
// закрывает страницу), «Старт» (`FokusApp.vue`), правовые страницы
// (`LegalPage.vue`, без заголовка — там он уже есть).
// `tone` — по холсту: тёмный на титане главной, светлый на «Старте».
import { computed, onMounted } from 'vue'
import { ArrowUpRight, BadgeCheck, ChevronRight, Cookie, FileLock, FileText, Mail, Receipt, ShieldCheck } from 'lucide-vue-next'
import { PAGE } from '../tokens'
import { choice, loadChoice, openCookieSettings } from '../consent/consent'
import { DOCS, OPERATOR, type DocId } from './docs'
import { checkFokusDocs, fokusDocsShown, isFokusDoc } from './gate'

// `blank` — документы открываются в новом окне: на странице «Чекап» человек посреди чек-листа и не должен его терять
// (UD-155, его слово 13.10.2026, 18:47, п. 4: «в правовом блоке открывай ссылки в новом окне»). Без него — как было.
const props = withDefaults(defineProps<{ tone?: 'dark' | 'light'; heading?: boolean; current?: DocId; blank?: boolean }>(), {
  tone: 'dark',
  heading: true,
  blank: false,
})

const HEAD = {
  title: 'Всё прозрачно',
  // Строка — двумя строками на всех ширинах (слово Михаила 07.10, 13:51: «замени
  // "по закону" на другой смысл, чтобы было в контексте всей страницы, чего ещё
  // не сказали, и тут самое место; и перенос строк акцентный для десктопа
  // и мобилки», UL-13). Главная этого ещё не говорила: данные не продаём —
  // политика, раздел «Не продаём». Прежде — «Заявки, данные и cookies — по закону
  // и без мелкого шрифта.»
  line: ['Данные не продаём.', 'Заявки и cookies\u00a0— без мелкого шрифта.'],
}

// Порядок — когда документ вступает в силу: заявка, данные, оплата. Соглашение
// и оферта Фокуса (UD-98) — по воротам `gate.ts`: на боевом их нет, пока выход
// не включён. Слова двух новых строк — совет текстов 08.10 (UL-14,
// `СОВЕТ-юрдокументы-08.10.md`): подписи безличные, марка не склоняется.
const ALL_ROWS = [
  { id: 'terms' as DocId, icon: FileText, title: 'Условия использования', sub: 'Что значит заявка и кто за что отвечает' },
  { id: 'confidentiality' as DocId, icon: FileLock, title: 'Соглашение о конфиденциальности (NDA)', sub: 'Как бережём сведения о бизнесе до и после оплаты' },
  { id: 'policy' as DocId, icon: ShieldCheck, title: 'Политика обработки данных', sub: 'Какие данные храним, зачем и сколько' },
  { id: 'consent' as DocId, icon: BadgeCheck, title: 'Согласие на обработку данных', sub: 'Что подтверждает галочка в заявке' },
  { id: 'offer' as DocId, icon: Receipt, title: 'Оферта Ранскеил Фокус', sub: 'Цена, переносы и возврат денег' },
]
const ROWS = computed(() => ALL_ROWS.filter((r) => !isFokusDoc(r.id) || fokusDocsShown.value))

const MAIL_SUB = 'Вопросы о данных — ответим за 10 рабочих дней'

const cookieState = computed(() =>
  choice.value === 'all' ? 'Приняты все' : choice.value === 'necessary' ? 'Только необходимые' : 'Пока не выбрано',
)

// Цвета — токены страницы: на титане палитра главной (`tokens.ts`), на светлом —
// токены Трека из `main.css`. Одна разметка, две палитры переменными.
const vars = computed(() =>
  props.tone === 'dark'
    ? {
        '--lx-text': PAGE.text, '--lx-sec': PAGE.textSec, '--lx-dim': PAGE.textDim,
        '--lx-accent': PAGE.roseDeep, '--lx-card': PAGE.glassBg, '--lx-border': PAGE.glassBorder,
        '--lx-hair': PAGE.border, '--lx-ico': PAGE.pastelPink, '--lx-hover': PAGE.pastelCream,
        '--lx-pill': PAGE.pastelPinkD, '--lx-band': PAGE.borderSoft,
        '--lx-shadow': '0 8px 24px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
      }
    : {
        '--lx-text': 'var(--text)', '--lx-sec': 'var(--text-secondary)', '--lx-dim': 'var(--text-muted)',
        '--lx-accent': 'var(--action-text)', '--lx-card': 'var(--surface)', '--lx-border': 'var(--line)',
        '--lx-hair': 'var(--line)', '--lx-ico': 'var(--surface-2)', '--lx-hover': 'var(--surface-2)',
        '--lx-pill': 'var(--surface-3)', '--lx-band': 'var(--surface-2)', '--lx-shadow': 'none',
      },
)

onMounted(() => {
  loadChoice()
  checkFokusDocs()
})
</script>

<template>
  <section class="lx" :class="`lx--${tone}`" :style="vars" aria-labelledby="lx-title">
    <header v-if="heading" class="lx-head">
      <!-- Ярлык «Документы» снят словом Михаила 07.10, 13:43 («убери
           надзаголовок "Документы"», UL-13). -->
      <h2 id="lx-title" class="lx-title">{{ HEAD.title }}</h2>
      <p class="lx-line"><span v-for="l in HEAD.line" :key="l" class="lx-line-part">{{ l }}</span></p>
    </header>
    <h2 v-else id="lx-title" class="lx-sr">Документы</h2>

    <div class="lx-card">
      <a
        v-for="r in ROWS"
        :key="r.id"
        :href="DOCS[r.id].path"
        :target="blank ? '_blank' : undefined"
        :rel="blank ? 'noopener' : undefined"
        class="lx-row"
        :aria-current="current === r.id ? 'page' : undefined"
      >
        <span class="lx-ico" aria-hidden="true"><component :is="r.icon" :size="20" :stroke-width="1.9" /></span>
        <span class="lx-txt">
          <span class="lx-name">{{ r.title }}</span>
          <span class="lx-sub">{{ r.sub }}</span>
        </span>
        <ChevronRight class="lx-go" :size="20" aria-hidden="true" />
      </a>
      <button type="button" class="lx-row" @click="openCookieSettings">
        <span class="lx-ico" aria-hidden="true"><Cookie :size="20" :stroke-width="1.9" /></span>
        <span class="lx-txt">
          <span class="lx-name">Cookies и Метрика</span>
          <span class="lx-sub">{{ cookieState }}</span>
        </span>
        <span class="lx-pill">Настроить</span>
      </button>
      <a class="lx-row lx-row--mail" :href="`mailto:${OPERATOR.email}`">
        <span class="lx-ico lx-ico--mail" aria-hidden="true"><Mail :size="20" :stroke-width="1.9" /></span>
        <span class="lx-txt">
          <span class="lx-name lx-mail">{{ OPERATOR.email }}</span>
          <span class="lx-sub">{{ MAIL_SUB }}</span>
        </span>
        <ArrowUpRight class="lx-go" :size="20" aria-hidden="true" />
      </a>

      <dl class="lx-op">
        <div class="lx-op-who">
          <dt>Оператор данных</dt>
          <dd>{{ OPERATOR.short }}</dd>
        </div>
        <div><dt>ИНН</dt><dd>{{ OPERATOR.inn }}</dd></div>
        <div><dt>ОГРНИП</dt><dd>{{ OPERATOR.ogrnip }}</dd></div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.lx {
  max-width: 560px;
  margin: 0 auto;
  padding: 0;
  box-sizing: border-box;
  color: var(--lx-text);
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Inter', system-ui, sans-serif;
  text-transform: none;
  letter-spacing: 0;
  -webkit-font-smoothing: antialiased;
}
.lx *, .lx *::before, .lx *::after { box-sizing: border-box; }
/* Воздух: на титане секция стоит между знаком «Ультра» и пилюлей марки
   (поля подвала уже дают 24 px по бокам); на светлых страницах — своя рамка. */
.lx--dark { padding: 56px 0 44px; }
.lx--light { padding: 48px 16px 12px; }
@media (min-width: 760px) {
  .lx--dark { padding-top: 24px; padding-bottom: 64px; }
}

/* Шапка — как у «Ранскеил растёт на Ультре.»: заголовок той же гарнитуры,
   ярлык над ним — Univers Condensed марки прописными, синим текста. */
.lx-head { text-align: center; margin-bottom: 26px; }
.lx-eyebrow {
  margin: 0 0 12px;
  font-family: 'Ranscale Label', 'Helvetica Neue Condensed', sans-serif;
  font-size: 15px;
  line-height: 1;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--lx-accent);
}
.lx-title {
  margin: 0;
  font-family: 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Inter', system-ui, sans-serif;
  font-size: clamp(32px, 8vw, 44px);
  font-weight: 700;
  line-height: 1.04;
  letter-spacing: -0.03em;
  color: var(--lx-text);
}
.lx-line-part { display: block; }
.lx-line {
  margin: 12px auto 0;
  max-width: 22rem;
  font-size: 17px;
  line-height: 1.45;
  color: var(--lx-sec);
  text-wrap: balance;
}
.lx-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* Документы — строками одной карточки, как список настроек: иконка
   в плашке, имя, что внутри, стрелка. Стекло — как у карточек под людьми. */
.lx-card {
  border-radius: 22px;
  border: 1px solid var(--lx-border);
  background: var(--lx-card);
  box-shadow: var(--lx-shadow);
  overflow: hidden;
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}
.lx-row {
  position: relative;
  width: 100%;
  display: grid;
  grid-template-columns: 40px 1fr auto;
  align-items: center;
  gap: 14px;
  min-height: 72px;
  padding: 14px 18px 14px 16px;
  background: transparent;
  border: 0;
  font: inherit;
  text-align: left;
  text-decoration: none;
  color: var(--lx-text);
  cursor: pointer;
  transition: background 160ms ease;
}
/* Разделители во всю ширину карточки, от края до края (слово 10:31). */
.lx-card > * + * { border-top: 1px solid var(--lx-hair); }
.lx-row:hover,
.lx-row:active { background: var(--lx-hover); }
.lx-row:focus { outline: none; }
.lx-row:focus-visible { outline: 2px solid var(--lx-accent); outline-offset: -2px; border-radius: 22px; }
.lx-ico {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: var(--lx-ico);
  color: var(--lx-accent);
}
.lx-txt { display: grid; gap: 3px; min-width: 0; }
.lx-name { font-size: 17px; font-weight: 600; line-height: 1.25; letter-spacing: -0.01em; }
.lx-sub { font-size: 14px; line-height: 1.35; color: var(--lx-dim); }
.lx-go { color: var(--lx-dim); transition: transform 180ms ease, color 180ms ease; }
.lx-row:hover .lx-go { transform: translateX(3px); color: var(--lx-accent); }
.lx-row[aria-current='page'] .lx-name { color: var(--lx-accent); }
.lx-pill {
  padding: 8px 14px;
  border-radius: 999px;
  background: var(--lx-pill);
  color: var(--lx-text);
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  transition: background 160ms ease, color 160ms ease;
}
.lx-row:hover .lx-pill,
.lx-row:focus-visible .lx-pill {
  background: var(--action);
  color: var(--action-ink);
}

/* Почта — строкой, на которую хочется нажать: адрес крупно синим,
   плашка иконки залита синим, стрелка «наружу». */
.lx-mail { color: var(--lx-accent); }
.lx-ico--mail { background: var(--action); color: var(--action-ink); }

/* Оператор — нижним поясом карточки: свой тон, имя во всю ширину,
   ниже ИНН и ОГРНИП. Цифры моноширинными, чтобы читались. */
.lx-op {
  margin: 0;
  padding: 16px 18px 18px;
  background: var(--lx-band);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px 18px;
}
.lx-op > div { min-width: 0; }
.lx-op-who { grid-column: 1 / -1; }
.lx-op dt {
  margin: 0 0 4px;
  font-family: 'Ranscale Label', 'Helvetica Neue Condensed', sans-serif;
  font-size: 12px;
  line-height: 1;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--lx-dim);
}
.lx-op dd {
  margin: 0;
  font-size: 14px;
  line-height: 1.35;
  color: var(--lx-sec);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.lx-op-who dd { font-size: 15px; color: var(--lx-text); font-weight: 500; }
.lx-op a { color: inherit; text-decoration: none; }
.lx-op a:hover { color: var(--lx-accent); }

@media (max-width: 420px) {
  .lx-row { grid-template-columns: 36px 1fr auto; padding: 13px 12px 13px 14px; gap: 12px; min-height: 66px; }
  .lx-ico { width: 36px; height: 36px; border-radius: 11px; }
  .lx-name { font-size: 16px; }
  .lx-sub { font-size: 13.5px; }
  .lx-pill { padding: 7px 12px; font-size: 13px; }
  .lx-line { font-size: 16px; }
  .lx-op { padding: 14px 14px 16px; }
}
</style>
