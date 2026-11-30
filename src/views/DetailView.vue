<template>
  <div class="view" v-if="sandwich">
    <div class="hero" :style="heroStyle">
      <button class="back-btn" @click="$router.back()" aria-label="Retour">←</button>
      <img v-if="sandwich.image" :src="sandwich.image" :alt="sandwich.nom" />
      <span v-else class="hero-emoji">{{ sandwich.emoji || '🥪' }}</span>
    </div>

    <div class="content">
      <div class="headline">
        <h1>{{ sandwich.nom }}</h1>
        <span class="price">{{ formatPrice(sandwich.prix) }}</span>
      </div>

      <div class="meta-row">
        <span class="chip">{{ sandwich.categorie }}</span>
        <span class="chip chip--soft">🥖 {{ sandwich.pain }}</span>
        <span class="rating">⭐ {{ sandwich.note }}</span>
        <span
          class="badge"
          :class="sandwich.disponible ? 'badge--ok' : 'badge--off'"
        >
          {{ sandwich.disponible ? 'Disponible' : 'Indisponible' }}
        </span>
      </div>

      <section class="block">
        <h2>Description</h2>
        <p>{{ sandwich.description }}</p>
      </section>

      <section class="block">
        <h2>Ingrédients</h2>
        <ul class="ingredients">
          <li v-for="ing in sandwich.ingredients" :key="ing">{{ ing }}</li>
        </ul>
      </section>

      <div class="actions">
        <router-link :to="`/edit/${sandwich.id}`" class="btn btn-primary">
          ✏️ Modifier
        </router-link>
        <button class="btn btn-danger" @click="confirmDelete">
          🗑️ Supprimer
        </button>
      </div>
    </div>
  </div>

  <div v-else class="view empty-state">
    <p>😕 Sandwich introuvable</p>
    <router-link to="/" class="btn btn-primary">Retour à la liste</router-link>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSandwichStore } from '../stores/sandwichStore'

const route = useRoute()
const router = useRouter()
const store = useSandwichStore()

const sandwich = computed(() => store.getById(route.params.id))

const heroStyle = computed(() => ({
  background: `linear-gradient(135deg, ${sandwich.value?.color || '#f4a261'}, ${sandwich.value?.color || '#f4a261'}88)`
}))

const formatPrice = (p) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(p || 0)

function confirmDelete() {
  if (confirm(`Supprimer « ${sandwich.value.nom} » ?`)) {
    store.remove(sandwich.value.id)
    router.replace('/')
  }
}
</script>

<style scoped>
.hero {
  height: 240px;
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
}
.hero img { width: 100%; height: 100%; object-fit: cover; }
.hero-emoji { font-size: 110px; }

.back-btn {
  position: absolute;
  top: calc(16px + var(--safe-top));
  left: 16px;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  font-size: 20px;
  font-weight: 700;
  color: var(--color-dark);
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  z-index: 2;
}

.content {
  padding: 20px;
  background: var(--color-bg);
  border-radius: 22px 22px 0 0;
  margin-top: -22px;
  position: relative;
}

.headline {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.headline h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  color: var(--color-dark);
  letter-spacing: -0.4px;
  line-height: 1.2;
}
.price {
  font-size: 22px;
  font-weight: 800;
  color: var(--color-primary);
  white-space: nowrap;
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
  align-items: center;
}

.chip {
  background: var(--color-dark);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: 999px;
}
.chip--soft {
  background: var(--color-cream);
  color: var(--color-dark);
}

.rating { font-size: 13px; font-weight: 700; color: var(--color-text-muted); }

.badge {
  font-size: 12px;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: 999px;
}
.badge--ok { background: rgba(42, 157, 143, 0.15); color: var(--color-accent); }
.badge--off { background: rgba(217, 67, 67, 0.12); color: var(--color-danger); }

.block { margin-top: 24px; }
.block h2 {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 800;
  color: var(--color-dark);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.block p {
  margin: 0;
  font-size: 15px;
  line-height: 1.55;
  color: var(--color-text);
}

.ingredients {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ingredients li {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-dark);
}

.actions {
  margin-top: 32px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: center;
  padding: 80px 24px;
  text-align: center;
}
</style>