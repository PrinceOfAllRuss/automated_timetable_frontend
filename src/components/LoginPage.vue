<template>
  <div class="login">
    <div class="login__card">
      <div class="login__brand">
        <div class="login__badge">HDU</div>
        <div>
          <h2>Расписание занятий</h2>
          <p>Вход в систему управления расписанием</p>
        </div>
      </div>
      <form class="login__form" @submit.prevent="submit">
        <label>
          Email
          <input v-model.trim="form.email" type="email" placeholder="Введите email" required />
        </label>
        <label>
          Пароль
          <input v-model.trim="form.password" type="password" placeholder="Введите пароль" required />
        </label>
        <p v-if="error" class="login__hint login__hint--error">{{ error }}</p>
        <button class="primary full" type="submit" :disabled="isSubmitting">
          {{ isSubmitting ? 'Входим...' : 'Войти' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script>
export default {
  name: 'LoginPage',
  props: {
    isSubmitting: {
      type: Boolean,
      default: false,
    },
    error: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      form: {
        email: '',
        password: '',
      },
    }
  },
  methods: {
    submit() {
      this.$emit('login', { ...this.form })
    },
  },
}
</script>
