<template>
  <section class="hero">
    <div>
      <p class="eyebrow">Дипломный проект</p>
      <h1>Единый центр управления расписанием факультета.</h1>
      <p class="subtitle">
        Вводите дисциплины, аудитории и группы, проверяйте конфликты и выгружайте
        расписание в Excel — всё в одном интерфейсе.
      </p>
    </div>
    <div class="hero-card">
      <div class="hero-card__icon">
        <span class="material-symbols-rounded">warning</span>
      </div>
      <div>
        <p class="hero-card__title">Проверка конфликтов</p>
        <p class="hero-card__value">
          {{ conflictCount }} активн.
        </p>
        <p class="hero-card__note">Реальное время · контроль ресурсов</p>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'HeroSection',
  props: {
    conflictCount: {
      type: Number,
      required: true,
    },
  },
}
</script>
