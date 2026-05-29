export const WEEK_DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
export const CALENDAR_DAYS = WEEK_DAYS

export const DAY_INDEX_TO_LABEL = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']

export const SLOT_DEFINITIONS = [
  { start: '08:05', end: '09:40', label: '08:05–09:40' },
  { start: '10:00', end: '12:25', label: '10:00–12:25' },
  { start: '13:30', end: '15:05', label: '13:30–15:05' },
  { start: '15:15', end: '16:50', label: '15:15–16:50' },
  { start: '18:30', end: '20:55', label: '18:30–20:55' },
]

export const MONTH_NAMES = [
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

export function parseLocalDate(dateLike) {
  if (dateLike instanceof Date) {
    return new Date(dateLike.getTime())
  }

  if (typeof dateLike === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateLike)) {
    const [year, month, day] = dateLike.split('-').map(Number)
    return new Date(year, month - 1, day)
  }

  return new Date(dateLike)
}

export function formatLocalDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getWeekMonday(dateLike) {
  const date = parseLocalDate(dateLike)
  const mondayOffset = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - mondayOffset)
  return date
}

export function toIsoDate(dateLike) {
  const date = parseLocalDate(dateLike)
  return Number.isNaN(date.getTime()) ? '' : formatLocalDate(date)
}

export function toInputDateTime(dateValue) {
  if (!dateValue) {
    return ''
  }

  const normalized = dateValue.includes('T') ? dateValue : `${dateValue}T00:00:00`
  return normalized.slice(0, 16)
}

export function getDatePart(dateValue) {
  return String(dateValue || '').split('T')[0] || ''
}

export function getTimePart(dateValue) {
  const [, time = ''] = String(dateValue || '').split('T')
  return time.slice(0, 5)
}

export function extractTime(dateValue) {
  if (!dateValue) {
    return ''
  }

  const direct = getTimePart(dateValue)
  if (direct) {
    return direct
  }

  const date = new Date(dateValue)
  return Number.isNaN(date.getTime()) ? '' : date.toTimeString().slice(0, 5)
}

export function dayLabelFromDate(dateValue) {
  const date = parseLocalDate(getDatePart(dateValue) || dateValue)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return DAY_INDEX_TO_LABEL[date.getDay()] || ''
}

export function buildLessonDateTime(date, time) {
  return `${date}T${time}:00`
}

export function addDays(dateValue, days) {
  const date = parseLocalDate(dateValue)
  date.setDate(date.getDate() + days)
  return toIsoDate(date)
}

export function hasTimeOverlap(startA, endA, startB, endB) {
  return startA < endB && endA > startB
}

export function formatSlotLabelByIndex(slotIndex) {
  return SLOT_DEFINITIONS[slotIndex]?.label || 'выбранное время'
}

export function isDateWithinRange(dateValue, startDate, endDate) {
  return dateValue >= startDate && dateValue <= endDate
}

export function getIsoWeekNumber(dateLike) {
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

export function getWeekParity(dateLike) {
  const weekNumber = getIsoWeekNumber(dateLike)
  if (!weekNumber) {
    return ''
  }

  return weekNumber % 2 === 0 ? 'even' : 'odd'
}

export function ruleMatchesDate(ruleType, dateLike) {
  if (ruleType === 'WEEKLY') {
    return true
  }

  const parity = getWeekParity(dateLike)
  return (
    (ruleType === 'BIWEEKLY_EVEN' && parity === 'even') ||
    (ruleType === 'BIWEEKLY_ODD' && parity === 'odd')
  )
}

export function getDayOffset(dayLabel) {
  return CALENDAR_DAYS.indexOf(dayLabel)
}

export function buildTargetDateFromWeek(dayLabel, weekStartDate) {
  const dayOffset = getDayOffset(dayLabel)
  if (dayOffset < 0) {
    return ''
  }

  return addDays(weekStartDate, dayOffset)
}

export function lessonOccursOnDate(lesson, targetDate) {
  if (!lesson || !targetDate || lesson.isCancelled) {
    return false
  }

  const lessonDate = lesson.date || getDatePart(lesson.startAt)
  if (!lessonDate || targetDate < lessonDate) {
    return false
  }

  if (dayLabelFromDate(lessonDate) !== dayLabelFromDate(targetDate)) {
    return false
  }

  return ruleMatchesDate(lesson.ruleType || 'WEEKLY', targetDate)
}

export function rulesCanOverlapOnDate(ruleA, ruleB, targetDate) {
  return ruleMatchesDate(ruleA || 'WEEKLY', targetDate) && ruleMatchesDate(ruleB || 'WEEKLY', targetDate)
}

export function createCalendarState(today = new Date()) {
  const monday = getWeekMonday(today)

  return {
    today,
    currentYear: today.getFullYear(),
    monthNames: MONTH_NAMES,
    weekDays: WEEK_DAYS,
    calendarDays: CALENDAR_DAYS,
    selectedDay: WEEK_DAYS[(today.getDay() + 6) % 7] || WEEK_DAYS[0],
    weekStartDate: toIsoDate(monday),
    isWeekView: false,
    timeSlots: SLOT_DEFINITIONS.map((slot) => slot.label),
  }
}
