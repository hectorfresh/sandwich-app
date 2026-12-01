<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  IonContent,
  IonIcon,
  IonInput,
  IonPage,
  useIonRouter,
  onIonViewWillEnter
} from '@ionic/vue'
import { informationCircleOutline, restaurantOutline } from 'ionicons/icons'
import { useAuth } from '@/composables/useAuth'

const ionRouter = useIonRouter()
const { connecte, firebaseActif, connecter, inscrire, messageErreur } = useAuth()

const mode = ref<'connexion' | 'inscription'>('connexion')
const formulaire = reactive({ email: '', motDePasse: '' })
const erreur = ref('')
const enCours = ref(false)

const titre = computed(() =>
  mode.value === 'connexion' ? 'Bon retour parmi nous.' : 'Créez votre compte.'
)

function traduireErreur(e: unknown): string {
  const code =
    typeof e === 'object' && e !== null && 'code' in e ? String(e.code) : ''
  const correspondances: Record<string, string> = {
    'auth/invalid-email': 'Cette adresse e-mail n’est pas valide.',
    'auth/user-not-found': 'Aucun compte ne correspond à cette adresse.',
    'auth/wrong-password': 'Mot de passe incorrect.',
    'auth/email-already-in-use': 'Cette adresse e-mail est déjà utilisée.',
    'auth/weak-password': 'Le mot de passe est trop faible.',
    'auth/invalid-credential': 'Identifiants incorrects.'
  }
  return correspondances[code] ?? messageErreur(e)
}

onIonViewWillEnter(() => {
  if (connecte.value) ionRouter.navigate('/tabs/carte', 'forward', 'replace')
})

async function soumettre(): Promise<void> {
  erreur.value = ''
  enCours.value = true
  try {
    if (mode.value === 'connexion') {
      await connecter(formulaire.email, formulaire.motDePasse)
    } else {
      await inscrire(formulaire.email, formulaire.motDePasse)
    }
    await ionRouter.navigate('/tabs/carte', 'forward', 'replace')
  } catch (e) {
    erreur.value = traduireErreur(e)
  } finally {
    enCours.value = false
  }
}

function changerMode(): void {
  mode.value = mode.value === 'connexion' ? 'inscription' : 'connexion'
  erreur.value = ''
}
</script>

<template>
  <IonPage class="connexion">
    <IonContent class="connexion__contenu" :scroll-events="true">
      <div class="connexion__interieur">
        <div class="bandeau">
          <div class="marque">
            <span class="marque__symbole"><IonIcon :icon="restaurantOutline" aria-hidden="true" /></span>
            <span class="marque__nom">La Sandwicherie</span>
          </div>
        </div>

        <div class="connexion__titre">
          <p class="eyebrow">Votre sandwich, votre façon</p>
          <h1>{{ titre }}</h1>
          <p class="page-subtitle">
            Retrouvez la carte du jour, gardez vos favoris et commandez en quelques gestes.
          </p>
        </div>

        <form class="formulaire" @submit.prevent="soumettre">
          <div>
            <label class="field-label" for="email">Adresse e-mail</label>
            <IonInput
              id="email"
              v-model="formulaire.email"
              type="email"
              label-placement="floating"
              fill="outline"
              placeholder="vous@exemple.fr"
              autocomplete="email"
              :error-text="erreur && formulaire.email === '' ? 'Renseignez votre e-mail.' : undefined"
            />
          </div>

          <div>
            <label class="field-label" for="mot-de-passe">Mot de passe</label>
            <IonInput
              id="mot-de-passe"
              v-model="formulaire.motDePasse"
              type="password"
              label-placement="floating"
              fill="outline"
              placeholder="Au moins 6 caractères"
              autocomplete="current-password"
            />
          </div>

          <span v-if="erreur" class="field-error" role="alert">{{ erreur }}</span>

          <button class="btn btn--block" type="submit" :disabled="enCours">
            {{ enCours ? 'Patientez…' : mode === 'connexion' ? 'Se connecter' : 'Créer mon compte' }}
          </button>
        </form>

        <button class="connexion__lien" type="button" @click="changerMode">
          {{ mode === 'connexion' ? 'Pas encore de compte ? Inscrivez-vous' : 'Déjà inscrit ? Connectez-vous' }}
        </button>

        <div class="separateur"><span>ou continuer avec</span></div>

        <div class="sociaux">
          <button type="button" class="btn btn--ghost social" @click="erreur = 'Connexion bientôt disponible.'">
            Google
          </button>
          <button type="button" class="btn btn--ghost social" @click="erreur = 'Connexion bientôt disponible.'">
            Facebook
          </button>
        </div>

        <div v-if="!firebaseActif" class="avis">
          <IonIcon :icon="informationCircleOutline" aria-hidden="true" />
          <span>
            Mode démonstration : renseignez les variables <code>VITE_FIREBASE_*</code> dans
            <code>.env</code> pour activer l’authentification Firebase.
          </span>
        </div>
      </div>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.connexion {
  --background: var(--c-bg);
}

.connexion__contenu {
  --background: transparent;
}

.connexion__interieur {
  position: relative;
  padding: 0 24px 40px;
}

.bandeau {
  margin: 0 -24px;
  padding: calc(env(safe-area-inset-top, 0px) + 28px) 24px 28px;
  background: var(--c-primary);
  border-radius: 0 0 var(--r-xl) var(--r-xl);
}

.marque {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #fff;
}

.marque__symbole {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.18);
  font-size: 20px;
}

.marque__nom {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.formulaire {
  margin-top: 32px;
  padding: 24px 20px;
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--r-xl);
  box-shadow: var(--shadow-2);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.connexion__titre {
  margin-top: 48px;
}

.connexion__titre h1 {
  margin: 0;
  font-size: 32px;
  line-height: 1.1;
  font-weight: 800;
  letter-spacing: -0.045em;
  color: var(--c-ink);
}

.connexion__lien {
  display: block;
  margin: 20px auto 0;
  padding: 8px;
  border: 0;
  background: transparent;
  color: var(--c-primary);
  font-family: var(--font);
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
}

.separateur {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 28px 0 20px;
  color: var(--c-ink-soft);
  font-size: 12px;
}

.separateur::before,
.separateur::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--c-border);
}

.sociaux {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.social {
  min-height: 46px;
}

.avis {
  display: flex;
  gap: 8px;
  margin-top: 28px;
  padding: 12px;
  border-radius: var(--r-md);
  background: var(--c-surface-2);
  color: var(--c-ink-soft);
  font-size: 12px;
  line-height: 1.5;
}

.avis ion-icon {
  flex-shrink: 0;
  font-size: 16px;
  color: var(--c-primary);
}

.avis code {
  font-size: 11px;
  font-weight: 700;
}
</style>
