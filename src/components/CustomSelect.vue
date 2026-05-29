<template>
  <div ref="root" class="custom-select" :class="{ 'custom-select--open': isOpen, 'custom-select--disabled': disabled }">
    <button
      type="button"
      class="custom-select__trigger"
      :disabled="disabled"
      @click.stop="toggle"
    >
      <span v-if="icon" class="material-symbols-rounded custom-select__icon">{{ icon }}</span>
      <span class="custom-select__content">
        <span class="custom-select__value" :class="{ 'custom-select__value--placeholder': !hasSelection }">
          {{ displayValue }}
        </span>
      </span>
      <span class="material-symbols-rounded custom-select__chevron">expand_more</span>
    </button>

    <div v-if="isOpen" class="custom-select__menu">
      <div v-if="!options.length" class="custom-select__empty">{{ emptyText }}</div>
      <ul v-else class="custom-select__list">
        <li v-for="option in options" :key="String(option.value)" class="custom-select__item">
          <button
            type="button"
            class="custom-select__option"
            :class="{ 'custom-select__option--active': isSelected(option.value) }"
            @click.stop="selectOption(option.value)"
          >
            <span v-if="multiple" class="custom-select__check">
              <span v-if="isSelected(option.value)" class="material-symbols-rounded">check</span>
            </span>
            <span class="custom-select__option-label">{{ option.label }}</span>
            <span v-if="option.hint" class="custom-select__option-hint">{{ option.hint }}</span>
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
const SELECT_OPEN_EVENT = 'custom-select-opened'

export default {
  name: 'CustomSelect',
  props: {
    modelValue: {
      type: [String, Number, Boolean, Array, null],
      default: null,
    },
    options: {
      type: Array,
      default: () => [],
    },
    placeholder: {
      type: String,
      default: 'Выберите значение',
    },
    emptyText: {
      type: String,
      default: 'Нет доступных вариантов',
    },
    icon: {
      type: String,
      default: '',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    multiple: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue'],
  data() {
    return {
      isOpen: false,
    }
  },
  computed: {
    selectedOption() {
      return this.options.find((option) => option.value === this.modelValue) || null
    },
    selectedOptions() {
      const values = Array.isArray(this.modelValue) ? this.modelValue : []
      return this.options.filter((option) => values.includes(option.value))
    },
    hasSelection() {
      return this.multiple ? this.selectedOptions.length > 0 : Boolean(this.selectedOption)
    },
    displayValue() {
      if (!this.hasSelection) {
        return this.placeholder || this.emptyText
      }

      if (!this.multiple) {
        return this.selectedOption?.label || this.placeholder || this.emptyText
      }

      return this.selectedOptions.map((option) => option.label).join(', ')
    },
  },
  watch: {
    modelValue() {
      if (!this.multiple) {
        this.isOpen = false
      }
    },
  },
  mounted() {
    document.addEventListener('click', this.handleOutsideClick)
    document.addEventListener(SELECT_OPEN_EVENT, this.handlePeerOpen)
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleOutsideClick)
    document.removeEventListener(SELECT_OPEN_EVENT, this.handlePeerOpen)
  },
  methods: {
    toggle() {
      if (this.disabled) {
        return
      }

      const nextOpen = !this.isOpen
      if (nextOpen) {
        document.dispatchEvent(new CustomEvent(SELECT_OPEN_EVENT, { detail: this }))
      }
      this.isOpen = nextOpen
    },
    selectOption(value) {
      if (this.multiple) {
        const current = Array.isArray(this.modelValue) ? this.modelValue : []
        const next = current.includes(value)
          ? current.filter((item) => item !== value)
          : [...current, value]
        this.$emit('update:modelValue', next)
        return
      }

      this.$emit('update:modelValue', value)
      this.isOpen = false
    },
    isSelected(value) {
      return this.multiple
        ? (Array.isArray(this.modelValue) && this.modelValue.includes(value))
        : value === this.modelValue
    },
    handleOutsideClick(event) {
      if (!this.$refs.root?.contains(event.target)) {
        this.isOpen = false
      }
    },
    handlePeerOpen(event) {
      if (event.detail !== this) {
        this.isOpen = false
      }
    },
  },
}
</script>
