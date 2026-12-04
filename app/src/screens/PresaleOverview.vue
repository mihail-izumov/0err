<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import PresaleFrame from '../presale/PresaleFrame.vue'
import { LAUNCH, OPERATOR, QUESTIONS, SCOPE, STAGES } from '../presale/catalog'

const form = reactive({
  name: '',
  contact: '',
  email: '',
  about: '',
  policy: false,
  consent: false,
})
const error = ref('')
const sent = ref(false)

const ready = computed(() => form.name.trim() && form.contact.trim() && form.email.trim() && form.policy && form.consent)

function submit() {
  error.value = ''
  if (!form.policy || !form.consent) {
    error.value = 'Нужны оба согласия: политика и согласие на обработку данных.'
    return
  }
  if (!ready.value) {
    error.value = 'Заполните имя, контакт и почту.'
    return
  }
  const body = [
    `Имя: ${form.name.trim()}`,
    `Телефон или мессенджер: ${form.contact.trim()}`,
    `Почта: ${form.email.trim()}`,
    form.about.trim() ? `О бизнесе: ${form.about.trim()}` : '',
    'Согласие с политикой и согласием на обработку данных: да',
  ].filter(Boolean).join('\n')
  window.location.href = `mailto:${OPERATOR.email}?subject=${encodeURIComponent('Заявка на предпродажный чекап')}&body=${encodeURIComponent(body)}`
  sent.value = true
}

onMounted(() => {
  document.title = 'Предпродажный чекап бизнеса — Честная цифра'
})
</script>

<template>
  <PresaleFrame>
    <section class="hero">
      <p class="badge">30 рабочих дней · 5 направлений диагностики</p>
      <h1>Предпродажный чекап бизнеса</h1>
      <p class="lead">
        Независимая диагностика бизнеса глазами требовательного покупателя. Отвечаем на 3 главных вопроса собственника:
        готов ли актив к сделке, что выгоднее — продать, усилить или держать — и как обосновать справедливую цену.
      </p>
      <div class="actions">
        <a class="btn" href="#lead">Оставить заявку</a>
        <RouterLink class="btn btn--ghost" to="/checkups/presale/scope">Изучить 5 блоков диагностики</RouterLink>
      </div>
    </section>

    <section class="block" aria-labelledby="docs-h">
      <h2 id="docs-h">3 главных вопроса и 3 итоговых документа</h2>
      <ol class="cards">
        <li v-for="item in QUESTIONS" :key="item.doc">
          <p class="ask">{{ item.ask }}</p>
          <h3>{{ item.doc }}</h3>
          <p>{{ item.text }}</p>
        </li>
      </ol>
    </section>

    <section class="block" aria-labelledby="five-h">
      <h2 id="five-h">5 направлений диагностики</h2>
      <div class="five">
        <RouterLink v-for="item in SCOPE" :key="item.id" class="five-card" :to="`/checkups/presale/scope#${item.id}`">
          <h3>{{ item.title }}</h3>
          <p>{{ item.goal }}</p>
          <ul>
            <li v-for="point in item.points" :key="point">{{ point }}</li>
          </ul>
        </RouterLink>
      </div>
    </section>

    <section class="block" aria-labelledby="price-h">
      <h2 id="price-h">Этапы, сроки и стоимость</h2>
      <ol class="stages">
        <li v-for="stage in STAGES" :key="stage.step">
          <p class="step">{{ stage.step }}</p>
          <h3>{{ stage.name }}</h3>
          <p class="price">{{ stage.price }}</p>
          <p class="meta">{{ stage.meta }}</p>
          <p class="term">{{ stage.term }}</p>
        </li>
      </ol>
      <p class="credit">
        Этапы 1 и 2 проводятся, если Заявка на Основной чекап ещё не согласована напрямую. При прямом согласовании оплачивается Основной чекап.
        Если этапы 1 и 2 были, их сборы (10 000 руб. и 15 000 руб.) засчитываются в стоимость Основного чекапа при оплате в течение 3 рабочих дней после согласования финальной Заявки.
      </p>
    </section>

    <section class="block" aria-labelledby="sla-h">
      <h2 id="sla-h">Порядок запуска и регламент</h2>
      <ol class="launch">
        <li v-for="(step, index) in LAUNCH" :key="step.href">
          <span>{{ String(index + 1).padStart(2, '0') }}</span>
          <div>
            <RouterLink :to="step.href">{{ step.title }}</RouterLink>
            <p>{{ step.text }}</p>
          </div>
        </li>
      </ol>
    </section>

    <section id="lead" class="block form-block" aria-labelledby="lead-h">
      <h2 id="lead-h">Заявка на чекап</h2>
      <p class="form-lead">Напишите, кто вы и как с вами связаться. Счёт выставим только после согласования Заявки.</p>
      <form v-if="!sent" @submit.prevent="submit">
        <label>Имя<input v-model="form.name" name="name" autocomplete="name" required /></label>
        <label>Телефон или мессенджер<input v-model="form.contact" name="contact" autocomplete="tel" required placeholder="Телефон, Telegram или MAX" /></label>
        <label>Почта<input v-model="form.email" name="email" type="email" autocomplete="email" required /></label>
        <label>Кратко о бизнесе<span class="opt">необязательно</span><textarea v-model="form.about" name="about" rows="4" /></label>
        <label class="check">
          <input v-model="form.policy" type="checkbox" required />
          <span>Согласен с <RouterLink to="/legal/policy">политикой обработки данных</RouterLink></span>
        </label>
        <label class="check">
          <input v-model="form.consent" type="checkbox" required />
          <span>Даю <RouterLink to="/legal/consent">согласие на обработку данных</RouterLink></span>
        </label>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button class="btn" type="submit">Оставить заявку</button>
      </form>
      <p v-else class="sent" role="status">Открылось письмо на {{ OPERATOR.email }}. Отправьте его из почтовой программы — так заявка дойдёт до нас.</p>
    </section>
  </PresaleFrame>
