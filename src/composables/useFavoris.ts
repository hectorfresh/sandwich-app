import { computed, ref, watch } from 'vue'
import { ecrire, lire } from '@/services/stockage'
import { estListeIds } from '@/types'

const favoris = ref<number[]>([])
const pret = ref(false)

watch(favoris, (valeur) => {
  if (pret.value) void ecrire('favoris', valeur)
})

export async function restaurerFavoris(): Promise<void> {
  favoris.value = await lire('favoris', [], estListeIds)
  pret.value = true
}

export function useFavoris() {
  const nombre = computed(() => favoris.value.length)

  function estFavori(id: number): boolean {
    return favoris.value.includes(id)
  }

  function basculer(id: number): boolean {
    if (estFavori(id)) {
      favoris.value = favoris.value.filter((f) => f !== id)
      return false
    }
    favoris.value = [...favoris.value, id]
    return true
  }

  return { favoris, nombre, estFavori, basculer }
}
