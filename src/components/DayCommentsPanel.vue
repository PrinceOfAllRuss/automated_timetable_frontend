<template>
  <div class="day-comments-trigger" :class="{ 'day-comments-trigger--compact': compact }">
    <button
      type="button"
      class="ghost"
      :aria-label="compact ? 'Комментарии на день' : undefined"
      :title="compact ? 'Комментарии на день' : undefined"
      @click="openModal"
    >
      <span class="material-symbols-rounded">comment</span>
      <span v-if="!compact">Комментарии на день</span>
      <span class="day-comments-trigger__count">{{ activeComments.length }}</span>
    </button>

    <Teleport to="body">
      <transition name="modal-fade">
        <div v-if="isOpen" class="modal">
          <div class="modal__backdrop" @click="closeModal"></div>
          <div class="modal__content day-comments-modal">
            <div class="modal__head">
              <div>
                <h3>Комментарии на день</h3>
                <p class="day-comments-modal__date">{{ displayDate }}</p>
              </div>
              <button class="ghost modal__close" @click="closeModal">
                <span class="material-symbols-rounded">close</span>
              </button>
            </div>

            <div v-if="visibleComments.length" class="day-comments__table-wrap">
              <table class="day-comments__table">
                <thead>
                  <tr>
                    <th>Автор</th>
                    <th>Email</th>
                    <th>Добавлен</th>
                    <th>Комментарий</th>
                    <th class="day-comments__actions-cell">Действия</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="comment in visibleComments" :key="comment.id">
                    <td>{{ authorName(comment) }}</td>
                    <td>{{ authorEmail(comment) }}</td>
                    <td>{{ formatCreatedAt(comment.createdAt) }}</td>
                    <td class="day-comments__text">{{ previewText(comment.commentText) }}</td>
                    <td class="day-comments__actions-cell">
                      <div class="day-comments__row-actions">
                        <button
                          type="button"
                          class="ghost day-comments__icon-btn"
                          title="Просмотреть комментарий"
                          @click="openPreview(comment)"
                        >
                          <span class="material-symbols-rounded">visibility</span>
                        </button>
                        <template v-if="canManageComment(comment)">
                          <button
                            type="button"
                            class="ghost day-comments__icon-btn"
                            :disabled="isSaving"
                            title="Изменить комментарий"
                            @click="openForm(comment)"
                          >
                            <span class="material-symbols-rounded">edit</span>
                          </button>
                          <button
                            type="button"
                          class="ghost ghost--danger day-comments__icon-btn"
                          :disabled="isSaving"
                          title="Удалить комментарий"
                          @click="openDeleteConfirm(comment)"
                        >
                          <span class="material-symbols-rounded">delete</span>
                        </button>
                        </template>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p v-else class="day-comments__empty">Комментариев пока нет.</p>

            <div v-if="totalPages > 1" class="day-comments__pagination">
              <button type="button" class="ghost" :disabled="currentPage === 1" @click="currentPage -= 1">
                <span class="material-symbols-rounded">chevron_left</span>
              </button>
              <span>{{ currentPage }} / {{ totalPages }}</span>
              <button type="button" class="ghost" :disabled="currentPage === totalPages" @click="currentPage += 1">
                <span class="material-symbols-rounded">chevron_right</span>
              </button>
            </div>

            <button
              v-if="!isFormOpen"
              type="button"
              class="primary full"
              @click="openForm()"
            >
              <span class="material-symbols-rounded">add</span>
              Добавить новый комментарий
            </button>

            <form v-if="isFormOpen" class="day-comments__form" @submit.prevent="submitComment">
              <label>
                <span>{{ editingComment ? 'Редактирование комментария' : 'Новый комментарий' }}</span>
                <textarea
                  v-model="commentDraft"
                  maxlength="300"
                  rows="4"
                  placeholder="Введите комментарий"
                ></textarea>
              </label>
              <div class="day-comments__actions">
                <span>{{ commentDraft.length }}/300</span>
                <div>
                  <button
                    type="button"
                    class="ghost"
                    :disabled="isSaving"
                    @click="closeForm"
                  >
                    Отмена
                  </button>
                  <button
                    v-if="editingComment"
                    type="button"
                    class="ghost ghost--danger"
                    :disabled="isSaving"
                    @click="openDeleteConfirm(editingComment)"
                  >
                    Удалить
                  </button>
                  <button
                    type="submit"
                    class="primary"
                    :disabled="!canSubmitComment || isSaving"
                  >
                    {{ isSaving ? 'Сохраняем...' : 'Сохранить' }}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </transition>

      <transition name="modal-fade">
        <div v-if="previewComment" class="modal modal--stacked">
          <div class="modal__backdrop" @click="closePreview"></div>
          <div class="modal__content day-comments-preview-modal">
            <div class="modal__head">
              <div>
                <h3>Комментарий</h3>
                <p class="day-comments-modal__date">{{ displayDate }}</p>
              </div>
              <button class="ghost modal__close" @click="closePreview">
                <span class="material-symbols-rounded">close</span>
              </button>
            </div>
            <div class="day-comments__preview-author">
              <strong>{{ authorName(previewComment) }}</strong>
              <span>{{ authorEmail(previewComment) }}</span>
              <span>Добавлен: {{ formatCreatedAt(previewComment.createdAt) }}</span>
            </div>
            <p class="day-comments__preview-text">{{ previewComment.commentText }}</p>
            <div class="modal__actions">
              <button type="button" class="ghost" @click="closePreview">Закрыть</button>
            </div>
          </div>
        </div>
      </transition>

      <transition name="modal-fade">
        <div v-if="confirmComment" class="modal modal--stacked">
          <div class="modal__backdrop" @click="closeDeleteConfirm"></div>
          <div class="modal__content confirm-modal">
            <div class="modal__head">
              <h3>Вы точно хотите удалить комментарий?</h3>
              <button class="ghost modal__close" @click="closeDeleteConfirm">
                <span class="material-symbols-rounded">close</span>
              </button>
            </div>
            <p class="confirm-modal__text">
              Это действие нельзя отменить. Комментарий будет удален из списка за день.
            </p>
            <div class="modal__actions modal__actions--split">
              <button class="ghost" :disabled="isSaving" @click="closeDeleteConfirm">Отмена</button>
              <button class="primary" :disabled="isSaving" @click="confirmDeleteComment">
                {{ isSaving ? 'Удаляем...' : 'Удалить' }}
              </button>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script>