</template>

<style scoped>
.hero { text-align: center; padding: 12px 0 8px; }
.badge {
  display: inline-block;
  margin: 0 0 16px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  font-size: 14px;
  font-weight: 600;
}
h1 {
  margin: 0;
  font-size: clamp(36px, 6vw, 56px);
  line-height: 1.02;
  letter-spacing: -0.04em;
  font-weight: 700;
}
.lead { margin: 16px auto 0; max-width: 40rem; font-size: 18px; line-height: 1.5; color: var(--light-muted); }
.actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 22px; }
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid var(--light-ink);
  background: var(--light-ink);
  color: var(--light-on-ink);
  font: inherit;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}
.btn--ghost { background: transparent; color: var(--light-ink); }
.block { margin-top: 56px; }
h2 { margin: 0 0 18px; font-size: clamp(26px, 4vw, 34px); letter-spacing: -0.03em; font-weight: 700; }
.cards, .stages { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
.cards { grid-template-columns: repeat(3, 1fr); }
.cards li, .five-card, .stages li, .form-block form, .sent {
  background: var(--light-paper);
  border: 1px solid var(--light-line);
  border-radius: 16px;
}
.cards li, .stages li { padding: 18px; }
.ask, .step, .meta, .term { margin: 0; color: var(--light-muted); font-size: 14px; }
.cards h3, .five-card h3, .stages h3 { margin: 8px 0; font-size: 20px; letter-spacing: -0.02em; }
.cards p:last-child { margin: 0; color: var(--light-muted); line-height: 1.45; }
.five { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; }
.five-card {
  grid-column: span 2;
  padding: 18px;
  color: inherit;
  text-decoration: none;
}
.five-card:nth-child(4) { grid-column: 2 / span 2; }
.five-card:nth-child(5) { grid-column: 4 / span 2; }
.five-card p { margin: 0 0 10px; color: var(--light-muted); }
.five-card ul { margin: 0; padding-left: 18px; color: var(--light-muted); }
.five-card li { margin: 4px 0; }
.five-card:hover { background: var(--light-plate); }
.stages { grid-template-columns: repeat(3, 1fr); }
.price { margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.03em; }
.credit {
  margin: 12px 0 0;
  padding: 16px 18px;
  border-radius: 16px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  line-height: 1.45;
}
.launch { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.launch li {
  display: grid;
  grid-template-columns: 36px 1fr;
  gap: 12px;
  align-items: start;
  padding: 12px 0;
  border-bottom: 1px solid var(--light-line);
}
.launch span { font-weight: 700; font-variant-numeric: tabular-nums; }
.launch a { color: inherit; font-weight: 700; }
.launch p { margin: 4px 0 0; color: var(--light-muted); }
.form-lead { margin: -6px 0 16px; color: var(--light-muted); }
form { display: grid; gap: 12px; padding: 18px; }
label { display: grid; gap: 6px; font-weight: 600; }
.opt { font-weight: 500; color: var(--light-quiet); }
input, textarea {
  width: 100%;
  border: 1px solid var(--light-line);
  border-radius: 12px;
  background: var(--light-field);
  color: var(--light-ink);
  font: inherit;
  padding: 12px 14px;
}
.check { grid-template-columns: 20px 1fr; align-items: start; font-weight: 500; }
.check input { width: 18px; height: 18px; margin-top: 2px; }
.check a { color: inherit; }
.error { margin: 0; color: var(--light-ink); font-weight: 700; }
.sent { margin: 0; padding: 18px; line-height: 1.5; }
.form-block { scroll-margin-top: 80px; }
@media (max-width: 800px) {
  .cards, .stages, .five { grid-template-columns: 1fr; }
  .five-card, .five-card:nth-child(4), .five-card:nth-child(5) { grid-column: auto; }
}
</style>
