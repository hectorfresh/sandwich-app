<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  IonContent,
  IonInput,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonToggle,
  onIonViewWillEnter,
  toastController
} from '@ionic/vue'
import EnTeteRetour from '@/components/EnTeteRetour.vue'
import ImageUpload from '@/components/ImageUpload.vue'
import { useSandwiches } from '@/composables/useSandwiches'
import { firebaseActif, telechargerImage } from '@/services/firebase'
import { categories, pains, type Categorie, type NouveauSandwich } from '@/types'

const props = defineProps<{ id?: string }>()
const { getById, ajouter, modifier } = useSandwiches()

const estModification = computed(() => props.id !== undefined)
const retour = computed(() => (props.id ? `/tabs/carte/${props.id}` : '/tabs/carte'))
const libelleRetour = computed(() => (props.id ? 'la fiche' : 'la carte'))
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
    window.location.replace('/tabs/carte')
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

  let imageUrl = formulaire.image
  if (firebaseActif && imageUrl.startsWith('data:')) {
    try {
      imageUrl = await telechargerImage(imageUrl)
    } catch (e) {
      console.warn('Téléversement Storage échoué, conservation en base64 :', e)
    }
  }

  const donnees: NouveauSandwich = {
    nom: formulaire.nom.trim(),
    categorie: formulaire.categorie,
    pain: formulaire.pain.trim() || 'Baguette',
    prix: Number(formulaire.prix),
    description: formulaire.description.trim(),
    ingredients: ingredients.value,
    image: imageUrl,
    note: Number(formulaire.note) || 4.5,
    disponible: formulaire.disponible
  }

  let destination = '/tabs/carte'
  if (estModification.value && props.id) {
    await modifier(props.id, donnees)
    destination = `/tabs/carte/${props.id}`
  } else {
    destination = `/tabs/carte/${await ajouter(donnees)}`
  }

  const toast = await toastController.create({
    message: estModification.value ? 'Sandwich mis à jour.' : 'Sandwich ajouté à la carte.',
    duration: 2000,
    color: 'success'
  })
  await toast.present()
  window.location.replace(destination)
}
</script>

<template>
  <IonPage>
    <EnTeteRetour
      :titre="estModification ? 'Modifier' : 'Nouveau sandwich'"
      :retour="retour"
      :libelle-retour="libelleRetour"
    />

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
          <IonInput
            id="nom"
            v-model="formulaire.nom"
            label="Nom du sandwich *"
            label-placement="stacked"
            fill="outline"
            placeholder="Ex. Le Classique Jambon-Beurre"
            :class="{ 'ion-invalid ion-touched': erreurs.nom }"
            :error-text="erreurs.nom"
          />
        </div>

        <div class="grid-2">
          <IonSelect
            v-model="formulaire.categorie"
            label="Catégorie"
            label-placement="stacked"
            fill="outline"
            interface="popover"
          >
            <IonSelectOption v-for="categorie in categories" :key="categorie" :value="categorie">
              {{ categorie }}
            </IonSelectOption>
          </IonSelect>

          <IonSelect
            v-model="formulaire.pain"
            label="Pain"
            label-placement="stacked"
            fill="outline"
            interface="popover"
          >
            <IonSelectOption v-for="pain in pains" :key="pain" :value="pain">
              {{ pain }}
            </IonSelectOption>
          </IonSelect>
        </div>

        <div class="grid-2">
          <IonInput
            id="prix"
            v-model="formulaire.prix"
            type="number"
            min="0"
            step="0.1"
            label="Prix (€) *"
            label-placement="stacked"
            fill="outline"
            :class="{ 'ion-invalid ion-touched': erreurs.prix }"
            :error-text="erreurs.prix"
          />

          <IonInput
            id="note"
            v-model="formulaire.note"
            type="number"
            min="0"
            max="5"
            step="0.1"
            label="Note (0-5)"
            label-placement="stacked"
            fill="outline"
          />
        </div>

        <div class="champ">
          <IonTextarea
            id="description"
            v-model="formulaire.description"
            label="Description"
            label-placement="stacked"
            fill="outline"
            :rows="3"
            placeholder="Décrivez votre sandwich…"
          />
        </div>

        <div class="champ">
          <IonInput
            id="ingredients"
            v-model="formulaire.ingredientsTexte"
            label="Ingrédients (séparés par des virgules)"
            label-placement="stacked"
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
  /* Rayon unique pour tous les champs du formulaire */
  --form-radius: 12px;
}

/* Uniformise les champs Ionic en fill="outline" */
.formulaire ion-input,
.formulaire ion-select,
.formulaire ion-textarea {
  --border-radius: var(--form-radius);
}

/* Aligne le bouton principal sur le même rayon */
.actions :deep(.btn) {
  border-radius: var(--form-radius);
}

.champ {
  margin-top: var(--sp-5);
}

.section.champ {
  margin-top: var(--sp-5);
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

.champ_interrupteur.surface {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  margin-top: var(--sp-5);
  padding: var(--sp-4);
  border-radius: var(--form-radius);
}

.champ_interrupteur strong {
  font-size: 14px;
  font-weight: 800;
}

.actions {
  margin-top: var(--sp-8);
}
</style>