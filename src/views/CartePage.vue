<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonToolbar,
  onIonViewWillEnter,
  useIonRouter,
  type RefresherCustomEvent
} from '@ionic/vue'
import { addOutline, notificationsOutline } from 'ionicons/icons'
import SandwichCard from '@/components/SandwichCard.vue'
import { restaurerSandwiches, useSandwiches } from '@/composables/useSandwiches'
import { categories } from '@/types'
import ChampRecherche from '@/components/ChampRecherche.vue'

const ionRouter = useIonRouter()
const { tous } = useSandwiches()
const recherche = ref('')
const categorieActive = ref('Toutes')
const chargement = ref(false)

const filtres = ['Toutes', ...categories]

const visibles = computed(() => {
  const mot = recherche.value.trim().toLowerCase()
  return tous.value.filter((sandwich) => {
    const categorieOk =
      categorieActive.value === 'Toutes' || sandwich.categorie === categorieActive.value
    const rechercheOk =
      !mot ||
      sandwich.nom.toLowerCase().includes(mot) ||
      sandwich.description.toLowerCase().includes(mot) ||
      sandwich.ingredients.some((ingredient) => ingredient.toLowerCase().includes(mot))
    return categorieOk && rechercheOk
  })
})

// Ionic garde les pages en cache : onMounted ne se relancerait pas à chaque visite.
onIonViewWillEnter(async () => {
  chargement.value = true
  await restaurerSandwiches()
  chargement.value = false
})

async function rafraichir(evenement: RefresherCustomEvent): Promise<void> {
  await restaurerSandwiches()
  evenement.target.complete()
}
</script>

<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <span class="marque-header">La Sandwicherie</span>
        <button
          type="button"
          class="cloche"
          slot="end"
          aria-label="Voir les notifications"
          @click="ionRouter.navigate('/tabs/carte/notifications', 'forward')"
        >
          <IonIcon :icon="notificationsOutline" aria-hidden="true" />
        </button>
      </IonToolbar>
    </IonHeader>

    <IonContent>
      <IonRefresher slot="fixed" @ion-refresh="rafraichir">
        <IonRefresherContent />
      </IonRefresher>

      <div class="page">
        <p class="eyebrow">Carte du jour</p>
        <h1 class="page-title">De bonnes choses,<br />entre deux pains.</h1>
        <p class="page-subtitle">
          Des sandwichs préparés à la commande, du classique au plus gourmand.
        </p>

        <div class="recherche">
          <ChampRecherche
            v-model="recherche"
            label="Rechercher un sandwich"
            placeholder="Rechercher un sandwich…"
          />
        </div>

        <IonSegment v-model="categorieActive" scrollable class="filtres">
          <IonSegmentButton
            v-for="filtre in filtres"
            :key="filtre"
            :value="filtre"
          >
            {{ filtre }}
          </IonSegmentButton>
        </IonSegment>

        <section class="section">
          <div class="section-head">
            <h2>Notre sélection</h2>
            <span class="tabular">{{ visibles.length }} sandwich{{ visibles.length > 1 ? 's' : '' }}</span>
          </div>

          <div v-if="chargement" class="etat">
            <IonSpinner name="dots" color="primary" />
            <span>Chargement de la carte…</span>
          </div>

          <div v-else-if="visibles.length === 0" class="empty-state surface">
            <strong>Aucun sandwich trouvé</strong>
            <p>Essayez un autre mot ou changez de catégorie.</p>
          </div>

          <div v-else class="grille">
            <SandwichCard v-for="sandwich in visibles" :key="sandwich.id" :sandwich="sandwich" />
          </div>
        </section>
      </div>

      <IonFab slot="fixed" vertical="bottom" horizontal="end">
        <IonFabButton router-link="/nouveau" aria-label="Ajouter un sandwich">
          <IonIcon :icon="addOutline" aria-hidden="true" />
        </IonFabButton>
      </IonFab>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.marque-header {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.recherche {
  margin-top: var(--sp-6);
}

.cloche {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  margin: 0;
  padding: 0;
  border: 1px solid var(--c-border);
  border-radius: var(--r-md);
  background: var(--c-surface);
  color: var(--c-ink);
  font-size: 20px;
  cursor: pointer;
  box-shadow: var(--shadow-1);
  transition: background var(--motion);
}

.cloche:hover {
  background: var(--c-surface-2);
}

.filtres {
  margin-top: var(--sp-3);
}

.grille {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sp-3);
}

.etat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-3);
  padding: 56px 0;
  color: var(--c-ink-soft);
  font-size: 13px;
}

@media (min-width: 480px) {
  .grille {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
