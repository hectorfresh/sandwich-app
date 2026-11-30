<template>
  <div class="view">
    <header class="view-header">
      <div class="header-top">
        <div>
          <p class="greeting">Bonjour 👋</p>
          <h1 class="title">La Sandwicherie</h1>
        </div>
        <div class="logo">🥪</div>
      </div>

      <div class="search">
        <span class="search-icon">🔍</span>
        <input
          v-model="search"
          type="search"
          placeholder="Rechercher un sandwich..."
        />
      </div>

      <div class="chips-scroll">
        <button
          class="chip-btn"
          :class="{ active: activeCategory === 'Tous' }"
          @click="activeCategory = 'Tous'"
        >
          Tous
        </button>
        <button
          v-for="cat in categories"
          :key="cat"
          class="chip-btn"
          :class="{ active: activeCategory === cat }"
          @click="activeCategory = cat"
        >
          {{ cat }}
        </button>
      </div>
    </header>

    <section class="list">
      <div v-if="filtered.length === 0" class="empty">
        😕 Aucun sandwich trouvé
      </div>
      <SandwichCard
        v-for="s in filtered"
        :key="s.id"
        :sandwich="s"
      />
    </section>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useSandwichStore } from '../stores/sandwichStore'
import { categories } from '../data/categories'
import SandwichCard from '../components/SandwichCard.vue'

const store = useSandwichStore()
const search = ref('')
const activeCategory = ref('Tous')

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return store.all.filter((s) => {
    const matchCat =
      activeCategory.value === 'Tous' || s.categorie === activeCategory.value
    const matchQ =
      !q ||
      s.nom.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.ingredients.some((i) => i.toLowerCase().includes(q))
    return matchCat && matchQ
  })
})
</script>