<template>
  <div class="catalog-cards">
    <RouterLink
      v-for="category in categories"
      :key="category.key"
      :to="`/catalog/${category.key}`"
      class="catalog-card"
    >
      <span class="catalog-card__badge">{{ category.count }}</span>
      <div class="catalog-card__body">
        <h3>{{ category.title }}</h3>
        <p>{{ category.description }}</p>
      </div>
      <span class="material-symbols-rounded catalog-card__icon">{{ category.icon }}</span>
    </RouterLink>
  </div>
</template>

<script>
import { RouterLink } from 'vue-router'
import { CATEGORY_CONFIG, getCategoryItems } from '../../catalog/config'

export default {
  name: 'CatalogOverview',
  components: {
    RouterLink,
  },
  props: {
    users: { type: Array, default: () => [] },
    groups: { type: Array, required: true },
    teachers: { type: Array, required: true },
    rooms: { type: Array, required: true },
    disciplines: { type: Array, required: true },
  },
  computed: {
    categories() {
      return Object.entries(CATEGORY_CONFIG).map(([key, config]) => ({
        key,
        title: config.title,
        description: config.description,
        icon: config.icon,
        count: getCategoryItems(key, this).length,
      }))
    },
  },
}
</script>
