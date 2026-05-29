<template>
  <div class="toast-stack">
    <transition-group name="toast" tag="div">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast"
        :class="[`toast--${toast.type}`, { 'toast--paused': toast.isPaused }]"
        @mouseenter="pauseToast(toast.id)"
        @mouseleave="resumeToast(toast.id)"
      >
        <div class="toast__content">
          <p v-if="toast.title" class="toast__title">{{ toast.title }}</p>
          <p class="toast__message">{{ toast.message }}</p>
        </div>
        <button class="toast__close" @click="dismiss(toast.id)">
          <span class="material-symbols-rounded">close</span>
        </button>
        <span
          v-if="toast.duration > 0 && !toast.isPaused"
          :key="`${toast.id}-${toast.progressKey}`"
          class="toast__progress"
          :style="{ animationDuration: `${toast.duration}ms` }"
        ></span>
      </div>
    </transition-group>
  </div>
</template>

<script>
import { toastService } from '../services/toast'

export default {
  name: 'ToastProvider',
  data() {
    return {
      toasts: [],
      unsubscribe: null,
      timers: {},
    }
  },
  mounted() {
    this.unsubscribe = toastService.subscribe((toast) => {
      if (toast.replaceKey) {
        this.toasts
          .filter((item) => item.replaceKey === toast.replaceKey)
          .forEach((item) => this.clearToastTimer(item.id))
      }

      const nextToast = { ...toast, isPaused: false, progressKey: 0 }
      this.toasts = toast.replaceKey
        ? [...this.toasts.filter((item) => item.replaceKey !== toast.replaceKey), nextToast]
        : [...this.toasts, nextToast]

      if (toast.duration > 0) {
        this.startToastTimer(toast.id, toast.duration)
      }
    })
  },
  beforeUnmount() {
    if (this.unsubscribe) {
      this.unsubscribe()
    }
    Object.values(this.timers).forEach((timer) => window.clearTimeout(timer))
  },
  methods: {
    clearToastTimer(id) {
      if (this.timers[id]) {
        window.clearTimeout(this.timers[id])
        delete this.timers[id]
      }
    },
    startToastTimer(id, duration) {
      this.clearToastTimer(id)

      this.timers[id] = window.setTimeout(() => this.dismiss(id), duration)
    },
    pauseToast(id) {
      const toast = this.toasts.find((item) => item.id === id)
      if (!toast || toast.duration <= 0) {
        return
      }

      this.clearToastTimer(id)

      this.toasts = this.toasts.map((item) =>
        item.id === id ? { ...item, isPaused: true } : item
      )
    },
    resumeToast(id) {
      const toast = this.toasts.find((item) => item.id === id)
      if (!toast || toast.duration <= 0) {
        return
      }

      this.toasts = this.toasts.map((item) =>
        item.id === id
          ? { ...item, isPaused: false, progressKey: item.progressKey + 1 }
          : item
      )
      this.startToastTimer(id, toast.duration)
    },
    dismiss(id) {
      this.clearToastTimer(id)

      this.toasts = this.toasts.filter((toast) => toast.id !== id)
    },
  },
}
</script>
