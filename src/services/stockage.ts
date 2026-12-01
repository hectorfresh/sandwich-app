import { Preferences } from '@capacitor/preferences'

type Garde<T> = (valeur: unknown) => valeur is T

export async function lire<T>(cle: string, defaut: T, valide: Garde<T>): Promise<T> {
  const { value } = await Preferences.get({ key: cle })
  if (!value) return defaut

  try {
    const donnees: unknown = JSON.parse(value)
    return valide(donnees) ? donnees : defaut
  } catch {
    return defaut
  }
}

export async function ecrire<T>(cle: string, valeur: T): Promise<void> {
  await Preferences.set({ key: cle, value: JSON.stringify(valeur) })
}
