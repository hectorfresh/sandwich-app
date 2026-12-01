import { computed, ref, watch } from 'vue'
import { sandwichesInitiales } from '@/data/sandwiches'
import { base, firebaseActif } from '@/services/firebase'
import { ecrire, lire } from '@/services/stockage'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  type Unsubscribe
} from 'firebase/firestore'
import {
  estListeSandwiches,
  estSandwich,
  type NouveauSandwich,
  type Sandwich
} from '@/types'

// État déclaré hors de la fonction : une seule instance partagée par toutes les pages.
const sandwiches = ref<Sandwich[]>([...sandwichesInitiales])
const pret = ref(false)

let desabonner: Unsubscribe | null = null

const COLLECTION = 'sandwiches'

// Mode local (Firebase non configuré) : persistance via Capacitor Preferences.
watch(
  sandwiches,
  (valeur) => {
    if (pret.value && !firebaseActif) void ecrire('sandwiches', valeur)
  },
  { deep: true }
)

export async function restaurerSandwiches(): Promise<void> {
  if (firebaseActif && base) {
    const ref = collection(base, COLLECTION)
    try {
      const existant = await Promise.race([
        getDocs(query(ref)),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Firestore getDocs timeout')), 8000)
        )
      ])
      if (existant.empty) {
        for (const sandwich of sandwichesInitiales) {
          await setDoc(doc(base, COLLECTION, sandwich.id), { ...sandwich })
        }
      }
    } catch (e) {
      console.error('Firestore getDocs/setDoc échoué :', e)
      sandwiches.value = [...sandwichesInitiales]
      pret.value = true
      return
    }
    // Écoute temps réel : toute modification distante met à jour l'état local.
    desabonner = onSnapshot(ref, (snapshot) => {
      const liste: Sandwich[] = []
      snapshot.forEach((d) => {
        const donnees = { id: d.id, ...d.data() }
        if (estSandwich(donnees)) liste.push(donnees)
      })
      sandwiches.value = liste
      pret.value = true
    }, (err) => {
      console.error('onSnapshot erreur :', err)
    })
    return
  }

  // Mode démonstration : stockage local.
  sandwiches.value = await lire('sandwiches', sandwichesInitiales, estListeSandwiches)
  pret.value = true
}

export function useSandwiches() {
  const tous = computed(() => sandwiches.value)
  const nombre = computed(() => sandwiches.value.length)

  function getById(id: string): Sandwich | undefined {
    return sandwiches.value.find((s) => s.id === id)
  }

  async function ajouter(donnees: NouveauSandwich): Promise<string> {
    if (firebaseActif && base) {
      const ref = await addDoc(collection(base, COLLECTION), { ...donnees })
      return ref.id
    }
    const id = String(Math.max(0, ...sandwiches.value.map((s) => Number(s.id) || 0)) + 1)
    sandwiches.value = [...sandwiches.value, { ...donnees, id }]
    return id
  }

  async function modifier(id: string, donnees: NouveauSandwich): Promise<void> {
    if (firebaseActif && base) {
      await updateDoc(doc(base, COLLECTION, id), { ...donnees })
      return
    }
    const cible = id
    sandwiches.value = sandwiches.value.map((s) =>
      s.id === cible ? { ...donnees, id: cible } : s
    )
  }

  async function supprimer(id: string): Promise<void> {
    if (firebaseActif && base) {
      await deleteDoc(doc(base, COLLECTION, id))
      return
    }
    const cible = id
    sandwiches.value = sandwiches.value.filter((s) => s.id !== cible)
  }

  return { sandwiches, pret, tous, nombre, getById, ajouter, modifier, supprimer }
}

export function arreterEcoute(): void {
  if (desabonner) {
    desabonner()
    desabonner = null
  }
}