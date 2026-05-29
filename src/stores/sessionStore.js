import { getStoredAuth } from '../api/client'

export function createSessionState() {
  const storedAuth = getStoredAuth()

  return {
    currentUser: storedAuth?.user || null,
    authError: '',
    isAuthenticating: false,
  }
}

export function resetSessionSlice(state) {
  state.currentUser = null
  state.users = []
  state.groups = []
  state.teachers = []
  state.rooms = []
  state.disciplines = []
  state.schedule = []
  state.dayComments = []
}
