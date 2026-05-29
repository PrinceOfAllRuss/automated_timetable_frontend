<template>
  <section class="panel panel--wide">
    <div class="panel__head">
      <div>
        <h2>Табличное расписание</h2>
        <p>{{ headerMonthLabel }} · {{ headerPeriodLabel }}</p>
      </div>
      <div v-if="canEdit" class="panel__controls">
        <button class="primary" :disabled="!canEdit || isCreatingLesson" @click="openModal">
          <span class="material-symbols-rounded">add</span>
          Добавить занятие
        </button>
      </div>
    </div>

    <div class="timetable__toolbar">
      <div class="week-nav">
        <button class="ghost week-nav__btn" @click="navigate(-1)">
          <span class="material-symbols-rounded">chevron_left</span>
        </button>
        <button class="ghost week-nav__btn" @click="navigate(1)">
          <span class="material-symbols-rounded">chevron_right</span>
        </button>
        <DatePicker
          :value="pickerDateValue"
          :display-label="pickerLabel"
          :week-parity-filter="isWeekView ? selectedParity : 'all'"
          @change="handleDatePick"
        />
      </div>
      <label class="view-toggle">
        <input :checked="isWeekView" type="checkbox" @change="handleViewModeChange" />
        <span class="view-toggle__track"></span>
        <span class="view-toggle__label">Неделя</span>
      </label>
    </div>

    <div class="weekday-tabs" :class="{ [`weekday-tabs--${selectedParityForColor}`]: isWeekView }">
      <template v-if="isWeekView">
        <button
          v-for="parity in parityTabs"
          :key="parity.value"
          class="weekday-tab"
          :class="{ active: selectedParity === parity.value }"
          @click="selectParity(parity.value)"
        >
          {{ parity.label }}
        </button>
      </template>
      <template v-else>
        <button
          v-for="day in weekDayTabs"
          :key="day.key"
          class="weekday-tab"
          :class="{ active: selectedDay === day.key }"
          @click="$emit('select-day', day.key)"
        >
          {{ day.label }}
        </button>
      </template>
    </div>

    <DayCommentsPanel
      v-if="!isWeekView"
      :date="selectedDateValue"
      :comments="selectedDayComments"
      :current-user="currentUser"
      :is-saving="isSavingComment"
      @save-comment="$emit('save-comment', $event)"
      @delete-comment="$emit('delete-comment', $event)"
    />

    <div
      class="timetable-scroll-shell"
      :class="{
        'timetable-scroll-shell--left': showScrollLeft,
        'timetable-scroll-shell--right': showScrollRight,
      }"
    >
      <div ref="timetableScroll" class="timetable-scroll" @scroll="updateTimetableScrollHints">
        <div
          class="timetable"
          :class="{
            'timetable--week': isWeekView,
            'timetable--day': !isWeekView,
            [`timetable--${selectedParityForColor}`]: isWeekView,
          }"
        >
          <div class="timetable__head">
            <div class="timetable__cell">Время</div>
          <div v-for="day in displayedDays" :key="day.key" class="timetable__cell timetable__cell--day-head">
            <span class="timetable__day-label">
              <span>{{ day.key }}</span>
              <span v-if="isWeekView">{{ day.dateLabel }}</span>
            </span>
              <DayCommentsPanel
                v-if="isWeekView"
                compact
                :date="day.date"
                :comments="dayCommentsForDate(day.date)"
                :current-user="currentUser"
                :is-saving="isSavingComment"
                @save-comment="$emit('save-comment', $event)"
                @delete-comment="$emit('delete-comment', $event)"
              />
            </div>
          </div>
          <div class="timetable__row" v-for="(slot, slotIndex) in timeSlots" :key="slot">
            <div class="timetable__time">{{ slot }}</div>
            <div v-for="day in displayedDays" :key="day.key" class="timetable__cell">
              <transition-group name="tab-fade" tag="div">
                <div
                  v-for="entry in scheduleForGrid(day.key, slotIndex)"
                  :key="`${day.key}-${slotIndex}-${entry.id}`"
                  class="session"
                  :class="{ 'session--week': isWeekView }"
                  @click="openDetails(entry)"
                >
                  <div class="session__content">
                    <p class="session__title">{{ entry.discipline }}</p>
                    <p class="session__meta">{{ entry.group }} · {{ entry.room }}</p>
                    <p class="session__meta">{{ entry.teacher }}</p>
                  </div>
                  <span
                    class="session__accent"
                    :class="`session__accent--${disciplineColor(entry.discipline)}`"
                  ></span>
                </div>
                <button
                  v-if="canEdit"
                  class="session-add"
                  :key="`add-${day.key}-${slotIndex}`"
                  :disabled="!canEdit || isCreatingLesson"
                  @click="openModal(day.key, slotIndex)"
                >
                  <span class="material-symbols-rounded">add</span>
                </button>
              </transition-group>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="timetable__footer">
      <button class="ghost export-button" @click="$emit('export-schedule')">
        <span class="material-symbols-rounded">download</span>
        Экспорт в Excel
      </button>
    </div>

    <AddSessionModal
      v-if="isModalOpen"
      :form="form"
      :time-slots="timeSlots"
      :groups="groups"
      :disciplines="disciplines"
      :teachers="teachers"
      :rooms="rooms"
      :is-submitting="isCreatingLesson"
      :mode="modalMode"
      @close="closeModal"
      @submit="submitForm"
    />
    <SessionDetailsModal
      v-if="detailsEntry"
      :entry="detailsEntry"
      :time-slots="timeSlots"
      :can-edit="canEdit"
      @close="closeDetails"
      @request-edit="openEditModal(detailsEntry)"
      @request-delete="openConfirm(detailsEntry)"
    />
    <ConfirmActionModal
      v-if="confirmEntry"
      @close="confirmEntry = null"
      @confirm="confirmDelete"
    />
  </section>
