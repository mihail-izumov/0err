<template>
  <div class="user-coffee-cards-container">
    <div class="user-coffee-card">
      <div class="user-card-content">
        <h3 class="user-card-title">Метод</h3>
        <p class="user-card-description">
          <strong>Комплексная методология диагностики бизнеса.</strong>
        </p>
        <p class="user-card-highlight">
          Изучите, чтобы понять, как мы работаем, и приходите на чекап готовыми к быстрым изменениям.
        </p>
      </div>
      <a href="/checkup/prep/overview.html" class="user-card-button">
        <strong>К статьям</strong>
      </a>
    </div>
    
    <div class="user-coffee-card">
      <div class="user-card-content">
        <h3 class="user-card-title">Чек-лист</h3>
        <p class="user-card-description">
          <strong>Простой 5-дневный план.</strong>
        </p>
        <p class="user-card-highlight">
          Наш подход в действии, создаст почву для серьёзных изменений.
        </p>
      </div>
      <a href="/checkup/checklist" class="user-card-button">
        <strong>К чек-листу</strong>
      </a>
    </div>
  </div>
</template>

<style scoped>
.user-coffee-cards-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin: 2rem 0;
}

.user-coffee-card {
  background: var(--vp-c-bg-soft);
  border: 2px solid transparent;
  border-radius: 12px;
  padding: 28px;
  display: flex;
  flex-direction: column;
  height: 100%;
  transition: all 0.3s ease;
}

.user-coffee-card:hover {
  border-color: var(--dark-lime);
  transform: translateY(-2px);
  box-shadow: none;
}

.user-card-content {
  flex: 1;
  margin-bottom: 1.5rem;
}

.user-card-title {
  color: var(--dark-lime) !important;
  margin: 0 0 1.2rem 0;
  font-size: 1.4rem;
  font-weight: 600;
  line-height: 1.3;
}

.user-card-description {
  margin: 0 0 1.2rem 0;
  line-height: 1.6;
  color: var(--vp-c-text-1);
  font-size: 1.05rem;
}

.user-card-highlight {
  margin: 0;
  line-height: 1.6;
  color: var(--vp-c-text-1);
  font-size: 1.05rem;
}

.user-card-button {
  background: var(--dark-lime);
  color: var(--dark-quiet) !important;
  padding: 16px 32px;
  border-radius: 12px;
  text-decoration: none;
  text-align: center;
  font-weight: 600;
  font-size: 1.05rem;
  transition: all 0.3s ease;
  border: none;
  cursor: pointer;
  margin-top: auto;
  display: block;
  width: 100%;
}

.user-card-button:hover {
  background: var(--dark-lime);
  transform: translateY(-1px);
  box-shadow: none;
}

.user-card-button:active {
  transform: translateY(0);
}

/* Светлая тема */
:root:not(.dark) .user-coffee-card {
  background: var(--dark-card-soft);
  border: 2px solid transparent;
}

:root:not(.dark) .user-coffee-card:hover {
  border-color: var(--dark-lime);
}

:root:not(.dark) .user-card-title {
  color: var(--dark-lime-hot) !important;
}

:root:not(.dark) .user-card-button {
  background: var(--dark-lime-hot);
  color: var(--dark-lime-ink) !important;
}

:root:not(.dark) .user-card-button:hover {
  background: var(--dark-lime-hot);
}

/* Мобильная адаптация */
@media (max-width: 768px) {
  .user-coffee-cards-container {
    grid-template-columns: 1fr;
    gap: 1rem;
    margin: 1.5rem 0;
  }
  
  .user-coffee-card {
    padding: 24px;
  }
  
  .user-card-title {
    font-size: 1.25rem;
    margin-bottom: 1rem;
  }
  
  .user-card-description,
  .user-card-highlight {
    font-size: 1rem;
  }
  
  .user-card-button {
    padding: 16px 24px;
    font-size: 1rem;
  }
}

@media (max-width: 480px) {
  .user-coffee-cards-container {
    margin: 1rem 0;
  }
  
  .user-coffee-card {
    padding: 20px;
  }
  
  .user-card-title {
    font-size: 1.2rem;
  }
  
  .user-card-description,
  .user-card-highlight {
    font-size: 0.95rem;
  }
  
  .user-card-button {
    padding: 14px 20px;
    font-size: 0.95rem;
  }
}
</style>
