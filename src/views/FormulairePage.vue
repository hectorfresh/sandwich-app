<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToggle,
  IonToolbar,
  onIonViewWillEnter,
  toastController,
  useIonRouter
} from '@ionic/vue'
import ImageUpload from '@/components/ImageUpload.vue'
import { useSandwiches } from '@/composables/useSandwiches'
import { categories, pains, type Categorie, type NouveauSandwich } from '@/types'

const props = defineProps<{ id?: string }>()
const ionRouter = useIonRouter()
const { getById, ajouter, modifier } = useSandwiches()

const estModification = computed(() => props.id !== undefined)
const erreurs = ref<{ nom?: string; prix?: string }>({})

const formulaire = reactive({
  nom: '',
  categorie: 'Classique' as Categorie,
  pain: 'Baguette',
  prix: 4.5 as number | string,
  description: '',
  ingredientsTexte: '',
  note: 4.5 as number | string,
  disponible: true,
  image: ''
})

const ingredients = computed(() =>
  formulaire.ingredientsTexte
    .split(',')
    .map((i) => i.trim())
    .filter(Boolean)
)

onIonViewWillEnter(() => {
  erreurs.value = {}
  if (!estModification.value || !props.id) return

  const sandwich = getById(props.id)
  if (!sandwich) {
    void ionRouter.navigate('/tabs/carte', 'back', 'replace')
    return
  }

  Object.assign(formulaire, {
    nom: sandwich.nom,
    categorie: sandwich.categorie,
    pain: sandwich.pain,
    prix: sandwich.prix,
    description: sandwich.description,
    ingredientsTexte: sandwich.ingredients.join(', '),
    note: sandwich.note,
    disponible: sandwich.disponible,
    image: sandwich.image
  })
})

function valider(): boolean {
  const releves: { nom?: string; prix?: string } = {}
  const prix = Number(formulaire.prix)

  if (!formulaire.nom.trim()) releves.nom = 'Le nom est obligatoire.'
  if (formulaire.prix === '' || !Number.isFinite(prix) || prix <= 0)
    releves.prix = 'Indiquez un prix supérieur à zéro.'

  erreurs.value = releves
  return !releves.nom && !releves.prix
}

async function enregistrer(): Promise<void> {
  if (!valider()) return

  const donnees: NouveauSandwich = {
    nom: formulaire.nom.trim(),
    categorie: formulaire.categorie,
    pain: formulaire.pain.trim() || 'Baguette',
    prix: Number(formulaire.prix),
    description: formulaire.description.trim(),
    ingredients: ingredients.value,
    image: formulaire.image,
    note: Number(formulaire.note) || 4.5,
    disponible: formulaire.disponible
  }

  let destination = '/tabs/carte'
  if (estModification.value && props.id) {
    modifier(props.id, donnees)
    destination = `/tabs/carte/${props.id}`
  } else {
    destination = `/tabs/carte/${ajouter(donnees)}`
  }

  const toast = await toastController.create({
    message: estModification.value ? 'Sandwich mis à jour.' : 'Sandwich ajouté à la carte.',
    duration: 2000,
    color: 'success'
  })
  await toast.present()
  await ionRouter.navigate(destination, 'forward', 'replace')
}
</script>

