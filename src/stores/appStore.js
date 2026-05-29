import { reactive } from 'vue'
import { createCalendarState } from './calendarStore'
import { createCatalogState } from './catalogStore'
import { createScheduleState } from './scheduleStore'
import { createSessionState, resetSessionSlice } from './sessionStore'
import { createUiState } from './uiStore'

function createInitialAppState() {
  return {
    ...createCalendarState(),
    ...createSessionState(),
    ...createCatalogState(),
    ...createScheduleState(),
    ...createUiState(),
  }
}

export const appStore = reactive(createInitialAppState())

export function resetSessionState() {
  resetSessionSlice(appStore)
}