export default {
  name: 'DayCommentsPanel',
  props: {
    date: {
      type: String,
      required: true,
    },
    comments: {
      type: Array,
      default: () => [],
    },
    currentUser: {
      type: Object,
      default: null,
    },
    isSaving: {
      type: Boolean,
      default: false,
    },
    compact: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['save-comment', 'delete-comment'],
  data() {
    return {
      isOpen: false,
      isFormOpen: false,
      editingComment: null,
      previewComment: null,
      confirmComment: null,
      currentPage: 1,
      pageSize: 8,
      commentDraft: '',
    }
  },
  computed: {
    displayDate() {
      if (!this.date) {
        return ''
      }

      const date = new Date(`${this.date}T00:00:00`)
      if (Number.isNaN(date.getTime())) {
        return this.date
      }

      return date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    },
    activeComments() {
      return this.comments.filter((comment) => !comment.isDeleted)
    },
    visibleComments() {
      const start = (this.currentPage - 1) * this.pageSize
      return this.activeComments.slice(start, start + this.pageSize)
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.activeComments.length / this.pageSize))
    },
    canSubmitComment() {
      const text = this.commentDraft.trim()
      return Boolean((this.currentUser?.id || this.currentUser?.email) && text && text.length <= 300)
    },
  },
  watch: {
    date() {
      this.resetList()
      this.closeForm()
    },
  },
  methods: {
    openModal() {
      this.isOpen = true
    },
    closeModal() {
      this.isOpen = false
      this.closeForm()
      this.previewComment = null
      this.confirmComment = null
    },
    openForm(comment = null) {
      this.previewComment = null
      this.editingComment = comment
      this.commentDraft = comment?.commentText || ''
      this.isFormOpen = true
    },
    closeForm() {
      this.isFormOpen = false
      this.editingComment = null
      this.commentDraft = ''
    },
    resetList() {
      this.currentPage = 1
    },
    openPreview(comment) {
      this.closeForm()
      this.previewComment = comment
    },
    closePreview() {
      this.previewComment = null
    },
    openDeleteConfirm(comment) {
      this.confirmComment = comment
    },
    closeDeleteConfirm() {
      this.confirmComment = null
    },
    confirmDeleteComment() {
      if (!this.confirmComment?.id) {
        return
      }

      this.$emit('delete-comment', { commentId: this.confirmComment.id })
      this.confirmComment = null
      this.closeForm()
    },
    commentUser(comment) {
      return comment.user || comment.author || comment.createdBy || {}
    },
    commentUserId(comment) {
      return comment.userId || this.commentUser(comment).id || null
    },
    isOwnComment(comment) {
      if (!this.currentUser?.id && !this.currentUser?.email) {
        return false
      }

      const user = this.commentUser(comment)
      return this.commentUserId(comment) === this.currentUser.id || user.email === this.currentUser.email
    },
    canManageComment(comment) {
      return this.currentUser?.role === 'ADMIN' || this.isOwnComment(comment)
    },
    previewText(text) {
      const value = String(text || '')
      return value.length > 120 ? `${value.slice(0, 120)}...` : value
    },
    authorName(comment) {
      const user = this.commentUser(comment)
      return [user.firstName, user.lastName].filter(Boolean).join(' ').trim() || 'Пользователь'
    },
    authorEmail(comment) {
      const user = this.commentUser(comment)
      return user.email || 'Email не указан'
    },
    formatCreatedAt(value) {
      if (!value) {
        return '—'
      }

      const date = new Date(value)
      if (Number.isNaN(date.getTime())) {
        return value
      }

      return date.toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    },
    submitComment() {
      if (!this.canSubmitComment) {
        return
      }

      this.$emit('save-comment', {
        date: this.date,
        commentId: this.editingComment?.id || null,
        commentText: this.commentDraft,
      })
      this.isFormOpen = false
      this.editingComment = null
    },
  },
}
</script>
