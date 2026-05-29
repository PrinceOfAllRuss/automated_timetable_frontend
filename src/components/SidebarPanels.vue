<template>
  <aside class="sidebar">
    <div class="sticky-stack">
      <div class="panel panel--soft">
        <h3>Каталоги данных</h3>
        <div class="catalog">
          <div>
            <p class="catalog__label">Дисциплины</p>
            <p class="catalog__value">{{ disciplinesCount }}</p>
          </div>
          <div>
            <p class="catalog__label">Пользователи</p>
            <p class="catalog__value">{{ usersCount }}</p>
          </div>
          <div>
            <p class="catalog__label">Аудитории</p>
            <p class="catalog__value">{{ roomsCount }}</p>
          </div>
          <div>
            <p class="catalog__label">Группы</p>
            <p class="catalog__value">{{ groupsCount }}</p>
          </div>
        </div>
      <button class="ghost full" :disabled="!canEdit" @click="$emit('edit-catalog')">
        <span class="material-symbols-rounded">dataset</span>
        Открыть каталог
      </button>
      </div>
    </div>
  </aside>
</template>

<script>
export default {
  name: 'SidebarPanels',
  emits: ['edit-catalog'],
  props: {
    disciplinesCount: {
      type: Number,
      required: true,
    },
    usersCount: {
      type: Number,
      required: true,
    },
    roomsCount: {
      type: Number,
      required: true,
    },
    groupsCount: {
      type: Number,
      required: true,
    },
    canEdit: {
      type: Boolean,
      default: false,
    },
  },
}
</script>
