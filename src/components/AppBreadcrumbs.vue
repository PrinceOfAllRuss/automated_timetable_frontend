<template>
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <RouterLink
      v-for="(item, index) in items"
      :key="item.to || `${item.label}-${index}`"
      :to="item.to || '#'"
      class="breadcrumbs__item"
      :class="{ 'breadcrumbs__item--current': index === items.length - 1 }"
    >
      <span>{{ item.label }}</span>
      <span v-if="index < items.length - 1" class="material-symbols-rounded breadcrumbs__separator">
        chevron_right
      </span>
    </RouterLink>
  </nav>
</template>

<script>
import { RouterLink } from 'vue-router'

export default {
  name: 'AppBreadcrumbs',
  components: {
    RouterLink,
  },
  props: {
    items: {
      type: Array,
      default: () => [],
    },
  },
}
</script>
