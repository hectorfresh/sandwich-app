import { computed, ref } from 'vue'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User
} from 'firebase/auth'
import { auth, firebaseActif } from '@/services/firebase'
import { ecrire, lire } from '@/services/stockage'

const utilisateur = ref<User | null>(null)
const sessionDemo = ref(false)
const chargement = ref(true)
export const sessionPret = ref(false)

export const connecte = computed(() => utilisateur.value !== null || sessionDemo.value)
const identifiant = computed(
  () => utilisateur.value?.email ?? (sessionDemo.value ? 'Invité' : '')
)

export async function restaurerSession(): Promise<void> {
  sessionDemo.value = await lire('sessionDemo', false, (v): v is boolean => typeof v === 'boolean')
  if (!auth) {
    chargement.value = false
    sessionPret.value = true
    return
  }
  onAuthStateChanged(auth, (u) => {
    utilisateur.value = u
    chargement.value = false
    sessionPret.value = true
  })
}

function messageErreur(e: unknown): string {
  if (e instanceof Error) return e.message
  return 'Une erreur est survenue.'
}

export function useAuth() {
  async function connecter(email: string, motDePasse: string): Promise<void> {
    if (!email.trim() || !motDePasse) throw new Error('Renseignez un e-mail et un mot de passe.')
    if (auth) {
      await signInWithEmailAndPassword(auth, email.trim(), motDePasse)
      return
    }
    sessionDemo.value = true
    await ecrire('sessionDemo', true)
  }

  async function inscrire(email: string, motDePasse: string): Promise<void> {
    if (!email.trim() || motDePasse.length < 6)
      throw new Error('Le mot de passe doit contenir au moins 6 caractères.')
    if (auth) {
      await createUserWithEmailAndPassword(auth, email.trim(), motDePasse)
      return
    }
    sessionDemo.value = true
    await ecrire('sessionDemo', true)
  }

  async function deconnecter(): Promise<void> {
    if (auth) await signOut(auth)
    sessionDemo.value = false
    await ecrire('sessionDemo', false)
  }

  return {
    utilisateur,
    connecte,
    identifiant,
    chargement,
    firebaseActif,
    connecter,
    inscrire,
    deconnecter,
    messageErreur
  }
}
