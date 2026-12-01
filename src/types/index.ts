export const categories = [
  'Classique',
  'Végétarien',
  'Vegan',
  'Poulet',
  'Poisson',
  'Gourmand'
] as const

export type Categorie = (typeof categories)[number]

export const pains = [
  'Baguette',
  'Pain de mie',
  'Pain complet',
  'Ciabatta',
  'Pain brioché',
  'Wrap',
  'Bagel',
  'Focaccia'
] as const

export interface Sandwich {
  id: number
  nom: string
  categorie: Categorie
  pain: string
  prix: number
  description: string
  ingredients: string[]
  image: string
  note: number
  disponible: boolean
}

export type NouveauSandwich = Omit<Sandwich, 'id'>

export function estCategorie(valeur: unknown): valeur is Categorie {
  return typeof valeur === 'string' && categories.includes(valeur as Categorie)
}

export function estSandwich(valeur: unknown): valeur is Sandwich {
  if (typeof valeur !== 'object' || valeur === null) return false
  const s = valeur as Record<string, unknown>
  return (
    typeof s.id === 'number' &&
    typeof s.nom === 'string' &&
    estCategorie(s.categorie) &&
    typeof s.prix === 'number' &&
    Array.isArray(s.ingredients) &&
    s.ingredients.every((i) => typeof i === 'string')
  )
}

export function estListeSandwiches(valeur: unknown): valeur is Sandwich[] {
  return Array.isArray(valeur) && valeur.every(estSandwich)
}

export function estListeIds(valeur: unknown): valeur is number[] {
  return Array.isArray(valeur) && valeur.every((v) => typeof v === 'number')
}

export function formatPrix(montant: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(montant)
}
