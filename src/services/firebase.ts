import { initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'
import { getStorage, type FirebaseStorage } from 'firebase/storage'

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY ?? ''
const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? ''
const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID ?? ''
const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? ''
const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? ''
const appId = import.meta.env.VITE_FIREBASE_APP_ID ?? ''

export const firebaseActif = Boolean(apiKey && projectId && appId)

const application: FirebaseApp | null = firebaseActif
  ? initializeApp({
      apiKey,
      authDomain,
      projectId,
      storageBucket,
      messagingSenderId,
      appId
    })
  : null

export const auth: Auth | null = application ? getAuth(application) : null
export const base: Firestore | null = application ? getFirestore(application) : null
export const stockage: FirebaseStorage | null = application ? getStorage(application) : null
