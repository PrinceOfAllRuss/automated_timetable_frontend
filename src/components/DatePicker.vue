<template>
  <div class="date-picker" @click.stop="toggle">
    <span class="material-symbols-rounded">calendar_month</span>
    <span class="date-picker__label">{{ label }}</span>
    <span class="material-symbols-rounded date-picker__chevron">expand_more</span>

    <div v-if="isOpen" class="date-picker__popup" @click.stop>
      <div class="date-picker__header">
        <button type="button" class="ghost date-picker__nav" @click="shiftMonth(-1)">
          <span class="material-symbols-rounded">chevron_left</span>
        </button>
        <div class="date-picker__month">
          {{ monthLabel }}
        </div>
        <button type="button" class="ghost date-picker__nav" @click="shiftMonth(1)">
          <span class="material-symbols-rounded">chevron_right</span>
        </button>
      </div>

      <div class="date-picker__weekdays">
        <span v-for="day in weekDays" :key="day">{{ day }}</span>
      </div>

      <div class="date-picker__grid">
        <span
          v-for="blank in leadingBlankDays"
          :key="`blank-${blank}`"
          class="date-picker__cell date-picker__cell--blank"
        ></span>
        <button
          v-for="date in daysInMonth"
          :key="date.key"
          type="button"
          class="date-picker__cell"
          :class="{
            'date-picker__cell--selected': date.iso === value,
            'date-picker__cell--today': date.iso === todayIso,
            'date-picker__cell--muted-week': isDateMutedByParity(date.iso),
            [`date-picker__cell--${date.parity}`]: date.parity,
          }"
          :disabled="isDateMutedByParity(date.iso)"
          @click="selectDate(date.iso)"
        >
          {{ date.day }}
        </button>
      </div>

      <div class="date-picker__actions">
        <button type="button" class="ghost" @click="clear">Очистить</button>
        <span v-if="parityHint" class="date-picker__hint">{{ parityHint }}</span>
        <button type="button" class="ghost" @click="selectDate(todayIso)">Сегодня</button>
      </div>
    </div>
  </div>
</template>

<script>
const monthNames = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
]

function formatLocalDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default {
  name: 'DatePicker',
  props: {
    value: {
      type: String,
      required: true,
    },
    displayLabel: {
      type: String,
      default: '',
    },
    weekParityFilter: {
      type: String,
      default: 'all',
      validator: (value) => ['all', 'even', 'odd'].includes(value),
    },
  },
  data() {
    const initial = this.parseDate(this.value) || new Date()
    const startMonth = new Date(initial.getFullYear(), initial.getMonth(), 1)

    return {
      isOpen: false,
      viewMonth: startMonth,
    }
  },
  computed: {
    label() {
      if (this.displayLabel) {
        return this.displayLabel
      }

      if (!this.value) return 'Выбрать дату'
      const date = this.parseDate(this.value)
      if (!date) return 'Выбрать дату'
      return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
    },
    monthLabel() {
      return `${monthNames[this.viewMonth.getMonth()]} ${this.viewMonth.getFullYear()}`
    },
    weekDays() {
      return ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
    },
    leadingBlankDays() {
      const dayIndex = (this.viewMonth.getDay() + 6) % 7
      return Array.from({ length: dayIndex }, (_, index) => index)
    },
    daysInMonth() {
      const total = new Date(this.viewMonth.getFullYear(), this.viewMonth.getMonth() + 1, 0).getDate()
      return Array.from({ length: total }, (_, index) => {
        const date = new Date(this.viewMonth.getFullYear(), this.viewMonth.getMonth(), index + 1)
        const iso = formatLocalDate(date)
        return {
          key: iso,
          day: index + 1,
          iso,
          parity: this.getWeekParity(iso),
        }
      })
    },
    todayIso() {
      return formatLocalDate(new Date())
    },
    parityHint() {
      if (this.weekParityFilter === 'even') {
        return 'Выберите четную неделю'
      }

      if (this.weekParityFilter === 'odd') {
        return 'Выберите нечетную неделю'
      }

      return ''
    },
  },
  watch: {
    value(newValue) {
      const date = this.parseDate(newValue)
      if (date) {
        this.viewMonth = new Date(date.getFullYear(), date.getMonth(), 1)
      }
    },
  },
  mounted() {
    document.addEventListener('click', this.handleOutsideClick)
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleOutsideClick)
  },
  methods: {
    toggle() {
      this.isOpen = !this.isOpen
    },
    handleOutsideClick() {
      this.isOpen = false
    },
    parseDate(value) {
      if (!value) return null
      const parsed =
        /^\d{4}-\d{2}-\d{2}$/.test(value)
          ? new Date(...value.split('-').map((part, index) => (index === 1 ? Number(part) - 1 : Number(part))))
          : new Date(value)
      return Number.isNaN(parsed.getTime()) ? null : parsed
    },
    shiftMonth(delta) {
      this.viewMonth = new Date(this.viewMonth.getFullYear(), this.viewMonth.getMonth() + delta, 1)
    },
    getIsoWeekNumber(value) {
      const date = this.parseDate(value)
      if (!date) {
        return null
      }

      const normalized = new Date(date.getFullYear(), date.getMonth(), date.getDate())
      const day = normalized.getDay() || 7
      normalized.setDate(normalized.getDate() + 4 - day)
      const yearStart = new Date(normalized.getFullYear(), 0, 1)
      return Math.ceil((((normalized - yearStart) / 86400000) + 1) / 7)
    },
    getWeekParity(value) {
      const weekNumber = this.getIsoWeekNumber(value)
      if (!weekNumber) {
        return ''
      }

      return weekNumber % 2 === 0 ? 'even' : 'odd'
    },
    isDateMutedByParity(value) {
      return this.weekParityFilter !== 'all' && this.getWeekParity(value) !== this.weekParityFilter
    },
    selectDate(value) {
      if (this.isDateMutedByParity(value)) {
        return
      }

      this.$emit('change', value)
      this.isOpen = false
    },
    clear() {
      this.$emit('change', '')
      this.isOpen = false
    },
  },
}
</script>
