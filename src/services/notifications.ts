export type EtatNotification = 'default' | 'granted' | 'denied' | 'non-supporte'

export function etatNotification(): EtatNotification {
  if (!('Notification' in window)) return 'non-supporte'
  return Notification.permission as EtatNotification
}

export async function demanderNotifications(): Promise<EtatNotification> {
  if (!('Notification' in window)) return 'non-supporte'
  const reponse = await Notification.requestPermission()
  return reponse as EtatNotification
}

export function notifier(titre: string, corps: string): void {
  if (etatNotification() !== 'granted') return
  new Notification(titre, { body: corps, icon: '/favicon.svg' })
}
