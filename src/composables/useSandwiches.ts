import { computed, ref, watch } from 'vue'
import { sandwichesInitiales } from '@/data/sandwiches'
import { ecrire, lire } from '@/services/stockage'
import {
  estListeSandwiches,
  type NouveauSandwich,
  type Sandwich
} from '@/types'

// État déclaré hors de la fonction : une seule instance partagée par toutes les pages.
const sandwiches = ref<Sandwich[]>([...sandwichesInitiales])
const pret = ref(false)

watch(
  sandwiches,
  (valeur) => {
    if (pret.value) void ecrire('sandwiches', valeur)
  },
  { deep: true }
)

export async function restaurerSandwiches(): Promise<void> {
  sandwiches.value = await lire('sandwiches', sandwichesInitiales, estListeSandwiches)
  pret.value = true
}

export function useSandwiches() {
  const tous = computed(() => sandwiches.value)
  const nombre = computed(() => sandwiches.value.length)

  function getById(id: number | string): Sandwich | undefined {
    return sandwiches.value.find((s) => s.id === Number(id))
  }

  function ajouter(donnees: NouveauSandwich): number {
    const id = Math.max(0, ...sandwiches.value.map((s) => s.id)) + 1
    sandwiches.value = [...sandwiches.value, { ...donnees, id }]
    return id
  }

  function modifier(id: number | string, donnees: NouveauSandwich): void {
    const cible = Number(id)
    sandwiches.value = sandwiches.value.map((s) =>
      s.id === cible ? { ...donnees, id: cible } : s
    )
  }

  function supprimer(id: number | string): void {
    const cible = Number(id)
    sandwiches.value = sandwiches.value.filter((s) => s.id !== cible)
  }

  return { sandwiches, pret, tous, nombre, getById, ajouter, modifier, supprimer }
}
