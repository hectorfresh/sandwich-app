import { firebaseActif } from '@/services/firebase'
import { getMessaging, getToken, onMessage, type Messaging } from 'firebase/messaging'
import { getApps } from 'firebase/app'

export type EtatNotification = 'default' | 'granted' | 'denied' | 'non-supporte'

let messaging: Messaging | null = null

function obtenirMessaging(): Messaging | null {
  if (!firebaseActif) return null
  if (messaging) return messaging
  try {
    const app = getApps()[0]
    if (!app) return null
    messaging = getMessaging(app)
    return messaging
  } catch {
    return null
  }
}

export function etatNotification(): EtatNotification {
  if (!('Notification' in window)) return 'non-supporte'
  return Notification.permission as EtatNotification
}

export async function demanderNotifications(): Promise<EtatNotification> {
  if (!('Notification' in window)) return 'non-supporte'
  const reponse = await Notification.requestPermission()
  // Si Firebase est configuré, on enregistre le token FCM pour les push serveur.
  if (reponse === 'granted' && firebaseActif) {
    const m = obtenirMessaging()
    if (m) {
      const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY
      if (vapidKey) {
        try {
          const token = await getToken(m, { vapidKey })
          if (token) {
            // Le token est prêt à être envoyé à un backend (Firestore/serveur).
            localStorage.setItem('fcmToken', token)
            console.info('Token FCM enregistré :', token)
          }
        } catch (e) {
          console.warn('Enregistrement du token FCM échoué :', e)
        }
      }
    }
  }
  return reponse as EtatNotification
}

export function ecouterMessages(callback: (titre: string, corps: string) => void): void {
  const m = obtenirMessaging()
  if (!m) return
  onMessage(m, (payload) => {
    const titre = payload.notification?.title ?? 'La Sandwicherie'
    const corps = payload.notification?.body ?? ''
    callback(titre, corps)
  })
}

export function notifier(titre: string, corps: string): void {
  if (etatNotification() !== 'granted') return
  // Notification locale (fonctionne hors ligne et sans backend).
  new Notification(titre, { body: corps, icon: '/favicon.svg' })
}