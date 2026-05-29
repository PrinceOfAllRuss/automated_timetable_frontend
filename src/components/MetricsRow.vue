<template>
  <section class="metrics">
    <div class="metric">
      <span class="metric__icon material-symbols-rounded">groups</span>
      <p class="metric__label">Группы</p>
      <p class="metric__value">{{ displayValues.groups }}</p>
    </div>
    <div class="metric">
      <span class="metric__icon material-symbols-rounded">person</span>
      <p class="metric__label">Преподаватели</p>
      <p class="metric__value">{{ displayValues.teachers }}</p>
    </div>
    <div class="metric">
      <span class="metric__icon material-symbols-rounded">meeting_room</span>
      <p class="metric__label">Аудитории</p>
      <p class="metric__value">{{ displayValues.rooms }}</p>
    </div>
    <div class="metric">
      <span class="metric__icon material-symbols-rounded">menu_book</span>
      <p class="metric__label">Дисциплины</p>
      <p class="metric__value">{{ displayValues.disciplines }}</p>
    </div>
  </section>
</template>

<script>
export default {
  name: 'MetricsRow',
  props: {
    metrics: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      displayValues: {
        groups: 0,
        teachers: 0,
        rooms: 0,
        disciplines: 0,
      },
      animationTimer: null,
    }
  },
  mounted() {
    setTimeout(() => {
      this.animateCounters(this.metrics)
    }, 120)
  },
  beforeUnmount() {
    if (this.animationTimer) {
      cancelAnimationFrame(this.animationTimer)
    }
  },
  watch: {
    metrics: {
      deep: true,
      handler(newMetrics) {
        this.animateCounters(newMetrics)
      },
    },
  },
  methods: {
    animateCounters(targets) {
      if (this.animationTimer) {
        cancelAnimationFrame(this.animationTimer)
      }

      const startValues = {
        groups: 0,
        teachers: 0,
        rooms: 0,
        disciplines: 0,
      }
      this.displayValues = { ...startValues }
      const keys = ['groups', 'teachers', 'rooms', 'disciplines']
      const duration = 1400
      const startTime = performance.now()

      const tick = (now) => {
        const elapsed = now - startTime
        const progress = Math.min(elapsed / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3)

        keys.forEach((key) => {
          const start = startValues[key]
          const end = Number(targets[key] || 0)
          this.displayValues[key] = Math.round(start + (end - start) * eased)
        })

        if (progress < 1) {
          this.animationTimer = requestAnimationFrame(tick)
        } else {
          this.animationTimer = null
        }
      }

      this.animationTimer = requestAnimationFrame(tick)
    },
  },
}
</script>
