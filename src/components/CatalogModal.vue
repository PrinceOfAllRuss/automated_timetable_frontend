<template>
  <div class="modal">
    <div class="modal__backdrop" @click="$emit('close')"></div>
    <div class="modal__content catalog-modal">
      <div class="modal__head">
        <h3>Редактирование каталога данных</h3>
        <button class="ghost modal__close" @click="$emit('close')">
          <span class="material-symbols-rounded">close</span>
        </button>
      </div>

      <div class="catalog-modal__section">
        <div class="catalog-modal__title">Группы</div>
        <div class="catalog-modal__grid">
          <div v-for="(group, index) in localGroups" :key="`g-${group.id || index}`" class="catalog-modal__row">
            <input v-model="group.name" placeholder="Название группы" />
            <input v-model.number="group.courseYear" type="number" min="1" placeholder="Курс" />
            <input v-model.number="group.studentCount" type="number" min="1" placeholder="Студентов" />
            <button type="button" class="ghost" @click="removeGroup(index)">
              <span class="material-symbols-rounded">delete</span>
            </button>
          </div>
        </div>
        <button type="button" class="ghost" @click="addGroup">
          <span class="material-symbols-rounded">add</span>
          Добавить группу
        </button>
      </div>

      <div class="catalog-modal__section">
        <div class="catalog-modal__title">Преподаватели</div>
        <div class="catalog-modal__grid">
          <div
            v-for="(teacher, index) in localTeachers"
            :key="`t-${teacher.id || index}`"
            class="catalog-modal__row catalog-modal__row--teacher"
          >
            <input v-model="teacher.firstName" placeholder="Имя" />
            <input v-model="teacher.lastName" placeholder="Фамилия" />
            <input v-model="teacher.email" type="email" placeholder="Email" />
            <input v-model="teacher.phone" placeholder="Телефон" />
            <input v-model="teacher.password" type="text" placeholder="Пароль" />
            <button type="button" class="ghost" @click="removeTeacher(index)">
              <span class="material-symbols-rounded">delete</span>
            </button>
          </div>
        </div>
        <button type="button" class="ghost" @click="addTeacher">
          <span class="material-symbols-rounded">add</span>
          Добавить преподавателя
        </button>
      </div>

      <div class="catalog-modal__section">
        <div class="catalog-modal__title">Аудитории</div>
        <div class="catalog-modal__grid">
          <div v-for="(room, index) in localRooms" :key="`r-${room.id || index}`" class="catalog-modal__row">
            <input v-model="room.roomNumber" placeholder="Аудитория" />
            <input v-model="room.building" placeholder="Корпус" />
            <input v-model.number="room.capacity" type="number" min="1" placeholder="Вместимость" />
            <button type="button" class="ghost" @click="removeRoom(index)">
              <span class="material-symbols-rounded">delete</span>
            </button>
          </div>
        </div>
        <button type="button" class="ghost" @click="addRoom">
          <span class="material-symbols-rounded">add</span>
          Добавить аудиторию
        </button>
      </div>

      <div class="catalog-modal__section">
        <div class="catalog-modal__title">Дисциплины</div>
        <div class="catalog-modal__grid">
          <div
            v-for="(discipline, index) in localDisciplines"
            :key="`d-${discipline.id || index}`"
            class="catalog-modal__row catalog-modal__row--discipline"
          >
            <input v-model="discipline.name" placeholder="Название" />
            <input v-model="discipline.code" placeholder="Код" />
            <input v-model="discipline.faculty" placeholder="Факультет" />
            <input v-model="discipline.description" placeholder="Описание" />
            <button type="button" class="ghost" @click="removeDiscipline(index)">
              <span class="material-symbols-rounded">delete</span>
            </button>
          </div>
        </div>
        <button type="button" class="ghost" @click="addDiscipline">
          <span class="material-symbols-rounded">add</span>
          Добавить дисциплину
        </button>
      </div>

      <div class="modal__actions">
        <button type="button" class="ghost" @click="$emit('close')">Отмена</button>
        <button type="button" class="primary" @click="save">Сохранить</button>
      </div>
    </div>
    <ConfirmActionModal
      v-if="pendingRemoval"
      :title="`Вы точно хотите удалить ${pendingRemoval.entityName}?`"
      text="Это действие нельзя отменить. Запись будет удалена из списка."
      @close="pendingRemoval = null"
      @confirm="confirmRemoval"
    />
  </div>
</template>

<script>
import ConfirmActionModal from './ConfirmActionModal.vue'

export default {
  name: 'CatalogModal',
  components: {
    ConfirmActionModal,
  },
  props: {
    groups: {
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
    disciplines: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      localGroups: this.clone(this.groups),
      localTeachers: this.clone(this.teachers),
      localRooms: this.clone(this.rooms),
      localDisciplines: this.clone(this.disciplines),
      pendingRemoval: null,
    }
  },
  watch: {
    groups: {
      deep: true,
      handler(newVal) {
        this.localGroups = this.clone(newVal)
      },
    },
    teachers: {
      deep: true,
      handler(newVal) {
        this.localTeachers = this.clone(newVal)
      },
    },
    rooms: {
      deep: true,
      handler(newVal) {
        this.localRooms = this.clone(newVal)
      },
    },
    disciplines: {
      deep: true,
      handler(newVal) {
        this.localDisciplines = this.clone(newVal)
      },
    },
  },
  methods: {
    clone(value) {
      return JSON.parse(JSON.stringify(value))
    },
    addGroup() {
      this.localGroups.push({ name: '', courseYear: '', studentCount: '' })
    },
    removeGroup(index) {
      this.openRemovalConfirm('groups', index, 'группу')
    },
    addTeacher() {
      this.localTeachers.push({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        role: '',
      })
    },
    removeTeacher(index) {
      this.openRemovalConfirm('teachers', index, 'преподавателя')
    },
    addRoom() {
      this.localRooms.push({ roomNumber: '', building: '', capacity: '' })
    },
    removeRoom(index) {
      this.openRemovalConfirm('rooms', index, 'аудиторию')
    },
    addDiscipline() {
      this.localDisciplines.push({ name: '', code: '', faculty: '', description: '' })
    },
    removeDiscipline(index) {
      this.openRemovalConfirm('disciplines', index, 'дисциплину')
    },
    openRemovalConfirm(type, index, entityName) {
      this.pendingRemoval = { type, index, entityName }
    },
    confirmRemoval() {
      if (!this.pendingRemoval) {
        return
      }

      const { type, index } = this.pendingRemoval
      const listByType = {
        groups: this.localGroups,
        teachers: this.localTeachers,
        rooms: this.localRooms,
        disciplines: this.localDisciplines,
      }
      listByType[type]?.splice(index, 1)
      this.pendingRemoval = null
    },
    save() {
      const clean = (list, requiredKey, defaults = {}) =>
        list
          .map((item) => ({ ...defaults, ...item }))
          .filter((item) => String(item[requiredKey] || '').trim().length)

      this.$emit('save', {
        groups: clean(this.localGroups, 'name', { courseYear: 1, studentCount: 1 }),
        teachers: clean(this.localTeachers, 'email', { role: 'TEACHER', password: '1234', phone: '' }),
        rooms: clean(this.localRooms, 'roomNumber', { capacity: 1, building: '' }),
        disciplines: clean(this.localDisciplines, 'name', { code: '', faculty: '', description: '' }),
      })
    },
  },
}
</script>

