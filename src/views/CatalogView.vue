<template>
  <main class="catalog-layout">
    <section class="panel panel--wide catalog-route">
      <div class="catalog-route__head">
        <div>
          <p class="catalog-route__eyebrow">Каталоги данных</p>
          <h2>{{ pageTitle }}</h2>
          <p class="catalog-route__lead">{{ pageLead }}</p>
        </div>
        <div class="catalog-route__actions">
          <RouterLink v-if="isEntityRoute" to="/catalog" class="ghost">
            <span class="material-symbols-rounded">arrow_back</span>
            Все категории
          </RouterLink>
          <RouterLink v-else to="/" class="ghost">
            <span class="material-symbols-rounded">grid_view</span>
            К расписанию
          </RouterLink>
          <button
            v-if="isEntityRoute"
            type="button"
            class="primary"
            :disabled="!canEdit || isSaving"
            @click="openCreate"
          >
            <span class="material-symbols-rounded">add</span>
            Создать
          </button>
        </div>
      </div>

      <RouterView v-slot="{ Component, route }">
        <transition name="catalog-swap" mode="out-in">
          <component
            :is="Component"
            :key="route.fullPath"
            :category="activeCategory"
            :users="users"
            :groups="groups"
            :teachers="teachers"
            :rooms="rooms"
            :disciplines="disciplines"
            :can-edit="canEdit"
            :is-saving="isSaving"
            :deleting-id="deletingId"
            :open-create-signal="openCreateSignal"
            :save-version="saveVersion"
            @create-entity="$emit('create-entity', $event)"
            @update-entity="$emit('update-entity', $event)"
            @delete-entity="$emit('delete-entity', $event)"
          />
        </transition>
      </RouterView>
    </section>
  </main>
</template>

<script>
import { RouterLink, RouterView } from 'vue-router'
import { getCategoryConfig } from '../catalog/config'

export default {
  name: 'CatalogView',
  components: {
    RouterLink,
    RouterView,
  },
  props: {
    users: { type: Array, default: () => [] },
    groups: { type: Array, required: true },
    teachers: { type: Array, required: true },
    rooms: { type: Array, required: true },
    disciplines: { type: Array, required: true },
    canEdit: { type: Boolean, default: false },
    isSaving: { type: Boolean, default: false },
    deletingId: { type: Number, default: null },
    saveVersion: { type: Number, default: 0 },
  },
  emits: ['create-entity', 'update-entity', 'delete-entity'],
  data() {
    return {
      openCreateSignal: 0,
    }
  },
  computed: {
    activeCategory() {
      const category = String(this.$route.params.entity || '')
      return getCategoryConfig(category) ? category : ''
    },
    isEntityRoute() {
      return Boolean(this.activeCategory)
    },
    pageTitle() {
      return this.isEntityRoute ? getCategoryConfig(this.activeCategory)?.title : 'Редактирование данных'
    },
    pageLead() {
      if (this.isEntityRoute) {
        return `Управляйте сущностью "${getCategoryConfig(this.activeCategory)?.title}": создавайте новые записи и удаляйте ненужные.`
      }

      return 'Выберите категорию, чтобы перейти к таблице сущностей и управлению списком.'
    },
  },
  methods: {
    openCreate() {
      this.openCreateSignal += 1
    },
  },
}
</script>
