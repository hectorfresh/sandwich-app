<template>
  <router-link :to="`/sandwich/${sandwich.id}`" class="sandwich-card">
    <div class="card-media" :style="mediaStyle">
      <img v-if="sandwich.image" :src="sandwich.image" :alt="sandwich.nom" />
      <span v-else class="card-emoji">{{ sandwich.emoji || '🥪' }}</span>
      <span v-if="!sandwich.disponible" class="badge-unavailable">Indisponible</span>
    </div>

    <div class="card-body">
      <div class="card-head">
        <h3 class="card-title">{{ sandwich.nom }}</h3>
        <span class="card-price">{{ formatPrice(sandwich.prix) }}</span>
      </div>

      <div class="card-meta">
        <span class="chip">{{ sandwich.categorie }}</span>
        <span class="rating">⭐ {{ sandwich.note }}</span>
      </div>

      <p class="card-desc">{{ sandwich.description }}</p>
    </div>
  </router-link>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  sandwich: { type: Object, required: true }
})

const mediaStyle = computed(() => ({
  background: `linear-gradient(135deg, ${props.sandwich.color || '#f4a261'}44, ${props.sandwich.color || '#f4a261'}11)`
}))

const formatPrice = (p) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(p || 0)
</script>

<style scoped>
.sandwich-card {
  display: block;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.sandwich-card:active {
  transform: scale(0.985);
  box-shadow: var(--shadow-md);
}

.card-media {
  height: 130px;
  display: grid;
  place-items: center;
  position: relative;
  overflow: hidden;
}

.card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-emoji { font-size: 56px; }

.badge-unavailable {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(217, 67, 67, 0.9);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
}

.card-body { padding: 12px 14px 14px; }

.card-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}

.card-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: var(--color-dark);
  line-height: 1.25;
}

.card-price {
  flex-shrink: 0;
  font-size: 15px;
  font-weight: 800;
  color: var(--color-primary);
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
}

.chip {
  background: var(--color-cream);
  color: var(--color-dark);
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
}

.rating { font-size: 12px; color: var(--color-text-muted); font-weight: 600; }

.card-desc {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.4;
  color: var(--color-text-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>