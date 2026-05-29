const listeners = new Set()
const recentToasts = new Map()
const DEDUPE_WINDOW_MS = 1200

export const toastService = {
  subscribe(callback) {
    listeners.add(callback)
    return () => listeners.delete(callback)
  },
  show(toast) {
    const type = toast.type || 'info'
    const title = toast.title || ''
    const message = toast.message || ''
    const dedupeKey = `${type}|${title}|${message}`
    const now = Date.now()
    const lastShownAt = recentToasts.get(dedupeKey) || 0

    if (now - lastShownAt < DEDUPE_WINDOW_MS) {
      return
    }

    recentToasts.set(dedupeKey, now)

    const payload = {
      id: `${now}-${Math.random().toString(16).slice(2)}`,
      type,
      title,
      message,
      duration: toast.duration ?? 3000,
      replaceKey: toast.replaceKey || '',
    }
    listeners.forEach((listener) => listener(payload))
  },
}
