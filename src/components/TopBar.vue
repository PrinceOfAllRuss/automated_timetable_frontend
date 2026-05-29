<template>
  <header class="topbar">
    <div class="brand">
      <div class="brand__badge">HDU</div>
      <div>
        <p class="brand__title">Расписание занятий</p>
      </div>
    </div>
    <div class="topbar__meta">
      <button class="theme-toggle" @click.stop="$emit('toggle-theme')">
        <span class="material-symbols-rounded">
          {{ isDark ? 'light_mode' : 'dark_mode' }}
        </span>
      </button>
      <div class="profile" @click.stop="toggleProfile">
        <div class="profile__avatar">{{ initials }}</div>
        <div class="profile__info">
          <span class="profile__name">{{ userName }}</span>
          <span class="profile__role">{{ roleLabel }}</span>
        </div>
        <span class="material-symbols-rounded profile__chevron">expand_more</span>

        <div v-if="isProfileOpen" class="profile__menu">
          <div class="profile__menu-head">
            <div class="profile__avatar profile__avatar--small">{{ initials }}</div>
            <div>
              <p class="profile__name">{{ userName }}</p>
              <p class="profile__email">{{ user?.email || 'Нет email' }}</p>
            </div>
          </div>
          <button class="ghost full profile__logout" @click.stop="$emit('logout')">
            <span class="material-symbols-rounded">logout</span>
            Выйти
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
export default {
  name: 'TopBar',
  props: {
    isDark: {
      type: Boolean,
      required: true,
    },
    user: {
      type: Object,
      default: null,
    },
  },
  emits: ['logout', 'toggle-theme'],
  data() {
    return {
      isProfileOpen: false,
    }
  },
  computed: {
    initials() {
      const first = this.user?.firstName?.[0] || this.user?.email?.[0] || 'F'
      const last = this.user?.lastName?.[0] || this.user?.email?.[1] || 'C'
      return `${first}${last}`.toUpperCase()
    },
    userName() {
      const fullName = [this.user?.firstName, this.user?.lastName].filter(Boolean).join(' ').trim()
      return fullName || this.user?.email || 'Пользователь'
    },
    roleLabel() {
      if (this.user?.role === 'TEACHER') {
        return 'Преподаватель'
      }
      return 'Администратор'
    },
  },
  mounted() {
    document.addEventListener('click', this.handleOutsideClick)
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleOutsideClick)
  },
  methods: {
    toggleProfile() {
      this.isProfileOpen = !this.isProfileOpen
    },
    handleOutsideClick() {
      this.isProfileOpen = false
    },
  },
}
</script>
