<template>
  <div class="app">
    <LoginPage v-if="isLoginRoute" :is-submitting="isAuthenticating" :error="authError" @login="handleLogin" />
    <template v-else>
      <TopBar
        :is-dark="isDarkTheme"
        :user="currentUser"
        @toggle-theme="toggleTheme"
        @logout="handleLogout"
      />
      <AppBreadcrumbs v-if="breadcrumbs.length > 1" :items="breadcrumbs" />
      <RouterView v-slot="{ Component, route }">
        <transition name="route-fade" mode="out-in">
          <component
            :is="Component"
            :key="route.fullPath"
            :month-year-label="monthYearLabel"
            :current-date="currentDate"
            :week-day-tabs="weekDayTabs"
            :week-start-date="weekStartDate"
            :time-slots="timeSlots"
            :schedule="schedule"
            :day-comments="dayComments"
            :users="users"
            :groups="groups"
            :disciplines="disciplines"
            :teachers="teachers"
            :rooms="rooms"
            :selected-day="selectedDay"
            :current-user="currentUser"
            :can-edit="canEdit"
            :is-week-view="isWeekView"
            :is-saving-comment="isSavingComment"
            :is-creating-lesson="isCreatingLesson"
            :is-saving="isCatalogSaving"
            :deleting-id="deletingCatalogEntityId"
            :save-version="catalogSaveVersion"
            @select-day="selectedDay = $event"
            @navigate-period="handleNavigatePeriod"
            @pick-period="handlePickPeriod"
            @change-view-mode="handleChangeViewMode"
            @add-entry="addScheduleEntry"
            @update-entry="updateScheduleEntry"
            @save-comment="saveDayComment"
            @delete-comment="deleteDayComment"
            @delete-entry="deleteScheduleEntry"
            @export-schedule="exportSchedule"
            @edit-catalog="openCatalogRoute()"
            @create-entity="createCatalogEntity"
            @update-entity="updateCatalogEntity"
            @delete-entity="deleteCatalogEntity"
          />
        </transition>
      </RouterView>

      <footer class="footer">
        <span>© {{ currentYear }} Расписание занятий</span>
      </footer>
      <ToastProvider />
      <ConfirmActionModal
        v-if="confirmDialog"
        :title="confirmDialog.title"
        :text="confirmDialog.text"
        :confirm-label="confirmDialog.confirmLabel"
        :busy-label="confirmDialog.busyLabel"
        :is-busy="confirmDialog.isBusy"
        @close="resolveConfirmDialog(false)"
        @confirm="resolveConfirmDialog(true)"
      />
    </template>
  </div>
</template>

<script>
import { RouterView } from 'vue-router'
import TopBar from './components/TopBar.vue'
import AppBreadcrumbs from './components/AppBreadcrumbs.vue'
import ToastProvider from './components/ToastProvider.vue'
import LoginPage from './components/LoginPage.vue'
import ConfirmActionModal from './components/ConfirmActionModal.vue'
import { authApi, adminApi, exportApi, scheduleApi } from './api'
import { ApiError, clearStoredAuth, getStoredAuth, setStoredAuth } from './api/client'
import { DEFAULT_TEACHER_ROLE, DEFAULT_USER_PASSWORD, USER_ROLES } from './api/dto'
import { toastService } from './services/toast'
import { getCategoryConfig } from './catalog/config'
import { appStore, resetSessionState } from './stores/appStore'
import {
  addDays,
  CALENDAR_DAYS,
  buildLessonDateTime,
  buildTargetDateFromWeek,
  dayLabelFromDate,
  extractTime,
  formatSlotLabelByIndex,
  getDatePart,
  getWeekMonday,
  hasTimeOverlap,
  isDateWithinRange,
  lessonOccursOnDate,
  parseLocalDate,
  rulesCanOverlapOnDate,
  SLOT_DEFINITIONS,
  toInputDateTime,
  toIsoDate,
  WEEK_DAYS,
} from './stores/calendarStore'

