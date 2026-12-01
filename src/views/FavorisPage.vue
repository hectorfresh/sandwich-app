<script setup lang="ts">
import { computed } from 'vue'
import { IonContent, IonIcon, IonPage } from '@ionic/vue'
import { heartOutline } from 'ionicons/icons'
import SandwichCard from '@/components/SandwichCard.vue'
import { useFavoris } from '@/composables/useFavoris'
import { useSandwiches } from '@/composables/useSandwiches'

const { tous } = useSandwiches()
const { estFavori } = useFavoris()

const favoris = computed(() => tous.value.filter((s) => estFavori(s.id)))
</script>

<template>
  <IonPage>
    <IonContent>
      <div class="page">
        <p class="eyebrow">Votre sélection</p>
        <h1 class="page-title">Vos favoris.</h1>
        <p class="page-subtitle">
          Les sandwichs que vous avez gardés sous la main, prêts à être retrouvés.
        </p>

        <section class="section">
          <div class="section-head">
            <h2>Gardés de côté</h2>
            <span class="tabular">{{ favoris.length }}</span>
          </div>

          <div v-if="favoris.length === 0" class="empty-state surface">
            <IonIcon :icon="heartOutline" class="vide__icone" aria-hidden="true" />
            <strong>Pas encore de favori</strong>
            <p>Ouvrez un sandwich et touchez le cœur pour l’ajouter ici.</p>
          </div>

          <div v-else class="grille">
            <SandwichCard
              v-for="sandwich in favoris"
              :key="sandwich.id"
              :sandwich="sandwich"
              origine="favoris"
            />
          </div>
        </section>
      </div>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.vide__icone {
  font-size: 34px;
  color: var(--c-primary);
}

.grille {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sp-3);
}

@media (min-width: 480px) {
  .grille {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
