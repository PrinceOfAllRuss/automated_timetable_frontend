<template>
  <div class="dashboard-view">
    <main class="layout" :class="{ 'layout--wide': !canEdit }">
      <TimetablePanel
        :month-year-label="monthYearLabel"
        :current-date="currentDate"
        :week-day-tabs="weekDayTabs"
        :week-start-date="weekStartDate"
        :time-slots="timeSlots"
        :schedule="schedule"
        :day-comments="dayComments"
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
        @select-day="$emit('select-day', $event)"
        @navigate-period="$emit('navigate-period', $event)"
        @pick-period="$emit('pick-period', $event)"
        @change-view-mode="$emit('change-view-mode', $event)"
        @add-entry="$emit('add-entry', $event)"
        @update-entry="$emit('update-entry', $event)"
        @save-comment="$emit('save-comment', $event)"
        @delete-comment="$emit('delete-comment', $event)"
        @delete-entry="$emit('delete-entry', $event)"
        @export-schedule="$emit('export-schedule')"
      />
      <SidebarPanels
        v-if="canEdit"
        :disciplines-count="disciplines.length"
        :users-count="users.length"
        :rooms-count="rooms.length"
        :groups-count="groups.length"
        :can-edit="canEdit"
        @edit-catalog="$emit('edit-catalog')"
      />
    </main>
  </div>
</template>

<script>
import TimetablePanel from '../components/TimetablePanel.vue'
import SidebarPanels from '../components/SidebarPanels.vue'

export default {
  name: 'DashboardView',
  components: {
    TimetablePanel,
    SidebarPanels,
  },
  props: {
    users: { type: Array, default: () => [] },
    monthYearLabel: { type: String, required: true },
    currentDate: { type: String, required: true },
    weekDayTabs: { type: Array, required: true },
    weekStartDate: { type: String, required: true },
    timeSlots: { type: Array, required: true },
    schedule: { type: Array, required: true },
    dayComments: { type: Array, default: () => [] },
    groups: { type: Array, required: true },
    disciplines: { type: Array, required: true },
    teachers: { type: Array, required: true },
    rooms: { type: Array, required: true },
    selectedDay: { type: String, required: true },
    currentUser: { type: Object, default: null },
    canEdit: { type: Boolean, default: false },
    isWeekView: { type: Boolean, default: false },
    isSavingComment: { type: Boolean, default: false },
    isCreatingLesson: { type: Boolean, default: false },
  },
  emits: [
    'select-day',
    'navigate-period',
    'pick-period',
    'change-view-mode',
    'add-entry',
    'update-entry',
    'save-comment',
    'delete-comment',
    'delete-entry',
    'export-schedule',
    'edit-catalog',
  ],
}
</script>
