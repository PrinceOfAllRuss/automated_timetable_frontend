<template>
  <div class="modal">
    <div class="modal__backdrop" @click="$emit('close')"></div>
    <div class="modal__content">
      <div class="modal__head">
        <h3>Детали занятия</h3>
        <button class="ghost modal__close" @click="$emit('close')">
          <span class="material-symbols-rounded">close</span>
        </button>
      </div>
      <div class="details">
        <div class="details__item">
          <span class="details__label">Дисциплина</span>
          <span class="details__value">{{ entry.discipline }}</span>
        </div>
        <div class="details__item">
          <span class="details__label">Группа</span>
          <span class="details__value">{{ entry.group }}</span>
        </div>
        <div class="details__item">
          <span class="details__label">Аудитория</span>
          <span class="details__value">{{ entry.room }}</span>
        </div>
        <div class="details__item">
          <span class="details__label">Преподаватель</span>
          <span class="details__value">{{ entry.teacher }}</span>
        </div>
        <div class="details__item">
          <span class="details__label">День</span>
          <span class="details__value">{{ entry.day }}</span>
        </div>
        <div class="details__item">
          <span class="details__label">Слот</span>
          <span class="details__value">{{ timeSlots[entry.slot] }}</span>
        </div>
        <div class="details__item">
          <span class="details__label">Дата</span>
          <span class="details__value">{{ entry.date }}</span>
        </div>
        <div class="details__item">
          <span class="details__label">Повторение</span>
          <span class="details__value">{{ ruleLabel }}</span>
        </div>
      </div>
      <div class="modal__actions modal__actions--split">
        <div v-if="canEdit" class="modal__actions-group">
          <button class="ghost" @click="$emit('request-edit')">
            <span class="material-symbols-rounded">edit</span>
            Изменить
          </button>
          <button class="ghost ghost--danger" @click="$emit('request-delete')">
            <span class="material-symbols-rounded">delete</span>
            Удалить занятие
          </button>
        </div>
        <button class="ghost" @click="$emit('close')">Закрыть</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SessionDetailsModal',
  props: {
    entry: {
      type: Object,
      required: true,
    },
    timeSlots: {
      type: Array,
      required: true,
    },
    canEdit: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['close', 'request-edit', 'request-delete'],
  computed: {
    ruleLabel() {
      if (this.entry.ruleType === 'BIWEEKLY_EVEN') {
        return 'Четная неделя'
      }
      if (this.entry.ruleType === 'BIWEEKLY_ODD') {
        return 'Нечетная неделя'
      }
      return 'Каждую неделю'
    },
  },
}
</script>
