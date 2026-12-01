<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  alertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonPage,
  IonTitle,
  IonToolbar,
  toastController,
  useIonRouter
} from '@ionic/vue'
import { createOutline, heart, heartOutline, star, trashOutline } from 'ionicons/icons'
import { formatPrix } from '@/types'
import { useFavoris } from '@/composables/useFavoris'
import { useSandwiches } from '@/composables/useSandwiches'

const route = useRoute()
const ionRouter = useIonRouter()
const { getById, supprimer } = useSandwiches()
const { estFavori, basculer } = useFavoris()

const identifiant = computed(() => {
  const brut = route.params.id
  return Array.isArray(brut) ? (brut[0] ?? '') : brut
})

const sandwich = computed(() => getById(identifiant.value))
const favori = computed(() => (sandwich.value ? estFavori(sandwich.value.id) : false))

async function afficherToast(message: string, couleur: string): Promise<void> {
  const toast = await toastController.create({ message, duration: 2000, color: couleur })
  await toast.present()
}

function basculerFavori(): void {
  if (!sandwich.value) return
  const ajoute = basculer(sandwich.value.id)
  void afficherToast(
    ajoute ? 'Ajouté à vos favoris.' : 'Retiré de vos favoris.',
    'primary'
  )
}

async function confirmerSuppression(): Promise<void> {
  if (!sandwich.value) return
  const cible = sandwich.value

  const alerte = await alertController.create({
    header: 'Supprimer ce sandwich ?',
    message: `« ${cible.nom} » sera retiré de la carte.`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Supprimer', role: 'confirm', cssClass: 'bouton-danger' }
    ]
  })

  await alerte.present()
  const { role } = await alerte.onDidDismiss()
  if (role !== 'confirm') return

  supprimer(cible.id)
  await afficherToast('Sandwich supprimé.', 'success')
  await ionRouter.navigate('/tabs/carte', 'back', 'replace')
}
</script>

<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start">
          <IonBackButton default-href="/tabs/carte" text="Carte" />
        </IonButtons>
        <IonTitle>Fiche produit</IonTitle>
      </IonToolbar>
    </IonHeader>

    <IonContent v-if="sandwich">
      <div class="hero">
        <img :src="sandwich.image" :alt="sandwich.nom" />
        <span class="hero__degrade" aria-hidden="true"></span>
      </div>

      <div class="page fiche">
        <div class="fiche__haut">
          <div>
            <p class="eyebrow">{{ sandwich.categorie }}</p>
            <h1 class="page-title">{{ sandwich.nom }}</h1>
          </div>
          <button
            class="coeur"
            type="button"
            :aria-label="favori ? 'Retirer des favoris' : 'Ajouter aux favoris'"
            :aria-pressed="favori"
            @click="basculerFavori"
          >
            <IonIcon :icon="favori ? heart : heartOutline" aria-hidden="true" />
          </button>
        </div>

        <div class="meta">
          <span class="pill pill--accent tabular">
            <IonIcon :icon="star" aria-hidden="true" /> {{ sandwich.note.toFixed(1) }}
          </span>
          <span class="pill">{{ sandwich.pain }}</span>
          <span :class="sandwich.disponible ? 'pill pill--success' : 'pill pill--danger'">
            {{ sandwich.disponible ? 'Disponible' : 'Épuisé' }}
          </span>
        </div>

        <p class="prix tabular">{{ formatPrix(sandwich.prix) }}</p>

        <section class="section">
          <div class="section-head"><h2>Description</h2></div>
          <p class="description">{{ sandwich.description }}</p>
        </section>

        <section class="section">
          <div class="section-head"><h2>Ingrédients</h2></div>
          <ul class="ingredients">
            <li v-for="ingredient in sandwich.ingredients" :key="ingredient">
              {{ ingredient }}
            </li>
          </ul>
        </section>

        <div class="actions">
          <IonButton expand="block" :router-link="`/modifier/${sandwich.id}`">
            <IonIcon slot="start" :icon="createOutline" aria-hidden="true" />
            Modifier
          </IonButton>
          <button class="btn btn--danger btn--block" type="button" @click="confirmerSuppression">
            <IonIcon :icon="trashOutline" aria-hidden="true" />
            Supprimer
          </button>
        </div>
      </div>
    </IonContent>

    <IonContent v-else>
      <div class="empty-state">
        <strong>Ce sandwich n’existe plus.</strong>
        <IonButton router-link="/tabs/carte">Retour à la carte</IonButton>
      </div>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.hero {
  position: relative;
  height: 260px;
  background: var(--c-surface-2);
}

.hero img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.hero__degrade {
  position: absolute;
  inset: auto 0 0;
  height: 60px;
  background: linear-gradient(transparent, var(--c-bg));
}

.fiche {
  margin-top: -24px;
  position: relative;
  background: var(--c-bg);
  border-radius: var(--r-xl) var(--r-xl) 0 0;
  padding-top: 24px;
}

.fiche__haut {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--sp-3);
}

.fiche__haut .page-title {
  font-size: 28px;
}

.coeur {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 1px solid var(--c-border);
  background: var(--c-surface);
  color: var(--c-primary);
  font-size: 22px;
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: var(--shadow-1);
  transition: transform var(--motion), background var(--motion);
}

.coeur:active {
  transform: scale(0.92);
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
  margin-top: var(--sp-4);
}

.meta .pill {
  display: inline-flex;
  gap: 5px;
}

.pill--danger {
  background: var(--c-danger-soft);
  color: var(--c-danger);
}

.prix {
  margin: var(--sp-5) 0 0;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--c-primary);
}

.description {
  margin: 0;
  font-size: 14px;
  line-height: 1.65;
  color: var(--c-ink-soft);
}

.ingredients {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
}

.ingredients li {
  padding: 8px 12px;
  border-radius: var(--r-pill);
  border: 1px solid var(--c-border);
  background: var(--c-surface);
  font-size: 12px;
  font-weight: 700;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  margin-top: var(--sp-8);
}

.actions ion-icon,
.btn ion-icon {
  font-size: 18px;
}
</style>
