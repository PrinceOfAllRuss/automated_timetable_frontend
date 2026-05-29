<template>
  <div class="modal">
    <div class="modal__backdrop" @click="$emit('close')"></div>
    <div class="modal__content confirm-modal">
      <div class="modal__head">
        <h3>{{ title }}</h3>
        <button class="ghost modal__close" @click="$emit('close')">
          <span class="material-symbols-rounded">close</span>
        </button>
      </div>
      <p class="confirm-modal__text">
        {{ text }}
      </p>
      <div class="modal__actions modal__actions--split">
        <button class="ghost" :disabled="isBusy" @click="$emit('close')">Отмена</button>
        <button class="primary" :disabled="isBusy" @click="$emit('confirm')">
          {{ isBusy ? busyLabel : confirmLabel }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ConfirmActionModal',
  props: {
    title: {
      type: String,
      default: 'Вы точно хотите удалить занятие?',
    },
    text: {
      type: String,
      default: 'Это действие нельзя отменить. Занятие будет удалено из расписания.',
    },
    confirmLabel: {
      type: String,
      default: 'Удалить',
    },
    busyLabel: {
      type: String,
      default: 'Удаляем...',
    },
    isBusy: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['close', 'confirm'],
}
</script>
