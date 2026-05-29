<template>
  <div class="modal">
    <div class="modal__backdrop" @click="$emit('close')"></div>
    <div class="modal__content">
      <div class="modal__head">
        <h3>{{ title }}</h3>
        <button class="ghost modal__close" @click="$emit('close')">
          <span class="material-symbols-rounded">close</span>
        </button>
      </div>
      <form
        class="modal__form modal__form--fade-scrollbar"
        :class="{ 'modal__form--scrolling': isFormScrolling }"
        @scroll="handleFormScroll"
        @submit.prevent="submitForm"
      >
        <label>
          <span class="modal__label-text">Дата занятия</span>
          <DatePicker :value="localForm.date" @change="localForm.date = $event" />
        </label>
        <label>
          <span class="modal__label-text">Временной слот</span>
          <CustomSelect
            v-model="localForm.slot"
            :options="slotOptions"
            icon="schedule"
            placeholder="Выберите слот"
          />
          <span class="modal__field-hint">Выберите пару в сетке текущего дня</span>
        </label>
        <label>
          <span class="modal__label-text">Группа</span>
          <CustomSelect
            v-model="localForm.groupIds"
            :options="groupOptions"
            icon="groups"
            placeholder="Выберите группы"
            empty-text="Нет доступных групп"
            multiple
            :disabled="!groupOptions.length"
          />
          <span class="modal__field-hint">Можно выбрать одну или несколько групп</span>
        </label>
        <label>
          <span class="modal__label-text">Дисциплина</span>
          <CustomSelect
            v-model="localForm.disciplineId"
            :options="disciplineOptions"
            icon="menu_book"
            placeholder="Выберите дисциплину"
            empty-text="Нет доступных дисциплин"
            :disabled="!disciplineOptions.length"
          />
          <span class="modal__field-hint">Предмет и его код из каталога</span>
        </label>
        <label>
          <span class="modal__label-text">Преподаватель</span>
          <CustomSelect
            v-model="localForm.teacherId"
            :options="teacherOptions"
            icon="person"
            placeholder="Выберите преподавателя"
            empty-text="Нет доступных преподавателей"
            :disabled="!teacherOptions.length"
          />
          <span class="modal__field-hint">Только пользователи с ролью TEACHER</span>
        </label>
        <label>
          <span class="modal__label-text">Аудитория</span>
          <CustomSelect
            v-model="localForm.roomId"
            :options="roomOptions"
            icon="meeting_room"
            placeholder="Выберите аудиторию"
            empty-text="Нет доступных аудиторий"
            :disabled="!roomOptions.length"
          />
          <span class="modal__field-hint">Проверьте корпус и вместимость аудитории</span>
        </label>
        <label>
          <span class="modal__label-text">Повторение</span>
          <CustomSelect
            v-model="localForm.ruleType"
            :options="ruleOptions"
            icon="repeat"
            placeholder="Выберите правило"
          />
          <span class="modal__field-hint">Правило повторения для расписания</span>
        </label>
        <p v-if="!canSubmit" class="modal__hint">
          Чтобы добавить занятие, сначала заполните группы, дисциплины, преподавателей и аудитории.
        </p>
        <div class="modal__actions">
          <button type="button" class="ghost" :disabled="isSubmitting" @click="$emit('close')">Отмена</button>
          <button type="submit" class="primary" :disabled="!canSubmit || isSubmitting">
            {{ isSubmitting ? 'Сохраняем...' : submitLabel }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import DatePicker from './DatePicker.vue'
import CustomSelect from './CustomSelect.vue'

export default {
  name: 'AddSessionModal',
  components: {
    DatePicker,
    CustomSelect,
  },
  props: {
    form: {
      type: Object,
      required: true,
    },
    timeSlots: {
      type: Array,
      required: true,
    },
    groups: {
      type: Array,
      required: true,
    },
    disciplines: {
      type: Array,
      required: true,
    },
    teachers: {
      type: Array,
      required: true,
    },
    rooms: {
      type: Array,
      required: true,
    },
    isSubmitting: {
      type: Boolean,
      default: false,
    },
    mode: {
      type: String,
      default: 'create',
      validator: (value) => ['create', 'edit'].includes(value),
    },
  },
  data() {
    return {
      localForm: { ...this.form },
      isFormScrolling: false,
      formScrollTimer: null,
    }
  },
  computed: {
    slotOptions() {
      return this.timeSlots.map((slot, index) => ({
        value: index,
        label: slot,
      }))
    },
    groupOptions() {
      return this.groups.map((group) => ({
        value: group.id,
        label: `${group.name} · ${group.studentCount} студ.`,
      }))
    },
    disciplineOptions() {
      return this.disciplines.map((discipline) => ({
        value: discipline.id,
        label: [discipline.name, discipline.code].filter(Boolean).join(' · '),
      }))
    },
    teacherOptions() {
      return this.teachers.map((teacher) => ({
        value: teacher.id,
        label: [this.fullTeacherName(teacher), teacher.email].filter(Boolean).join(' · '),
      }))
    },
    roomOptions() {
      return this.rooms.map((room) => ({
        value: room.id,
        label: [room.roomNumber, room.building, `${room.capacity} мест`].filter(Boolean).join(' · '),
      }))
    },
    ruleOptions() {
      return [
        { value: 'WEEKLY', label: 'Каждую неделю' },
        { value: 'BIWEEKLY_EVEN', label: 'Четная неделя' },
        { value: 'BIWEEKLY_ODD', label: 'Нечетная неделя' },
      ]
    },
    canSubmit() {
      return Boolean(
        this.groupOptions.length &&
          this.disciplineOptions.length &&
          this.teacherOptions.length &&
          this.roomOptions.length
      )
    },
    title() {
      return this.mode === 'edit' ? 'Изменить занятие' : 'Добавить занятие'
    },
    submitLabel() {
      return this.mode === 'edit' ? 'Сохранить изменения' : 'Добавить'
    },
  },
  watch: {
    form: {
      deep: true,
      handler(newForm) {
        this.localForm = { ...newForm }
      },
    },
    groups: {
      deep: true,
      handler() {
        const selectedGroupIds = Array.isArray(this.localForm.groupIds) ? this.localForm.groupIds : []
        const availableIds = new Set(this.groupOptions.map((item) => item.value))
        const nextGroupIds = selectedGroupIds.filter((id) => availableIds.has(id))

        if (nextGroupIds.length !== selectedGroupIds.length) {
          this.localForm.groupIds = nextGroupIds
        }
      },
    },
    disciplines: {
      deep: true,
      handler() {
        if (!this.disciplineOptions.find((item) => item.value === this.localForm.disciplineId)) {
          this.localForm.disciplineId = this.disciplineOptions[0]?.value ?? null
        }
      },
    },
    teachers: {
      deep: true,
      handler() {
        if (!this.teacherOptions.find((item) => item.value === this.localForm.teacherId)) {
          this.localForm.teacherId = this.teacherOptions[0]?.value ?? null
        }
      },
    },
    rooms: {
      deep: true,
      handler() {
        if (!this.roomOptions.find((item) => item.value === this.localForm.roomId)) {
          this.localForm.roomId = this.roomOptions[0]?.value ?? null
        }
      },
    },
  },
  beforeUnmount() {
    if (this.formScrollTimer) {
      window.clearTimeout(this.formScrollTimer)
    }
  },
  methods: {
    handleFormScroll() {
      this.isFormScrolling = true

      if (this.formScrollTimer) {
        window.clearTimeout(this.formScrollTimer)
      }

      this.formScrollTimer = window.setTimeout(() => {
        this.isFormScrolling = false
      }, 700)
    },
    fullTeacherName(teacher) {
      return [teacher.firstName, teacher.lastName].filter(Boolean).join(' ').trim() || teacher.email
    },
    submitForm() {
      if (!this.canSubmit || this.isSubmitting) {
        return
      }

      this.$emit('submit', {
        ...this.localForm,
        groupId: this.localForm.groupIds?.[0] || null,
        groupIds: Array.isArray(this.localForm.groupIds) ? this.localForm.groupIds : [],
        roomIds: this.localForm.roomId ? [this.localForm.roomId] : [],
      })
    },
  },
}
</script>