<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start">
          <IonBackButton default-href="/tabs/carte" text="Carte" />
        </IonButtons>
        <IonTitle>{{ estModification ? 'Modifier' : 'Nouveau sandwich' }}</IonTitle>
      </IonToolbar>
    </IonHeader>

    <IonContent>
      <form class="page formulaire" @submit.prevent="enregistrer">
        <p class="eyebrow">La carte</p>
        <h1 class="page-title">
          {{ estModification ? 'Modifier ce sandwich.' : 'Ajouter un sandwich.' }}
        </h1>
        <p class="page-subtitle">
          Renseignez les informations et ajoutez une photo pour le rendre irrésistible.
        </p>

        <div class="section champ">
          <label class="field-label">Photo</label>
          <ImageUpload v-model="formulaire.image" />
        </div>

        <div class="section champ">
          <label class="field-label" for="nom">Nom du sandwich *</label>
          <IonInput
            id="nom"
            v-model="formulaire.nom"
            label-placement="floating"
            fill="outline"
            placeholder="Ex. Le Classique Jambon-Beurre"
            :class="{ 'ion-invalid ion-touched': erreurs.nom }"
            :error-text="erreurs.nom"
          />
        </div>

        <div class="grid-2">
          <div class="champ">
            <label class="field-label">Catégorie</label>
            <IonSelect
              v-model="formulaire.categorie"
              label-placement="floating"
              fill="outline"
              interface="popover"
            >
              <IonSelectOption v-for="categorie in categories" :key="categorie" :value="categorie">
                {{ categorie }}
              </IonSelectOption>
            </IonSelect>
          </div>

          <div class="champ">
            <label class="field-label">Pain</label>
            <IonSelect
              v-model="formulaire.pain"
              label-placement="floating"
              fill="outline"
              interface="popover"
            >
              <IonSelectOption v-for="pain in pains" :key="pain" :value="pain">
                {{ pain }}
              </IonSelectOption>
            </IonSelect>
          </div>
        </div>

        <div class="grid-2">
          <div class="champ">
            <label class="field-label" for="prix">Prix (€) *</label>
            <IonInput
              id="prix"
              v-model="formulaire.prix"
              type="number"
              min="0"
              step="0.1"
              label-placement="floating"
              fill="outline"
              :class="{ 'ion-invalid ion-touched': erreurs.prix }"
              :error-text="erreurs.prix"
            />
          </div>

          <div class="champ">
            <label class="field-label" for="note">Note (0-5)</label>
            <IonInput
              id="note"
              v-model="formulaire.note"
              type="number"
              min="0"
              max="5"
              step="0.1"
              label-placement="floating"
              fill="outline"
            />
          </div>
        </div>

        <div class="champ">
          <label class="field-label" for="description">Description</label>
          <IonTextarea
            id="description"
            v-model="formulaire.description"
            label-placement="floating"
            fill="outline"
            :rows="3"
            placeholder="Décrivez votre sandwich…"
          />
        </div>

        <div class="champ">
          <label class="field-label" for="ingredients">Ingrédients (séparés par des virgules)</label>
          <IonInput
            id="ingredients"
            v-model="formulaire.ingredientsTexte"
            label-placement="floating"
            fill="outline"
            placeholder="Jambon, Beurre, Cornichons"
          />
          <div v-if="ingredients.length" class="apercu-ingredients">
            <span v-for="ingredient in ingredients" :key="ingredient" class="pill">
              {{ ingredient }}
            </span>
          </div>
        </div>

        <div class="champ_interrupteur surface">
          <div>
            <strong>Disponible</strong>
            <span class="field-hint">Le sandwich apparaîtra comme disponible.</span>
          </div>
          <IonToggle v-model="formulaire.disponible" aria-label="Sandwich disponible" />
        </div>

        <div class="actions">
          <button class="btn btn--block" type="submit">
            {{ estModification ? 'Enregistrer' : 'Créer le sandwich' }}
          </button>
        </div>
      </form>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.formulaire {
  padding-top: var(--sp-4);
}

.champ {
  margin-top: var(--sp-5);
}

.section.champ {
  margin-top: var(--sp-6);
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--sp-3);
  margin-top: var(--sp-5);
}

.apercu-ingredients {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: var(--sp-2);
}

.champ_interrupteur {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  margin-top: var(--sp-5);
  padding: var(--sp-4);
}

.champ_interrupteur strong {
  font-size: 14px;
  font-weight: 800;
}

.actions {
  margin-top: var(--sp-8);
}
</style>
