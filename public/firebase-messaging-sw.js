// Service worker minimal pour Firebase Cloud Messaging (arrière-plan).
// À activer en production avec les vraies clés Firebase.
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js')

// Configuration injectée au build (remplacer par les valeurs réelles si besoin).
firebase.initializeApp({
  apiKey: self.__FIREBASE_API_KEY__ || '',
  authDomain: self.__FIREBASE_AUTH_DOMAIN__ || '',
  projectId: self.__FIREBASE_PROJECT_ID__ || '',
  storageBucket: self.__FIREBASE_STORAGE_BUCKET__ || '',
  messagingSenderId: self.__FIREBASE_MESSAGING_SENDER_ID__ || '',
  appId: self.__FIREBASE_APP_ID__ || ''
})

const messaging = firebase.messaging()

messaging.onBackgroundMessage((payload) => {
  const titre = payload.notification?.title || 'La Sandwicherie'
  const corps = payload.notification?.body || ''
  self.registration.showNotification(titre, {
    body: corps,
    icon: '/favicon.svg'
  })
})