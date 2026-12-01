<script setup lang="ts">
import { IonCard, IonCardContent, IonIcon } from '@ionic/vue'
import { star } from 'ionicons/icons'
import { formatPrix, type Sandwich } from '@/types'

withDefaults(defineProps<{ sandwich: Sandwich; origine?: 'carte' | 'favoris' }>(), {
  origine: 'carte'
})
</script>

<template>
  <IonCard
    button
    class="carte"
    :router-link="`/tabs/carte/${sandwich.id}?depuis=${origine}`"
  >
    <div class="media">
      <img :src="sandwich.image" :alt="sandwich.nom" loading="lazy" />
      <span v-if="!sandwich.disponible" class="media__epuise">Épuisé</span>
    </div>

    <IonCardContent class="corps">
      <div class="corps__haut">
        <span class="pill pill--accent">{{ sandwich.categorie }}</span>
        <span class="note tabular">
          <IonIcon :icon="star" aria-hidden="true" />
          {{ sandwich.note.toFixed(1) }}
        </span>
      </div>
      <h3 class="corps__titre">{{ sandwich.nom }}</h3>
      <p class="corps__prix tabular">{{ formatPrix(sandwich.prix) }}</p>
    </IonCardContent>
  </IonCard>
</template>

<style scoped>
.carte {
  margin: 0;
  border: 1px solid var(--c-border);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-1);
  overflow: hidden;
  transition: box-shadow var(--motion), transform var(--motion);
}

.carte:active {
  transform: scale(0.985);
  box-shadow: var(--shadow-2);
}

.media {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--c-surface-2);
}

.media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.media__epuise {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 4px 10px;
  border-radius: var(--r-xs);
  background: var(--c-danger);
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.corps {
  padding: 14px !important;
}

.corps__haut {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
}

.note {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  font-weight: 800;
  color: var(--c-ink-soft);
}

.note ion-icon {
  font-size: 13px;
  color: var(--c-warning);
}

.corps__titre {
  margin: 12px 0 0;
  font-size: 15px;
  font-weight: 800;
  line-height: 1.25;
  letter-spacing: -0.02em;
  color: var(--c-ink);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 38px;
}

.corps__prix {
  margin: 10px 0 0;
  font-size: 15px;
  font-weight: 800;
  color: var(--c-primary);
}
</style>