function buildDisplayTeacher(user) {
  return [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim() || user?.email || ''
}

function buildDisplayRoom(room) {
  return [room?.roomNumber, room?.building].filter(Boolean).join(' · ')
}

function normalizeComparableText(value) {
  return String(value || '').trim().toLowerCase()
}

function buildRoomCompareKeys(roomLike) {
  if (!roomLike) {
    return []
  }

  if (typeof roomLike === 'string') {
    return roomLike
      .split(',')
      .map(normalizeComparableText)
      .filter(Boolean)
  }

  return [
    buildDisplayRoom(roomLike),
    roomLike.roomNumber,
  ]
    .map(normalizeComparableText)
    .filter(Boolean)
}

function safeNumber(value, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function isTeacherSession(auth, user) {
  return (auth?.role || user?.role) === 'TEACHER'
}

export default {
  name: 'App',
  components: {
    RouterView,
    TopBar,
    AppBreadcrumbs,
    ToastProvider,
    LoginPage,
    ConfirmActionModal,
  },
  data() {
    return appStore
  },
  computed: {
    isLoginRoute() {
      return this.$route.name === 'login'
    },
    breadcrumbs() {
      const items = [{ label: 'Расписание', to: '/' }]

      if (String(this.$route.path || '').startsWith('/catalog')) {
        items.push({ label: 'Каталоги', to: '/catalog' })

        const category = String(this.$route.params.entity || '')
        const config = getCategoryConfig(category)
        if (config) {
          items.push({
            label: config.title,
            to: `/catalog/${category}`,
          })
        }
      }

      if (this.isLoginRoute) {
        return [{ label: 'Вход', to: '/login' }]
      }

      return items
    },
    currentDate() {
      return new Date().toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    },
    canEdit() {
      return this.currentUser?.role === 'ADMIN'
    },
    monthYearLabel() {
      const date = parseLocalDate(this.weekStartDate)
      return `${this.monthNames[date.getMonth()]} ${date.getFullYear()}`
    },
    weekDayTabs() {
      const monday = parseLocalDate(this.weekStartDate)

      return this.calendarDays.map((day, index) => {
        const date = parseLocalDate(monday)
        date.setDate(monday.getDate() + index)
        const label = date.toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'short',
        })

        return {
          key: day,
          label: `${day} ${label}`.replace('.', ''),
        }
      })
    },
  },
  mounted() {
    document.body.classList.toggle('theme-dark', this.isDarkTheme)

    if (this.themeMedia && !localStorage.getItem('theme')) {
      this.themeMedia.addEventListener('change', this.handleThemeChange)
    }

    if (!getStoredAuth()?.accessToken) {
      if (!this.isLoginRoute) {
        this.$router.replace('/login')
      }
      return
    }

    if (this.isLoginRoute) {
      this.$router.replace('/')
    }

    if (!this.isLoginRoute) {
      this.bootstrapSession()
    }
  },
  beforeUnmount() {
    if (this.themeMedia) {
      this.themeMedia.removeEventListener('change', this.handleThemeChange)
    }
  },
  methods: {
    requestConfirmDialog(options) {
      return new Promise((resolve) => {
        this.confirmDialog = {
          title: options.title || 'Вы точно хотите удалить?',
          text: options.text || 'Это действие нельзя отменить.',
          confirmLabel: options.confirmLabel || 'Удалить',
          busyLabel: options.busyLabel || 'Удаляем...',
          isBusy: false,
          resolve,
        }
      })
    },
    resolveConfirmDialog(result) {
      if (!this.confirmDialog) {
        return
      }

      const resolve = this.confirmDialog.resolve
      this.confirmDialog = null
      resolve(Boolean(result))
    },
    openCatalogRoute(category = '') {
      const target = category ? `/catalog/${category}` : '/catalog'
      this.$router.push(target)
    },
    async bootstrapSession() {
      try {
        const auth = getStoredAuth()
        await this.loadDashboard()
      } catch (error) {
        this.handleApiError(error)
      }
    },
    async handleLogin(credentials) {
      this.authError = ''
      this.isAuthenticating = true

      try {
        const auth = await authApi.login(credentials)
        this.currentUser = {
          id: auth.id || auth.userId || auth.user?.id || null,
          email: credentials.email,
          role: auth.role || 'TEACHER',
        }
        setStoredAuth({
          ...auth,
          email: credentials.email,
          user: this.currentUser,
        })
        await this.$router.replace('/')

        await this.loadDashboard(credentials.email)

        toastService.show({
          type: 'success',
          title: 'Вход выполнен',
          message: credentials.email,
        })
      } catch (error) {
        this.authError = error.message || 'Не удалось войти.'
      } finally {
        this.isAuthenticating = false
      }
    },
    async handleLogout() {
      try {
        await authApi.logout()
      } catch {
        // Выход должен завершиться локально даже при сетевой ошибке.
      }

      clearStoredAuth()
      resetSessionState()
      await this.$router.replace('/login')
    },
    toggleTheme() {
      this.isDarkTheme = !this.isDarkTheme
      document.body.classList.toggle('theme-dark', this.isDarkTheme)
      localStorage.setItem('theme', this.isDarkTheme ? 'dark' : 'light')
    },
    handleThemeChange(event) {
      if (!localStorage.getItem('theme')) {
        this.isDarkTheme = event.matches
        document.body.classList.toggle('theme-dark', this.isDarkTheme)
      }
    },
    shiftWeek(direction) {
      const base = parseLocalDate(this.weekStartDate)
      base.setDate(base.getDate() + direction * 7)
      this.weekStartDate = toIsoDate(base)
      this.syncSelectedDayWithSchedule()
    },
    setWeekByDate(dateStr) {
      if (!dateStr) return
      const monday = getWeekMonday(dateStr)
      if (Number.isNaN(monday.getTime())) return
      this.weekStartDate = toIsoDate(monday)
      this.syncSelectedDayWithSchedule()
    },
    setDayByDate(dateStr) {
      if (!dateStr) {
        return
      }

      const date = parseLocalDate(dateStr)
      if (Number.isNaN(date.getTime())) {
        return
      }

      this.weekStartDate = toIsoDate(getWeekMonday(date))
      const nextDay = dayLabelFromDate(dateStr)
      if (WEEK_DAYS.includes(nextDay)) {
        this.selectedDay = nextDay
      }
    },
    handleNavigatePeriod(payload) {
      if (!payload?.date) {
        return
      }

      if (payload.isWeekView) {
        this.setWeekByDate(payload.date)
      } else {
        this.setDayByDate(payload.date)
      }

      this.reloadTeacherScheduleIfNeeded()
    },
    handlePickPeriod(payload) {
      if (!payload?.date) {
        return
      }

      if (payload.isWeekView) {
        this.setWeekByDate(payload.date)
      } else {
        this.setDayByDate(payload.date)
      }

      this.reloadTeacherScheduleIfNeeded()
    },
    handleChangeViewMode(isWeekView) {
      this.isWeekView = isWeekView
      this.reloadTeacherScheduleIfNeeded()
    },
    reloadTeacherScheduleIfNeeded() {
      const auth = getStoredAuth()
      if (isTeacherSession(auth, this.currentUser)) {
        this.loadDashboard(null, { includeComments: false })
      }
    },
    async loadDashboard(explicitEmail, options = {}) {
      const { includeComments = true } = options
      const auth = getStoredAuth()
      const userEmail = explicitEmail || auth?.email || this.currentUser?.email || ''
      const isTeacher = isTeacherSession(auth, this.currentUser)

      if (isTeacher) {
        await this.loadTeacherDashboard(userEmail, { includeComments })
        return
      }

      const baseRequests = [
        adminApi.getUsers(),
        adminApi.getGroups(),
        adminApi.getSubjects(),
        adminApi.getRooms(),
        adminApi.getLessons(),
      ]

      const requests = await Promise.allSettled(
        includeComments ? [...baseRequests, adminApi.getDayComments()] : baseRequests
      )

      const [usersResult, groupsResult, subjectsResult, roomsResult, lessonsResult, dayCommentsResult = null] = requests
      const users = usersResult.status === 'fulfilled' ? usersResult.value : []
      const groups = groupsResult.status === 'fulfilled' ? groupsResult.value : []
      const subjects = subjectsResult.status === 'fulfilled' ? subjectsResult.value : []
      const rooms = roomsResult.status === 'fulfilled' ? roomsResult.value : []
      const lessons = lessonsResult.status === 'fulfilled' ? lessonsResult.value : []
      const dayComments = dayCommentsResult?.status === 'fulfilled' ? dayCommentsResult.value : this.dayComments

      const hasUnauthorizedReadBlock = requests.some(
        (result) => result.status === 'rejected' && result.reason instanceof ApiError && result.reason.status === 403
      )
      const hasFatalReadError = requests.find(
        (result) =>
          result.status === 'rejected' &&
          (!(result.reason instanceof ApiError) || ![403, 404].includes(result.reason.status))
      )

      if (hasFatalReadError) {
        throw hasFatalReadError.reason
      }

      this.groups = groups.map(this.mapGroupToForm)
      this.users = users.map(this.mapUserToForm)
      this.teachers = this.users.filter((user) => user.role === 'TEACHER')
      this.rooms = rooms.map(this.mapRoomToForm)
      this.disciplines = subjects.map(this.mapSubjectToForm)
      this.dayComments = dayComments || []
      this.schedule = this.mapLessonsToSchedule(lessons || [])
      this.syncSelectedDayWithSchedule()
      this.currentUser = users.find((user) => user.email === userEmail) || {
        ...this.currentUser,
        id: auth?.id || auth?.userId || auth?.user?.id || this.currentUser?.id || null,
        email: userEmail || this.currentUser?.email || '',
        role: auth?.role || this.currentUser?.role || 'TEACHER',
      }
      this.persistCurrentUser()

      if (hasUnauthorizedReadBlock && isTeacherSession(auth, this.currentUser)) {
        toastService.show({
          type: 'warning',
          title: 'Часть данных недоступна',
          message: 'Расписание загружено частично: некоторые справочники backend пока скрывает для TEACHER.',
        })
      }
    },
    async loadTeacherDashboard(userEmail, { includeComments = true } = {}) {
      const auth = getStoredAuth()
      const selectedDate = this.dayToDate(this.selectedDay)
      const startDate = this.weekStartDate
      const endDate = addDays(this.weekStartDate, 6)
      const requests = await Promise.allSettled([
        this.isWeekView
          ? scheduleApi.getLessonsByRange(startDate, endDate)
          : scheduleApi.getLessonsByDate(selectedDate),
        includeComments ? adminApi.getDayComments() : Promise.resolve(this.dayComments),
      ])

      const [lessonsResult, dayCommentsResult] = requests
      const hasFatalReadError = requests.find(
        (result) =>
          result.status === 'rejected' &&
          (!(result.reason instanceof ApiError) || ![403, 404].includes(result.reason.status))
      )

      if (hasFatalReadError) {
        throw hasFatalReadError.reason
      }

      const lessons = lessonsResult.status === 'fulfilled' ? lessonsResult.value : []
      const dayComments = dayCommentsResult.status === 'fulfilled' ? dayCommentsResult.value : this.dayComments

      this.groups = []
      this.users = []
      this.teachers = []
      this.rooms = []
      this.disciplines = []
      this.dayComments = dayComments || []
      this.schedule = this.mapLessonsToSchedule(lessons || [])
      this.syncSelectedDayWithSchedule()
      this.currentUser = {
        ...this.currentUser,
        id: auth?.id || auth?.userId || auth?.user?.id || this.currentUser?.id || null,
        email: userEmail,
        role: 'TEACHER',
      }
      this.persistCurrentUser()

      if (lessonsResult.status === 'rejected') {
        toastService.show({
          type: 'warning',
          title: 'Расписание недоступно',
          message: this.mapApiErrorMessage(lessonsResult.reason),
        })
      }

      if (dayCommentsResult.status === 'rejected') {
        toastService.show({
          type: 'warning',
          title: 'Комментарии недоступны',
          message: this.mapApiErrorMessage(dayCommentsResult.reason),
        })
      }
    },
    syncSelectedDayWithSchedule() {
      const weekEndDate = addDays(this.weekStartDate, 6)
      const daysWithLessons = this.schedule
        .filter((entry) => {
          const targetDate = buildTargetDateFromWeek(entry.day, this.weekStartDate)
          return (
            isDateWithinRange(targetDate, this.weekStartDate, weekEndDate) &&
            lessonOccursOnDate(entry, targetDate)
          )
        })
        .map((entry) => entry.day)

      if (!daysWithLessons.length) {
        return
      }

      if (!daysWithLessons.includes(this.selectedDay)) {
        const nextDay = this.weekDays.find((day) => daysWithLessons.includes(day))
        if (nextDay) {
          this.selectedDay = nextDay
        }
      }
    },
    mapGroupToForm(group) {
      return {
        id: group.id,
        name: group.name || '',
        courseYear: safeNumber(group.courseYear, 1),
        studentCount: safeNumber(group.studentCount, 1),
      }
    },
    mapUserToForm(user) {
      return {
        id: user.id,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        role: USER_ROLES.includes(user.role) ? user.role : DEFAULT_TEACHER_ROLE,
        password: DEFAULT_USER_PASSWORD,
      }
    },
    mapRoomToForm(room) {
      return {
        id: room.id,
        roomNumber: room.roomNumber || '',
        building: room.building || '',
        capacity: safeNumber(room.capacity, 1),
      }
    },
    mapSubjectToForm(subject) {
      return {
        id: subject.id,
        name: subject.name || '',
        code: subject.code || '',
        faculty: subject.faculty || '',
        description: subject.description || '',
      }
    },
    getLessonRooms(lesson) {
      if (Array.isArray(lesson.rooms)) {
        return lesson.rooms
      }

      return lesson.room ? [lesson.room] : []
    },
    getLessonGroupLabels(lesson) {
      if (Array.isArray(lesson.groups) && lesson.groups.length) {
        return lesson.groups.map((group) => group.name || `Группа #${group.id}`).filter(Boolean)
      }

      return (lesson.groupIds || [])
        .map((groupId) => this.groups.find((group) => group.id === groupId)?.name || `Группа #${groupId}`)
        .filter(Boolean)
    },
    getLessonRoomIds(lesson) {
      return this.getLessonRooms(lesson).map((room) => room.id).filter(Boolean)
    },
    formatLessonRooms(lesson) {
      return this.getLessonRooms(lesson)
        .map((room) => [room.roomNumber, room.building].filter(Boolean).join(' · '))
        .filter(Boolean)
        .join(', ')
    },
    mapLessonsToSchedule(lessons) {
      const commentsByDate = this.dayComments
        .filter((item) => !item.isDeleted)
        .reduce((result, comment) => {
          const date = comment.date || ''
          if (!date) {
            return result
          }

          if (!result.has(date)) {
            result.set(date, [])
          }
          result.get(date).push(comment)
          return result
        }, new Map())

      return lessons
        .map((lesson) => {
          const startAt = toInputDateTime(lesson.startAt)
          const endAt = toInputDateTime(lesson.endAt)
          const date = getDatePart(startAt)
          const startTime = extractTime(startAt)
          const endTime = extractTime(endAt)
          const slot = SLOT_DEFINITIONS.findIndex(
            (item) => item.start === startTime && item.end === endTime
          )
          const groups = this.getLessonGroupLabels(lesson)

          return {
            id: lesson.id,
            day: dayLabelFromDate(date),
            date,
            slot: slot >= 0 ? slot : null,
            startAt,
            endAt,
            group: groups.join(', '),
            groupIds: lesson.groupIds || [],
            discipline: lesson.subject?.name || '',
            disciplineId: lesson.subject?.id || null,
            teacher: buildDisplayTeacher(lesson.teacher),
            teacherId: lesson.teacher?.id || null,
            teacherEmail: lesson.teacher?.email || '',
            room: this.formatLessonRooms(lesson),
            roomId: this.getLessonRoomIds(lesson)[0] || null,
            roomIds: this.getLessonRoomIds(lesson),
            ruleType: lesson.ruleType || 'WEEKLY',
            isOverride: Boolean(lesson.isOverride),
            isCancelled: Boolean(lesson.isCancelled),
            comments: commentsByDate.get(date) || [],
            hasComment: Boolean(commentsByDate.get(date)?.length),
          }
        })
        .filter((entry) => CALENDAR_DAYS.includes(entry.day) && Number.isInteger(entry.slot))
    },
    buildLessonPayload(entry) {
      const date = entry.date || this.dayToDate(entry.day)
      const slotConfig = SLOT_DEFINITIONS[entry.slot] || SLOT_DEFINITIONS[0]

      if (!date || !slotConfig) {
        throw new Error('Не удалось определить дату и слот занятия.')
      }

      return {
        startAt: buildLessonDateTime(date, slotConfig.start),
        endAt: buildLessonDateTime(date, slotConfig.end),
        roomIds: entry.roomId
          ? [safeNumber(entry.roomId)]
          : (Array.isArray(entry.roomIds) ? entry.roomIds.map((value) => safeNumber(value)) : []),
        subjectId: safeNumber(entry.disciplineId),
        teacherId: safeNumber(entry.teacherId),
        ruleType: entry.ruleType || 'WEEKLY',
        isOverride: Boolean(entry.isOverride),
        isCancelled: Boolean(entry.isCancelled),
        groupIds: Array.isArray(entry.groupIds) ? entry.groupIds.map((value) => safeNumber(value)) : [],
      }
    },
    validateLessonConflicts(entry, payload) {
      const slotLabel = formatSlotLabelByIndex(entry.slot)
      const targetDate = getDatePart(payload.startAt)
      const nextStart = new Date(payload.startAt)
      const nextEnd = new Date(payload.endAt)
      const selectedTeacher = this.teachers.find((teacher) => safeNumber(teacher.id) === payload.teacherId)
      const selectedTeacherKeys = [
        buildDisplayTeacher(selectedTeacher),
        selectedTeacher?.email,
      ]
        .map(normalizeComparableText)
        .filter(Boolean)
      const selectedRoomKeys = payload.roomIds
        .flatMap((roomId) => buildRoomCompareKeys(this.rooms.find((room) => safeNumber(room.id) === safeNumber(roomId))))
        .concat(buildRoomCompareKeys(entry.room))
      const conflictingLessons = this.schedule
        .filter((lesson) => {
          if (entry.id && lesson.id === entry.id) {
            return false
          }

          if (!lesson.startAt || !lesson.endAt || !lessonOccursOnDate(lesson, targetDate)) {
            return false
          }

          if (!rulesCanOverlapOnDate(lesson.ruleType, payload.ruleType, targetDate)) {
            return false
          }

          const currentStart = new Date(buildLessonDateTime(targetDate, extractTime(lesson.startAt)))
          const currentEnd = new Date(buildLessonDateTime(targetDate, extractTime(lesson.endAt)))
          return hasTimeOverlap(nextStart, nextEnd, currentStart, currentEnd)
        })
        .sort((left, right) => extractTime(left.startAt).localeCompare(extractTime(right.startAt)))

      for (const lesson of conflictingLessons) {
        const lessonRoomKeys = [
          ...buildRoomCompareKeys(lesson.room),
          ...(lesson.roomIds || []).flatMap((roomId) =>
            buildRoomCompareKeys(this.rooms.find((room) => safeNumber(room.id) === safeNumber(roomId)))
          ),
        ]
        const hasSameRoomId = (lesson.roomIds || []).some((roomId) => payload.roomIds.includes(safeNumber(roomId)))
        const hasSameRoomLabel = selectedRoomKeys.some((roomKey) => lessonRoomKeys.includes(roomKey))

        if (hasSameRoomId || hasSameRoomLabel) {
          throw new Error(`Аудитория уже занята: ${lesson.room} · ${targetDate} · ${slotLabel}.`)
        }

        const lessonTeacherKeys = [
          lesson.teacher,
          lesson.teacherEmail,
        ]
          .map(normalizeComparableText)
          .filter(Boolean)
        const hasSameTeacherId = safeNumber(lesson.teacherId, null) === payload.teacherId
        const hasSameTeacherLabel = selectedTeacherKeys.some((teacherKey) => lessonTeacherKeys.includes(teacherKey))

        if (hasSameTeacherId || hasSameTeacherLabel) {
          throw new Error(`Преподаватель уже ведет занятие: ${lesson.teacher} · ${targetDate} · ${slotLabel}.`)
        }

        const hasGroupOverlap = lesson.groupIds?.some((groupId) => payload.groupIds.includes(safeNumber(groupId)))
        if (hasGroupOverlap) {
          throw new Error(`У выбранной группы уже есть занятие: ${lesson.group} · ${targetDate} · ${slotLabel}.`)
        }
      }
    },
    mapApiErrorMessage(error) {
      const rawMessage = String(error?.message || '')

      if (rawMessage.includes('no_room_overlap')) {
        return 'Аудитория уже занята в выбранное время.'
      }

      if (rawMessage.includes('no_teacher_overlap')) {
        return 'Преподаватель уже занят в выбранное время.'
      }

      if (rawMessage.includes('has_group_conflict')) {
        return 'У одной из выбранных групп уже есть занятие в это время.'
      }

      if (rawMessage.includes('check_lessons_time_range')) {
        return 'Время окончания должно быть позже времени начала.'
      }

      if (rawMessage.includes('conflicting key value violates exclusion constraint')) {
        return 'Найден конфликт расписания. Проверьте аудиторию, преподавателя и время занятия.'
      }

      return rawMessage || 'Не удалось выполнить действие.'
    },
    getApiErrorToastReplaceKey(error) {
      const message = this.mapApiErrorMessage(error)
      const isScheduleConflict = [
        'Аудитория уже занята',
        'Преподаватель уже',
        'У выбранной группы уже',
        'У одной из выбранных групп',
        'Найден конфликт расписания',
      ].some((pattern) => message.includes(pattern))

      return isScheduleConflict ? 'schedule-conflict' : ''
    },
    dayToDate(day) {
      const index = this.weekDayTabs.findIndex((item) => item.key === day)
      if (index < 0) return this.weekStartDate
      const monday = parseLocalDate(this.weekStartDate)
      monday.setDate(monday.getDate() + index)
      return toIsoDate(monday)
    },
    async addScheduleEntry(entry) {
      if (!this.canEdit) {
        return
      }

      if (this.isCreatingLesson) {
        return
      }

      try {
        this.isCreatingLesson = true
        const payload = this.buildLessonPayload(entry)

        if (payload.startAt >= payload.endAt) {
          throw new Error('Начало занятия не может быть позже окончания.')
        }

        this.validateLessonConflicts(entry, payload)

        await adminApi.createLesson(payload)
        await this.loadDashboard()
        toastService.show({
          type: 'success',
          title: 'Занятие добавлено',
          message: [entry.discipline, entry.group].filter(Boolean).join(' · '),
        })
      } catch (error) {
        this.handleApiError(error)
      } finally {
        this.isCreatingLesson = false
      }
    },
    async updateScheduleEntry(entry) {
      if (!this.canEdit || !entry?.id) {
        return
      }

      if (this.isCreatingLesson) {
        return
      }

      try {
        this.isCreatingLesson = true
        const payload = this.buildLessonPayload(entry)

        if (payload.startAt >= payload.endAt) {
          throw new Error('Начало занятия не может быть позже окончания.')
        }

        this.validateLessonConflicts(entry, payload)

        await adminApi.updateLesson(entry.id, payload)
        await this.loadDashboard()
        toastService.show({
          type: 'success',
          title: 'Занятие обновлено',
          message: [entry.discipline, entry.group].filter(Boolean).join(' · '),
        })
      } catch (error) {
        this.handleApiError(error)
      } finally {
        this.isCreatingLesson = false
      }
    },
    async saveDayComment({ date, commentId, commentText }) {
      const normalizedText = String(commentText || '').trim()
      const existingOwnComment = this.dayComments.find(
        (comment) => comment.id === commentId || (comment.date === date && comment.user?.email === this.currentUser?.email)
      )
      const userId = this.currentUser?.id || existingOwnComment?.user?.id

      if (!date || !userId) {
        toastService.show({
          type: 'warning',
          title: 'Комментарий недоступен',
          message: 'Backend должен вернуть id пользователя для создания комментария.',
        })
        return
      }

      if (!normalizedText) {
        toastService.show({
          type: 'warning',
          title: 'Пустой комментарий',
          message: 'Введите текст комментария.',
        })
        return
      }

      if (normalizedText.length > 300) {
        toastService.show({
          type: 'warning',
          title: 'Слишком длинный комментарий',
          message: 'Ограничение: 300 символов.',
        })
        return
      }

      const payload = {
        date,
        userId,
        commentText: normalizedText,
      }

      try {
        this.isSavingComment = true
        if (commentId) {
          await adminApi.updateDayComment(commentId, payload)
        } else {
          await adminApi.createDayComment(payload)
        }

        await this.loadDashboard()
        toastService.show({
          type: 'success',
          title: 'Комментарий сохранен',
          message: date,
        })
      } catch (error) {
        this.handleApiError(error)
      } finally {
        this.isSavingComment = false
      }
    },
    async deleteDayComment({ commentId }) {
      if (!commentId) {
        return
      }

      try {
        this.isSavingComment = true
        await adminApi.deleteDayComment(commentId)
        await this.loadDashboard()
        toastService.show({
          type: 'success',
          title: 'Комментарий удален',
          message: 'Запись обновлена.',
        })
      } catch (error) {
        this.handleApiError(error)
      } finally {
        this.isSavingComment = false
      }
    },
    async saveCatalog(payload) {
      if (!this.canEdit) {
        return
      }

      try {
        await Promise.all([
          this.syncGroups(payload.groups),
          this.syncTeachers(payload.teachers),
          this.syncRooms(payload.rooms),
          this.syncSubjects(payload.disciplines),
        ])
        await this.loadDashboard(null, { includeComments: false })
        toastService.show({
          type: 'success',
          title: 'Каталог обновлен',
          message: 'Изменения сохранены в бэкенд',
        })
      } catch (error) {
        this.handleApiError(error)
      }
    },
    buildCatalogEntityPayload(category, rawPayload) {
      if (category === 'groups') {
        return {
          name: String(rawPayload.name || '').trim(),
          courseYear: safeNumber(rawPayload.courseYear, 1),
          studentCount: safeNumber(rawPayload.studentCount, 1),
        }
      }

      if (category === 'teachers') {
        const role = USER_ROLES.includes(rawPayload.role) ? rawPayload.role : DEFAULT_TEACHER_ROLE

        return {
          firstName: String(rawPayload.firstName || '').trim(),
          lastName: String(rawPayload.lastName || '').trim(),
          email: String(rawPayload.email || '').trim(),
          password: String(rawPayload.password || DEFAULT_USER_PASSWORD).trim() || DEFAULT_USER_PASSWORD,
          role,
          phone: String(rawPayload.phone || '').trim(),
        }
      }

      if (category === 'rooms') {
        return {
          roomNumber: String(rawPayload.roomNumber || '').trim(),
          building: String(rawPayload.building || '').trim(),
          capacity: safeNumber(rawPayload.capacity, 1),
        }
      }

      if (category === 'disciplines') {
        return {
          name: String(rawPayload.name || '').trim(),
          code: String(rawPayload.code || '').trim(),
          faculty: String(rawPayload.faculty || '').trim(),
          description: String(rawPayload.description || '').trim(),
        }
      }

      return null
    },
    validateCatalogEntityPayload(category, payload) {
      if (!payload) {
        throw new Error('Не удалось подготовить данные для сохранения.')
      }

      if (category === 'groups' && !payload.name) {
        throw new Error('Укажите название группы.')
      }

      if (category === 'teachers' && (!payload.email || !payload.firstName || !payload.lastName)) {
        throw new Error('Для пользователя нужны имя, фамилия и email.')
      }

      if (category === 'teachers' && !USER_ROLES.includes(payload.role)) {
        throw new Error('Выберите роль пользователя.')
      }

      if (category === 'rooms' && !payload.roomNumber) {
        throw new Error('Укажите номер аудитории.')
      }

      if (category === 'disciplines' && !payload.name) {
        throw new Error('Укажите название дисциплины.')
      }
    },
    async createCatalogEntity({ category, payload }) {
      if (!this.canEdit || this.isCatalogSaving) {
        return
      }

      const normalizedPayload = this.buildCatalogEntityPayload(category, payload)

      try {
        this.validateCatalogEntityPayload(category, normalizedPayload)
        this.isCatalogSaving = true

        if (category === 'groups') {
          await adminApi.createGroup(normalizedPayload)
        } else if (category === 'teachers') {
          await adminApi.createUser(normalizedPayload)
        } else if (category === 'rooms') {
          await adminApi.createRoom(normalizedPayload)
        } else if (category === 'disciplines') {
          await adminApi.createSubject(normalizedPayload)
        } else {
          throw new Error('Неизвестная категория каталога.')
        }

        await this.loadDashboard(null, { includeComments: false })
        this.catalogSaveVersion += 1
        toastService.show({
          type: 'success',
          title: 'Запись создана',
          message: 'Каталог обновлен.',
        })
      } catch (error) {
        this.handleApiError(error)
      } finally {
        this.isCatalogSaving = false
      }
    },
    async updateCatalogEntity({ category, id, payload }) {
      if (!this.canEdit || !id || this.isCatalogSaving) {
        return
      }

      const normalizedPayload = this.buildCatalogEntityPayload(category, payload)

      try {
        this.validateCatalogEntityPayload(category, normalizedPayload)
        this.isCatalogSaving = true

        if (category === 'groups') {
          await adminApi.updateGroup(id, normalizedPayload)
        } else if (category === 'teachers') {
          await adminApi.updateUser(id, normalizedPayload)
        } else if (category === 'rooms') {
          await adminApi.updateRoom(id, normalizedPayload)
        } else if (category === 'disciplines') {
          await adminApi.updateSubject(id, normalizedPayload)
        } else {
          throw new Error('Неизвестная категория каталога.')
        }

        await this.loadDashboard(null, { includeComments: false })
        this.catalogSaveVersion += 1
        toastService.show({
          type: 'success',
          title: 'Изменения сохранены',
          message: 'Запись обновлена.',
        })
      } catch (error) {
        this.handleApiError(error)
      } finally {
        this.isCatalogSaving = false
      }
    },
    async deleteCatalogEntity({ category, id }) {
      if (!this.canEdit || !id || this.isCatalogSaving) {
        return
      }

      const config = getCategoryConfig(category)
      const title = config?.singularTitle || 'запись'
      const confirmed = await this.requestConfirmDialog({
        title: `Вы точно хотите удалить ${title}?`,
        text: 'Это действие нельзя отменить. Запись будет удалена из каталога.',
      })

      if (!confirmed) {
        return
      }

      try {
        this.isCatalogSaving = true
        this.deletingCatalogEntityId = id

        if (category === 'groups') {
          await adminApi.deleteGroup(id)
        } else if (category === 'teachers') {
          await adminApi.deleteUser(id)
        } else if (category === 'rooms') {
          await adminApi.deleteRoom(id)
        } else if (category === 'disciplines') {
          await adminApi.deleteSubject(id)
        } else {
          throw new Error('Неизвестная категория каталога.')
        }

        await this.loadDashboard(null, { includeComments: false })
        this.catalogSaveVersion += 1
        toastService.show({
          type: 'success',
          title: 'Запись удалена',
          message: 'Каталог обновлен.',
        })
      } catch (error) {
        this.handleApiError(error)
      } finally {
        this.isCatalogSaving = false
        this.deletingCatalogEntityId = null
      }
    },
    async syncGroups(nextGroups) {
      const currentIds = new Set(this.groups.map((item) => item.id))
      const nextIds = new Set(nextGroups.filter((item) => item.id).map((item) => item.id))

      await Promise.all(
        nextGroups.map((group) => {
          const payload = {
            name: group.name.trim(),
            courseYear: safeNumber(group.courseYear, 1),
            studentCount: safeNumber(group.studentCount, 1),
          }

          return group.id
            ? adminApi.updateGroup(group.id, payload)
            : adminApi.createGroup(payload)
        })
      )

      await Promise.all(
        [...currentIds]
          .filter((id) => !nextIds.has(id))
          .map((id) => adminApi.deleteGroup(id))
      )
    },
    async syncTeachers(nextTeachers) {
      const currentIds = new Set(this.teachers.map((item) => item.id))
      const nextIds = new Set(nextTeachers.filter((item) => item.id).map((item) => item.id))

      await Promise.all(
        nextTeachers.map((teacher) => {
          const payload = {
            firstName: teacher.firstName.trim(),
            lastName: teacher.lastName.trim(),
            email: teacher.email.trim(),
            password: teacher.password || DEFAULT_USER_PASSWORD,
            role: teacher.role || DEFAULT_TEACHER_ROLE,
            phone: teacher.phone?.trim() || '',
          }

          return teacher.id
            ? adminApi.updateUser(teacher.id, payload)
            : adminApi.createUser(payload)
        })
      )

      await Promise.all(
        [...currentIds]
          .filter((id) => !nextIds.has(id))
          .map((id) => adminApi.deleteUser(id))
      )
    },
    async syncRooms(nextRooms) {
      const currentIds = new Set(this.rooms.map((item) => item.id))
      const nextIds = new Set(nextRooms.filter((item) => item.id).map((item) => item.id))

      await Promise.all(
        nextRooms.map((room) => {
          const payload = {
            roomNumber: room.roomNumber.trim(),
            building: room.building.trim(),
            capacity: safeNumber(room.capacity, 1),
          }

          return room.id
            ? adminApi.updateRoom(room.id, payload)
            : adminApi.createRoom(payload)
        })
      )

      await Promise.all(
        [...currentIds]
          .filter((id) => !nextIds.has(id))
          .map((id) => adminApi.deleteRoom(id))
      )
    },
    async syncSubjects(nextSubjects) {
      const currentIds = new Set(this.disciplines.map((item) => item.id))
      const nextIds = new Set(nextSubjects.filter((item) => item.id).map((item) => item.id))

      await Promise.all(
        nextSubjects.map((subject) => {
          const payload = {
            name: subject.name.trim(),
            code: subject.code.trim(),
            faculty: subject.faculty.trim(),
            description: subject.description.trim(),
          }

          return subject.id
            ? adminApi.updateSubject(subject.id, payload)
            : adminApi.createSubject(payload)
        })
      )

      await Promise.all(
        [...currentIds]
          .filter((id) => !nextIds.has(id))
          .map((id) => adminApi.deleteSubject(id))
      )
    },
    async deleteScheduleEntry(entryId) {
      if (!this.canEdit) {
        return
      }

      try {
        await adminApi.deleteLesson(entryId)
        await this.loadDashboard()
        toastService.show({
          type: 'danger',
          title: 'Занятие удалено',
          message: 'Запись удалена из расписания',
        })
      } catch (error) {
        this.handleApiError(error)
      }
    },
    async exportSchedule() {
      try {
        const startDate = this.weekStartDate
        const endDate = addDays(this.weekStartDate, 6)
        const blob = await exportApi.exportSchedule({ startDate, endDate })
        const fileUrl = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = fileUrl
        link.download = `schedule-${startDate}-${endDate}.xlsx`
        document.body.appendChild(link)
        link.click()
        link.remove()
        URL.revokeObjectURL(fileUrl)

        toastService.show({
          type: 'success',
          title: 'Экспорт готов',
          message: `${startDate} — ${endDate}`,
        })
      } catch (error) {
        this.handleApiError(error)
      }
    },
    persistCurrentUser() {
      const auth = getStoredAuth()
      if (!auth) {
        return
      }

      setStoredAuth({
        ...auth,
        user: this.currentUser,
      })
    },
    handleApiError(error) {
      if (error instanceof ApiError && error.status === 401) {
        clearStoredAuth()
        this.currentUser = null
        this.$router.replace('/login')
      }

      toastService.show({
        type: 'danger',
        title: 'Ошибка',
        message: this.mapApiErrorMessage(error),
        replaceKey: this.getApiErrorToastReplaceKey(error),
      })
    },
  },
}
</script>

