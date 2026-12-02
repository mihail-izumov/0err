<template>
  <div class="custom-dropdown-list">
    <details>
      <summary>Есть цели, но нет стратегии роста</summary>
      <ul class="custom-bullets">
        <li>Отсутствие четкой стратегии приводит к хаотичному развитию, что снижает эффективность использования ресурсов</li>
        <li>Невозможность определить приоритеты и сфокусироваться на ключевых направлениях роста</li>
        <li>Сложности с прогнозированием результатов и оценкой рисков, что делает бизнес менее привлекательным для инвесторов</li>
        <li>Непоследовательность в действиях команды, что приводит к потере времени и снижению мотивации сотрудников</li>
        <li>Упущенные возможности на рынке из-за отсутствия системного подхода к анализу и планированию</li>
      </ul>
    </details>
    <details>
      <summary>Быстрое расширение сети приводит к снижению контроля качества и увеличению операционных проблем</summary>
      <ul class="custom-bullets">
        <li>Увеличение числа расторгнутых договоров с партнерами из-за несоответствия ожиданий и реального уровня поддержки</li>
        <li>Рост задолженности партнеров, что создает финансовую нестабильность и увеличивает нагрузку на управляющую компанию</li>
        <li>Сложности с поддержанием единого стандарта качества в разных подразделениях, что негативно сказывается на репутации бренда</li>
        <li>Увеличение операционных проблем, связанных с коммуникацией между подразделениями, что замедляет принятие решений</li>
        <li>Потеря доверия со стороны клиентов и партнеров, что снижает лояльность и увеличивает отток</li>
      </ul>
    </details>
    <details>
      <summary>Низкий уровень удержания клиентов, вызванный размытым позиционированием на рынке</summary>
      <ul class="custom-bullets">
        <li>Клиенты не понимают, в чем уникальность вашего продукта или услуги, что снижает их интерес и лояльность</li>
        <li>Сложности с формированием четкого УТП (уникального торгового предложения), что делает бизнес менее конкурентоспособным</li>
        <li>Высокие затраты на привлечение новых клиентов из-за недостаточной работы с удержанием текущих</li>
        <li>Негативное влияние на финансовые показатели из-за постоянной необходимости компенсировать отток клиентов</li>
        <li>Потеря доли рынка из-за недостаточного понимания потребностей целевой аудитории и слабой работы с обратной связью</li>
      </ul>
    </details>
    <details>
      <summary>Не успеваете адаптироваться к изменениям на рынке</summary>
      <ul class="custom-bullets">
        <li>Игнорирование новых трендов и технологий, что делает бизнес менее конкурентоспособным</li>
        <li>Задержки в принятии решений из-за отсутствия актуальных данных и аналитики</li>
        <li>Упущенные возможности для роста из-за недостаточной гибкости и скорости реакции на изменения</li>
        <li>Сложности с внедрением инноваций, что приводит к стагнации и снижению интереса со стороны клиентов и инвесторов</li>
        <li>Риск потерять лидирующие позиции на рынке из-за медленной адаптации к новым условиям</li>
      </ul>
    </details>
    <details>
      <summary>Недостаточная прозрачность и управляемость бизнеса</summary>
      <ul class="custom-bullets">
        <li>Разрозненные данные и отсутствие единой системы управления затрудняют контроль за ключевыми метриками</li>
        <li>Сложности с оценкой эффективности работы команды и отдельных сотрудников</li>
        <li>Невозможность оперативно выявлять и устранять проблемы, что увеличивает издержки</li>
        <li>Недоверие со стороны инвесторов из-за отсутствия прозрачности в отчетности и процессах</li>
        <li>Потеря времени и ресурсов на ручное управление и исправление ошибок, которые можно было бы избежать с помощью цифровых инструментов</li>
      </ul>
    </details>
  </div>
</template>

<script setup>
// Статический компонент
</script>

<style scoped>
.custom-dropdown-list {
  margin: 1.15em 0 1.15em 0;
  padding: 0;
}
.custom-dropdown-list details,
.custom-dropdown-list summary {
  margin: 0 !important;
  padding: 0 !important;
  background: none !important;
  border: none !important;
  box-shadow: none !important;
}

.custom-dropdown-list details {
  background: var(--dark-card) !important;
  border-radius: 11px;
  margin-bottom: 13px !important;
  box-shadow: none;
  padding: 0.11em 0 0.11em 0;
  transition: all 0.16s;
  overflow: hidden;
}

.custom-dropdown-list summary {
  font-size: 1em;
  font-weight: 500;
  color: var(--dark-quiet);
  cursor: pointer;
  padding: 0.62em 1.4em 0.62em 0.95em !important; /* увеличен right padding */
  margin: 0.18em 0 0.18em 0 !important;
  line-height: 1.19;
  user-select: none;
}

.custom-dropdown-list ul.custom-bullets {
  padding-left: 1em;
  padding-right: 1.35em; /* увеличен right padding для контента внутри блока */
  margin: 0.13em 0 0.38em 0;
}

.custom-dropdown-list ul.custom-bullets li {
  color: var(--dark-quiet);
  background: none;
  position: relative;
  margin-bottom: 0.4em;
  padding-left: 1em;
  list-style: none;
  font-size: 0.96em;
  font-weight: 400; /* обычный */
  line-height: 1.37;
}
.custom-dropdown-list ul.custom-bullets li:last-child {
  margin-bottom: 0;
}
.custom-dropdown-list ul.custom-bullets li::before {
  content: '';
  display: inline-block;
  position: absolute;
  left: 0;
  top: 0.66em;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dark-card-soft);
}
</style>
