import { apiRequest, apiRequestBlob, buildQueryPath } from './client'

async function createUserWithRetry(payload, attempts = 3) {
  let lastError = null

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await apiRequest('/admin/create-user', {
        method: 'POST',
        body: payload,
      })
    } catch (error) {
      lastError = error
    }
  }

  throw lastError
}

export const authApi = {
  login(payload) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: payload,
      skipAuth: true,
      retryOnUnauthorized: false,
    })
  },
  refresh(payload) {
    return apiRequest('/auth/refresh', {
      method: 'POST',
      body: payload,
      skipAuth: true,
      retryOnUnauthorized: false,
    })
  },
  logout() {
    return apiRequest('/auth/logout', {
      method: 'POST',
    })
  },
}

export const adminApi = {
  getUsers() {
    return apiRequest('/admin/users')
  },
  getUsersList(params = {}) {
    return apiRequest(buildQueryPath('/admin/users/list', params))
  },
  getUser(userId) {
    return apiRequest(`/admin/user/${userId}`)
  },
  createUser(payload) {
    return createUserWithRetry(payload)
  },
  updateUser(userId, payload) {
    return apiRequest(`/admin/update-user/${userId}`, {
      method: 'PUT',
      body: payload,
    })
  },
  deleteUser(userId) {
    return apiRequest(`/admin/delete-user/${userId}`, {
      method: 'DELETE',
    })
  },
  getGroups() {
    return apiRequest('/admin/groups')
  },
  getGroupsList(params = {}) {
    return apiRequest(buildQueryPath('/admin/groups/list', params))
  },
  createGroup(payload) {
    return apiRequest('/admin/create-group', {
      method: 'POST',
      body: payload,
    })
  },
  updateGroup(groupId, payload) {
    return apiRequest(`/admin/update-group/${groupId}`, {
      method: 'PUT',
      body: payload,
    })
  },
  deleteGroup(groupId) {
    return apiRequest(`/admin/delete-group/${groupId}`, {
      method: 'DELETE',
    })
  },
  getSubjects() {
    return apiRequest('/admin/subjects')
  },
  getSubjectsList(params = {}) {
    return apiRequest(buildQueryPath('/admin/subjects/list', params))
  },
  createSubject(payload) {
    return apiRequest('/admin/create-subject', {
      method: 'POST',
      body: payload,
    })
  },
  updateSubject(subjectId, payload) {
    return apiRequest(`/admin/update-subject/${subjectId}`, {
      method: 'PUT',
      body: payload,
    })
  },
  deleteSubject(subjectId) {
    return apiRequest(`/admin/delete-subject/${subjectId}`, {
      method: 'DELETE',
    })
  },
  getRooms() {
    return apiRequest('/admin/rooms')
  },
  getRoomsList(params = {}) {
    return apiRequest(buildQueryPath('/admin/rooms/list', params))
  },
  createRoom(payload) {
    return apiRequest('/admin/create-room', {
      method: 'POST',
      body: payload,
    })
  },
  updateRoom(roomId, payload) {
    return apiRequest(`/admin/update-room/${roomId}`, {
      method: 'PUT',
      body: payload,
    })
  },
  deleteRoom(roomId) {
    return apiRequest(`/admin/delete-room/${roomId}`, {
      method: 'DELETE',
    })
  },
  getDayComments() {
    return apiRequest('/day-comments/all')
  },
  getDayCommentsList(params = {}) {
    return apiRequest(buildQueryPath('/day-comments/list', params))
  },
  getDayCommentsByDate(date) {
    return apiRequest(buildQueryPath('/day-comments/by-date', { date }))
  },
  createDayComment(payload) {
    return apiRequest('/day-comments/create', {
      method: 'POST',
      body: payload,
    })
  },
  updateDayComment(commentId, payload) {
    return apiRequest(`/day-comments/update/${commentId}`, {
      method: 'PUT',
      body: payload,
    })
  },
  deleteDayComment(commentId) {
    return apiRequest(`/day-comments/delete/${commentId}`, {
      method: 'DELETE',
    })
  },
  getLessons() {
    return apiRequest('/admin/lessons')
  },
  getLessonsList(params = {}) {
    return apiRequest(buildQueryPath('/admin/lessons/list', params))
  },
  createLesson(payload) {
    return apiRequest('/admin/create-lesson', {
      method: 'POST',
      body: payload,
    })
  },
  updateLesson(lessonId, payload) {
    return apiRequest(`/admin/update-lesson/${lessonId}`, {
      method: 'PUT',
      body: payload,
    })
  },
  deleteLesson(lessonId) {
    return apiRequest(`/admin/delete-lesson/${lessonId}`, {
      method: 'DELETE',
    })
  },
}

export const scheduleApi = {
  getLessonsByRange(start, end) {
    return apiRequest(buildQueryPath('/schedule/range', { start, end }))
  },
  getLessonsByDate(date) {
    return apiRequest(`/schedule/date/${date}`)
  },
}

export const exportApi = {
  exportSchedule(params) {
    return apiRequestBlob('/export/schedule', {
      query: params,
    })
  },
}
