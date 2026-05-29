<template>
  <section class="split">
    <div class="panel">
      <h3>Алгоритм генерации</h3>
      <p>
        Система учитывает доступность преподавателей, аудиторий и групп, формируя
        расписание без пересечений и с оптимальным распределением нагрузки.
      </p>
    </div>
    <div class="panel panel--outline">
      <h3>Экспорт расписания</h3>
      <p>Экспортируйте расписание по программам в формате Excel за один клик.</p>
      <button class="ghost">
        <span class="material-symbols-rounded">download</span>
        Скачать шаблон
      </button>
    </div>
  </section>
</template>

<script>
export default {
  name: 'BottomSplit',
}
</script>
