<template>
  <div class="modal">
    <div class="modal__backdrop" @click="$emit('close')"></div>
    <div class="modal__content confirm-modal">
      <div class="modal__head">
        <h3>Вы точно хотите удалить занятие?</h3>
        <button class="ghost modal__close" @click="$emit('close')">
          <span class="material-symbols-rounded">close</span>
        </button>
      </div>
      <p class="confirm-modal__text">
        Это действие нельзя отменить. Занятие будет удалено из расписания.
      </p>
      <div class="modal__actions modal__actions--split">
        <button class="ghost" @click="$emit('close')">Отмена</button>
        <button class="primary" @click="$emit('confirm')">Удалить</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ConfirmDeleteModal',
  emits: ['close', 'confirm'],
}
</script>
