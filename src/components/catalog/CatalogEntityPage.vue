<template>
  <div class="catalog-entity">
    <transition name="catalog-edit-panel" mode="out-in">
      <div v-if="isFormOpen" class="catalog-create">
        <div class="catalog-create__head">
          <div>
            <p class="catalog-route__eyebrow">{{ formEyebrow }}</p>
            <h3>{{ formTitle }}</h3>
          </div>
          <button type="button" class="ghost" :disabled="isSaving" @click="closeForm">
            <span class="material-symbols-rounded">close</span>
          </button>
        </div>
        <form class="catalog-create__form" @submit.prevent="submitForm">
          <label v-for="field in activeFields" :key="field.key" class="catalog-create__field">
            <span>{{ field.label }}</span>
            <select
              v-if="field.type === 'select'"
              v-model="draft[field.key]"
              :class="{ 'catalog-create__select--placeholder': !draft[field.key] }"
            >
              <option value="" disabled>{{ field.placeholder || 'Выберите значение' }}</option>
              <option
                v-for="option in field.options || []"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </option>
            </select>
            <input
              v-else
              v-model="draft[field.key]"
              :type="field.type || 'text'"
              :min="field.min"
              :placeholder="field.placeholder"
            />
          </label>
          <div class="catalog-create__actions">
            <button type="button" class="ghost" :disabled="isSaving" @click="closeForm">Отмена</button>
            <button type="submit" class="primary" :disabled="isSaving">
              {{ submitLabel }}
            </button>
          </div>
        </form>
      </div>
    </transition>

    <div class="catalog-table-wrap">
      <table class="catalog-table">
        <thead>
          <tr>
            <th v-for="column in activeColumns" :key="column.key">{{ column.label }}</th>
            <th class="catalog-table__actions-cell">Действия</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!items.length">
            <td :colspan="activeColumns.length + 1" class="catalog-table__empty">
              Список пока пуст. Создайте первую запись.
            </td>
          </tr>
          <tr
            v-for="item in items"
            :key="item.id || rowKey(item)"
            :class="{ 'catalog-table__row--editing': formMode === 'edit' && editingId === item.id }"
          >
            <td v-for="column in activeColumns" :key="column.key">{{ formatCell(item, column) }}</td>
            <td class="catalog-table__actions-cell">
              <div class="catalog-table__actions">
              <button
                type="button"
                class="ghost"
                :disabled="!canEdit || isSaving"
                @click="openEditForm(item)"
              >
                <span class="material-symbols-rounded">edit</span>
                Изменить
              </button>
              <button
                type="button"
                class="ghost ghost--danger"
                :disabled="!canEdit || isSaving || deletingId === item.id"
                @click="$emit('delete-entity', { category, id: item.id })"
                >
                  <span class="material-symbols-rounded">delete</span>
                  {{ deletingId === item.id ? 'Удаляем...' : 'Удалить' }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import { getCategoryConfig, getCategoryItems } from '../../catalog/config'

export default {
  name: 'CatalogEntityPage',
  props: {
    category: { type: String, required: true },
    users: { type: Array, default: () => [] },
    groups: { type: Array, required: true },
    teachers: { type: Array, required: true },
    rooms: { type: Array, required: true },
    disciplines: { type: Array, required: true },
    canEdit: { type: Boolean, default: false },
    isSaving: { type: Boolean, default: false },
    deletingId: { type: Number, default: null },
    openCreateSignal: { type: Number, default: 0 },
    saveVersion: { type: Number, default: 0 },
  },
  emits: ['create-entity', 'update-entity', 'delete-entity'],
  data() {
    return {
      isFormOpen: false,
      formMode: 'create',
      editingId: null,
      draft: {},
    }
  },
  computed: {
    activeConfig() {
      return getCategoryConfig(this.category)
    },
    activeColumns() {
      return this.activeConfig?.columns || []
    },
    activeFields() {
      return this.activeConfig?.fields || []
    },
    items() {
      return getCategoryItems(this.category, this)
    },
    createTitle() {
      return this.activeConfig ? `Создать ${this.activeConfig.singularTitle}` : ''
    },
    editTitle() {
      return this.activeConfig ? `Изменить ${this.activeConfig.singularTitle}` : ''
    },
    formTitle() {
      return this.formMode === 'edit' ? this.editTitle : this.createTitle
    },
    formEyebrow() {
      return this.formMode === 'edit' ? 'Редактирование записи' : 'Новая запись'
    },
    submitLabel() {
      if (this.isSaving) {
        return 'Сохраняем...'
      }

      return this.formMode === 'edit' ? 'Сохранить изменения' : 'Создать запись'
    },
  },
  watch: {
    category: {
      immediate: true,
      handler() {
        this.closeForm()
      },
    },
    openCreateSignal() {
      if (this.canEdit) {
        this.openCreateForm()
      }
    },
    saveVersion() {
      this.closeForm()
    },
  },
  methods: {
    rowKey(item) {
      return JSON.stringify(item)
    },
    formatCell(item, column) {
      const value = item?.[column.key]
      const option = column.options?.find((item) => item.value === value)
      if (option) {
        return option.label
      }

      return value === null || value === undefined || value === '' ? '—' : value
    },
    resetDraft() {
      this.draft = this.activeConfig?.buildDraft() || {}
    },
    openCreateForm() {
      this.formMode = 'create'
      this.editingId = null
      this.resetDraft()
      this.isFormOpen = true
    },
    openEditForm(item) {
      if (!this.canEdit) {
        return
      }

      this.formMode = 'edit'
      this.editingId = item?.id || null
      this.draft = {
        ...(this.activeConfig?.buildDraft() || {}),
        ...JSON.parse(JSON.stringify(item || {})),
      }
      this.isFormOpen = true
    },
    closeForm() {
      this.isFormOpen = false
      this.formMode = 'create'
      this.editingId = null
      this.resetDraft()
    },
    submitForm() {
      if (!this.category || this.isSaving) {
        return
      }

      const eventName = this.formMode === 'edit' ? 'update-entity' : 'create-entity'
      const payload = {
        category: this.category,
        payload: { ...this.draft },
      }

      if (this.formMode === 'edit') {
        payload.id = this.editingId
      }

      this.$emit(eventName, payload)
    },
  },
}
</script>