</template>

<script>
import AddSessionModal from './AddSessionModal.vue'
import SessionDetailsModal from './SessionDetailsModal.vue'
import ConfirmActionModal from './ConfirmActionModal.vue'
import DatePicker from './DatePicker.vue'
import DayCommentsPanel from './DayCommentsPanel.vue'

function parseLocalDate(dateLike) {
  if (dateLike instanceof Date) {
    return new Date(dateLike.getTime())
  }

  if (typeof dateLike === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateLike)) {
    const [year, month, day] = dateLike.split('-').map(Number)
    return new Date(year, month - 1, day)
  }

  return new Date(dateLike)
}

function formatLocalDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getWeekDayLabel(dateStr) {
  const date = parseLocalDate(dateStr)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'][date.getDay()] || ''
}

function getIsoWeekNumber(dateLike) {
  const date = parseLocalDate(dateLike)
  if (Number.isNaN(date.getTime())) {
    return null
  }

  const normalized = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = normalized.getDay() || 7
  normalized.setDate(normalized.getDate() + 4 - day)
  const yearStart = new Date(normalized.getFullYear(), 0, 1)
  return Math.ceil((((normalized - yearStart) / 86400000) + 1) / 7)
}

function getWeekParity(dateLike) {
  const weekNumber = getIsoWeekNumber(dateLike)
  if (!weekNumber) {
    return ''
  }

  return weekNumber % 2 === 0 ? 'even' : 'odd'
}

function addDays(dateLike, days) {
  const date = parseLocalDate(dateLike)
  date.setDate(date.getDate() + days)
  return formatLocalDate(date)
}

function ruleMatchesDate(ruleType, dateLike) {
  if (ruleType === 'WEEKLY') {
    return true
  }

  const parity = getWeekParity(dateLike)
  return (
    (ruleType === 'BIWEEKLY_EVEN' && parity === 'even') ||
    (ruleType === 'BIWEEKLY_ODD' && parity === 'odd')
  )
}

function lessonOccursOnDate(entry, targetDate) {
  if (!entry || !targetDate || entry.isCancelled) {
    return false
  }

  if (entry.date && targetDate < entry.date) {
    return false
  }

  if (getWeekDayLabel(entry.date) !== getWeekDayLabel(targetDate)) {
    return false
  }

  return ruleMatchesDate(entry.ruleType || 'WEEKLY', targetDate)
}

