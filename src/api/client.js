const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
  'https://вайба.net'

const AUTH_STORAGE_KEY = 'schedule-auth'

let refreshPromise = null

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

function withQuery(path, query = {}) {
  const url = new URL(path, API_BASE_URL)

  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return
    }

    url.searchParams.set(key, String(value))
  })

  return `${url.pathname}${url.search}`
}

export function getApiBaseUrl() {
  return API_BASE_URL
}

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setStoredAuth(auth) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
}

export function clearStoredAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
}

async function parseResponse(response) {
  if (response.status === 204) {
    return null
  }

  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    return response.json()
  }

  const text = await response.text()
  return text || null
}

function buildHeaders({ hasBody = false, headers = {}, token } = {}) {
  const result = {
    Accept: 'application/json',
    ...headers,
  }

  if (hasBody && !result['Content-Type']) {
    result['Content-Type'] = 'application/json'
  }

  if (token) {
    result.Authorization = `Bearer ${token}`
  }

  return result
}

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const auth = getStoredAuth()
      if (!auth?.refreshToken) {
        clearStoredAuth()
        return null
      }

      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: buildHeaders({ hasBody: true }),
        body: JSON.stringify({
          refreshToken: auth.refreshToken,
        }),
      })

      if (!response.ok) {
        clearStoredAuth()
        throw new ApiError('Сессия истекла. Войдите заново.', response.status)
      }

      const payload = await parseResponse(response)
      const nextAuth = {
        ...auth,
        ...payload,
      }
      setStoredAuth(nextAuth)
      return nextAuth
    })().finally(() => {
      refreshPromise = null
    })
  }

  return refreshPromise
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers,
    skipAuth = false,
    retryOnUnauthorized = true,
  } = options

  const auth = getStoredAuth()
  const token = skipAuth ? null : auth?.accessToken
  const hasBody = body !== undefined

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: buildHeaders({ hasBody, headers, token }),
    body: hasBody ? JSON.stringify(body) : undefined,
  })

  if (response.status === 401 && !skipAuth && retryOnUnauthorized && auth?.refreshToken) {
    const nextAuth = await refreshAccessToken()
    if (!nextAuth?.accessToken) {
      throw new ApiError('Сессия истекла. Войдите заново.', 401)
    }

    return apiRequest(path, {
      ...options,
      retryOnUnauthorized: false,
    })
  }

  const payload = await parseResponse(response)

  if (!response.ok) {
    const message =
      payload?.message || payload?.error || payload?.details || 'Не удалось выполнить запрос.'
    throw new ApiError(message, response.status, payload)
  }

  return payload
}

export async function apiRequestBlob(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers,
    skipAuth = false,
    query,
    retryOnUnauthorized = true,
  } = options

  const auth = getStoredAuth()
  const token = skipAuth ? null : auth?.accessToken
  const hasBody = body !== undefined
  const resolvedPath = query ? withQuery(path, query) : path

  const response = await fetch(`${API_BASE_URL}${resolvedPath}`, {
    method,
    headers: buildHeaders({ hasBody, headers, token }),
    body: hasBody ? JSON.stringify(body) : undefined,
  })

  if (response.status === 401 && !skipAuth && retryOnUnauthorized && auth?.refreshToken) {
    const nextAuth = await refreshAccessToken()
    if (!nextAuth?.accessToken) {
      throw new ApiError('Сессия истекла. Войдите заново.', 401)
    }

    return apiRequestBlob(path, {
      ...options,
      retryOnUnauthorized: false,
    })
  }

  if (!response.ok) {
    const payload = await parseResponse(response)
    const message =
      payload?.message || payload?.error || payload?.details || 'Не удалось выполнить запрос.'
    throw new ApiError(message, response.status, payload)
  }

  return response.blob()
}

export function buildQueryPath(path, query) {
  return withQuery(path, query)
}