export default {
  name: 'TimetablePanel',
  components: {
    AddSessionModal,
    SessionDetailsModal,
    ConfirmActionModal,
    DatePicker,
    DayCommentsPanel,
  },
  props: {
    monthYearLabel: {
      type: String,
      required: true,
    },
    currentDate: {
      type: String,
      required: true,
    },
    weekDayTabs: {
      type: Array,
      required: true,
    },
    weekStartDate: {
      type: String,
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
    timeSlots: {
      type: Array,
      required: true,
    },
    schedule: {
      type: Array,
      required: true,
    },
    dayComments: {
      type: Array,
      default: () => [],
    },
    selectedDay: {
      type: String,
      required: true,
    },
    currentUser: {
      type: Object,
      default: null,
    },
    isWeekView: {
      type: Boolean,
      default: false,
    },
    canEdit: {
      type: Boolean,
      default: false,
    },
    isSavingComment: {
      type: Boolean,
      default: false,
    },
    isCreatingLesson: {
      type: Boolean,
      default: false,
    },
  },
  emits: [
    'select-day',
    'add-entry',
    'save-comment',
    'delete-comment',
    'delete-entry',
    'update-entry',
    'navigate-period',
    'pick-period',
    'change-view-mode',
    'export-schedule',
  ],
  data() {
    return {
      isModalOpen: false,
      modalMode: 'create',
      selectedParity: getWeekParity(this.weekStartDate) || 'all',
      detailsEntry: null,
      confirmEntry: null,
      showScrollLeft: false,
      showScrollRight: false,
      form: {
        day: this.selectedDay,
        date: '',
        slot: 0,
        groupId: null,
        disciplineId: null,
        teacherId: null,
        roomId: null,
        ruleType: 'WEEKLY',
      },
    }
  },
  computed: {
    weekDays() {
      return this.weekDayTabs.map((day) => day.key)
    },
    effectiveWeekDayTabs() {
      const monday = parseLocalDate(this.effectiveWeekStartDate)

      return this.weekDays.map((day, index) => {
        const date = parseLocalDate(monday)
        date.setDate(monday.getDate() + index)
        const label = date.toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'short',
        })

        return {
          key: day,
          label: `${day} ${label}`.replace('.', ''),
          dateLabel: label.replace('.', ''),
          date: formatLocalDate(date),
        }
      })
    },
    displayedDays() {
      if (this.isWeekView) {
        return this.effectiveWeekDayTabs
      }
      return this.effectiveWeekDayTabs.filter((day) => day.key === this.selectedDay)
    },
    currentWeekParity() {
      return getWeekParity(this.weekStartDate)
    },
    effectiveWeekStartDate() {
      if (!this.isWeekView || this.selectedParity === 'all' || this.selectedParity === this.currentWeekParity) {
        return this.weekStartDate
      }

      return addDays(this.weekStartDate, 7)
    },
    selectedDateValue() {
      return this.dayToDate(this.selectedDay)
    },
    pickerDateValue() {
      return this.isWeekView ? this.effectiveWeekStartDate : this.selectedDateValue
    },
    pickerLabel() {
      return this.isWeekView ? this.formatWeekRange(this.effectiveWeekStartDate) : this.formatFullDate(this.selectedDateValue)
    },
    headerMonthLabel() {
      const targetDate = parseLocalDate(this.pickerDateValue)
      if (Number.isNaN(targetDate.getTime())) {
        return this.monthYearLabel
      }

      return targetDate.toLocaleDateString('ru-RU', {
        month: 'long',
        year: 'numeric',
      })
    },
    headerPeriodLabel() {
      return this.pickerLabel || this.currentDate
    },
    parityTabs() {
      return [
        { value: 'all', label: 'Все' },
        { value: 'even', label: 'Четная' },
        { value: 'odd', label: 'Нечетная' },
      ]
    },
    selectedParityForColor() {
      return this.selectedParity
    },
    selectedDayComments() {
      return this.dayCommentsForDate(this.selectedDateValue)
    },
  },
  watch: {
    selectedDay(newDay) {
      if (!this.isModalOpen) {
        this.form.day = newDay
        this.form.date = this.dayToDate(newDay)
      }
    },
    weekStartDate() {
      if (!this.isWeekView) {
        this.selectedParity = this.currentWeekParity || 'all'
      }
      this.queueTimetableScrollHintUpdate()
    },
    isWeekView(isWeekMode) {
      this.selectedParity = isWeekMode ? (this.currentWeekParity || 'all') : 'all'
      this.queueTimetableScrollHintUpdate()
    },
    displayedDays() {
      this.queueTimetableScrollHintUpdate()
    },
    schedule: {
      deep: true,
      handler(nextSchedule) {
        this.queueTimetableScrollHintUpdate()

        if (!this.detailsEntry?.id) {
          return
        }

        const updatedEntry = nextSchedule.find((entry) => entry.id === this.detailsEntry.id)
        if (updatedEntry) {
          this.detailsEntry = updatedEntry
        }
      },
    },
  },
  mounted() {
    this.queueTimetableScrollHintUpdate()
    window.addEventListener('resize', this.updateTimetableScrollHints)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.updateTimetableScrollHints)
  },
  methods: {
    queueTimetableScrollHintUpdate() {
      this.$nextTick(this.updateTimetableScrollHints)
    },
    updateTimetableScrollHints() {
      const element = this.$refs.timetableScroll
      if (!element || !this.isWeekView) {
        this.showScrollLeft = false
        this.showScrollRight = false
        return
      }

      const maxScrollLeft = element.scrollWidth - element.clientWidth
      this.showScrollLeft = element.scrollLeft > 2
      this.showScrollRight = maxScrollLeft - element.scrollLeft > 2
    },
    formatFullDate(dateStr) {
      const date = parseLocalDate(dateStr)
      if (Number.isNaN(date.getTime())) {
        return ''
      }

      return date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    },
    formatWeekRange(startDateStr) {
      const startDate = parseLocalDate(startDateStr)
      if (Number.isNaN(startDate.getTime())) {
        return ''
      }

      const endDate = parseLocalDate(addDays(startDateStr, 6))
      const sameMonth = startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear()

      if (sameMonth) {
        const monthLabel = startDate.toLocaleDateString('ru-RU', { month: 'long' })
        return `${startDate.getDate()}-${endDate.getDate()} ${monthLabel} ${endDate.getFullYear()} г.`
      }

      const startLabel = startDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
      const endLabel = endDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
      return `${startLabel} - ${endLabel} г.`
    },
    navigate(direction) {
      if (this.isWeekView) {
        const step = this.selectedParity === 'all' ? 7 : 14
        this.$emit('navigate-period', {
          date: addDays(this.effectiveWeekStartDate, direction * step),
          isWeekView: true,
        })
        return
      }

      this.$emit('navigate-period', {
        date: this.addWorkDays(this.selectedDateValue, direction),
        isWeekView: false,
      })
    },
    addWorkDays(dateStr, direction) {
      let date = parseLocalDate(dateStr)
      if (Number.isNaN(date.getTime())) {
        return dateStr
      }

      do {
        date = parseLocalDate(formatLocalDate(date))
        date.setDate(date.getDate() + direction)
      } while (!this.weekDays.includes(getWeekDayLabel(formatLocalDate(date))))

      return formatLocalDate(date)
    },
    handleDatePick(date) {
      this.$emit('pick-period', {
        date,
        isWeekView: this.isWeekView,
      })
    },
    dayCommentsForDate(date) {
      return this.dayComments.filter((comment) => comment.date === date && !comment.isDeleted)
    },
    selectParity(parity) {
      this.selectedParity = parity

      if (!this.isWeekView) {
        return
      }

      const date = parity === 'all' || parity === this.currentWeekParity ? this.weekStartDate : addDays(this.weekStartDate, 7)
      this.$emit('pick-period', {
        date,
        isWeekView: true,
      })
    },
    handleViewModeChange(event) {
      this.$emit('change-view-mode', event.target.checked)
    },
    scheduleForGrid(day, slot) {
      const targetDate = this.dayToDate(day)

      return this.schedule.filter((entry) => {
        if (entry.day !== day || entry.slot !== slot || !lessonOccursOnDate(entry, targetDate)) {
          return false
        }

        if (!this.isWeekView || this.selectedParity === 'all') {
          return true
        }

        return ruleMatchesDate(entry.ruleType || 'WEEKLY', targetDate)
      })
    },
    openModal(day = this.selectedDay, slot = 0) {
      if (!this.canEdit || this.isCreatingLesson) {
        return
      }

      this.isModalOpen = true
      this.modalMode = 'create'
      this.form = {
        day,
        date: this.dayToDate(day),
        slot,
        groupId: null,
        groupIds: [],
        disciplineId: this.disciplines[0]?.id || null,
        teacherId: this.teachers[0]?.id || null,
        roomId: this.rooms[0]?.id || null,
        roomIds: this.rooms[0]?.id ? [this.rooms[0].id] : [],
        ruleType: 'WEEKLY',
        isOverride: false,
        isCancelled: false,
      }
    },
    openEditModal(entry) {
      if (!this.canEdit || !entry || this.isCreatingLesson) {
        return
      }

      this.detailsEntry = null
      this.isModalOpen = true
      this.modalMode = 'edit'
      this.form = {
        id: entry.id,
        day: entry.day || this.selectedDay,
        date: entry.date || this.dayToDate(entry.day || this.selectedDay),
        slot: Number.isInteger(entry.slot) ? entry.slot : 0,
        groupIds: entry.groupIds || [],
        groupId: entry.groupIds?.[0] || null,
        disciplineId: entry.disciplineId || null,
        teacherId: entry.teacherId || null,
        roomId: entry.roomId || entry.roomIds?.[0] || null,
        roomIds: entry.roomIds || (entry.roomId ? [entry.roomId] : []),
        ruleType: entry.ruleType || 'WEEKLY',
        isOverride: Boolean(entry.isOverride),
        isCancelled: Boolean(entry.isCancelled),
      }
    },
    closeModal() {
      this.isModalOpen = false
      this.modalMode = 'create'
    },
    submitForm(payload) {
      if (this.isCreatingLesson) {
        return
      }

      const dayFromDate = this.dateToDay(payload.date)
      const slot = Number(payload.slot)
      const teacherId = Number(payload.teacherId)
      const roomId = Number(payload.roomId)
      const groupIds = (payload.groupIds || []).map((groupId) => Number(groupId)).filter(Number.isFinite)
      const disciplineId = Number(payload.disciplineId)
      const teacher = this.teachers.find((item) => Number(item.id) === teacherId)
      const room = this.rooms.find((item) => Number(item.id) === roomId)
      const normalized = {
        id: payload.id || null,
        day: dayFromDate || payload.day || this.selectedDay,
        slot: Number.isFinite(slot) ? slot : 0,
        group: groupIds
          .map((groupId) => this.groups.find((group) => group.id === groupId)?.name || `Группа #${groupId}`)
          .join(', '),
        groupIds,
        discipline: this.disciplines.find((discipline) => discipline.id === disciplineId)?.name || '',
        disciplineId: disciplineId || this.disciplines[0]?.id || null,
        teacher: [teacher?.firstName, teacher?.lastName].filter(Boolean).join(' ').trim() || teacher?.email || '',
        teacherId: teacherId || this.teachers[0]?.id || null,
        room: room ? `${room.roomNumber} · ${room.building}` : '',
        roomId: roomId || this.rooms[0]?.id || null,
        roomIds: roomId ? [roomId] : [],
        ruleType: payload.ruleType || 'WEEKLY',
        isOverride: Boolean(payload.isOverride),
        isCancelled: Boolean(payload.isCancelled),
        date: payload.date || '',
      }
      this.$emit(this.modalMode === 'edit' ? 'update-entry' : 'add-entry', normalized)
      this.closeModal()
    },
    dayToDate(day) {
      const index = this.weekDayTabs.findIndex((item) => item.key === day)
      if (index < 0) return this.effectiveWeekStartDate
      const monday = parseLocalDate(this.effectiveWeekStartDate)
      monday.setDate(monday.getDate() + index)
      return formatLocalDate(monday)
    },
    dateToDay(dateStr) {
      if (!dateStr) return ''
      const day = getWeekDayLabel(dateStr)
      return this.weekDays.includes(day) ? day : ''
    },
    disciplineColor(title) {
      const palette = ['blue', 'amber', 'green', 'teal', 'rose', 'indigo']
      const index = this.disciplines.findIndex((item) => item.name === title)
      return palette[index >= 0 ? index % palette.length : 0]
    },
    openDetails(entry) {
      this.detailsEntry = entry
    },
    closeDetails() {
      this.detailsEntry = null
    },
    openConfirm(entry) {
      this.confirmEntry = entry
    },
    confirmDelete() {
      if (this.confirmEntry) {
        this.$emit('delete-entry', this.confirmEntry.id)
      }
      this.confirmEntry = null
      this.detailsEntry = null
    },
  },
}
</script>

