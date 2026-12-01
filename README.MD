# La Sandwicherie

Application mobile **Vue 3 + TypeScript + Ionic + Capacitor**. Thème : une sandwicherie artisanale.

## Fonctionnalités

- Connexion / inscription (Firebase Auth, avec mode démonstration local si Firebase n'est pas configuré)
- Liste des sandwichs avec recherche et filtre par catégorie (cache Ionic + `ion-refresher`)
- Fiche détaillée avec favoris, suppression confirmée par `ion-alert`
- Formulaire de création / modification avec upload d'image (galerie ou caméra native)
- Page notifications avec demande d'autorisation et préférence persistée
- Persistance locale des données, favoris et session via `@capacitor/preferences`

## Démarrage

```bash
npm install
npm run dev
```

Vérifications avant livraison :

```bash
npm run typecheck
npm run build
```

## Configuration Firebase

L'application fonctionne en **mode démonstration** tant que les clés Firebase ne sont pas renseignées. Pour activer l'authentification (et, plus tard, Firestore / Storage / Cloud Messaging) :

### 1. Créer le projet Firebase

1. Aller sur [console.firebase.google.com](https://console.firebase.google.com) et cliquer sur **Ajouter un projet**.
2. Donner un nom (ex. `la-sandwicherie`), désactiver Google Analytics si non nécessaire, puis **Créer le projet**.

### 2. Enregistrer une application Web

1. Dans la vue d'ensemble du projet, cliquer sur l'icône **Web** (`</>`).
2. Donner un surnom (ex. `sandwich-web`), ne pas cocher « Firebase Hosting » pour l'instant, puis **Enregistrer l'application**.
3. Firebase affiche un objet de configuration `firebaseConfig` contenant les valeurs à copier.

### 3. Renseigner le fichier `.env`

Copier `.env.example` vers `.env` à la racine du projet, puis remplir avec les valeurs de `firebaseConfig` :

```
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=la-sandwicherie.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=la-sandwicherie
VITE_FIREBASE_STORAGE_BUCKET=la-sandwicherie.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef123456
```

> Seules les variables préfixées `VITE_` sont exposées au front. Ne jamais y placer de secret serveur. Le fichier `.env` est ignoré par Git (voir `.gitignore`) ; seul `.env.example` est versionné.

### 4. Activer l'authentification par e-mail

Dans la console Firebase : **Création > Authentication > Commencer > E-mail/Mot de passe > Activer**, puis enregistrer.

### 5. Créer la base Firestore (backend)

1. Dans la console Firebase : **Création > Firestore Database > Créer une base de données**.
2. Choisir **Mode test** pour le développement (règles ouvertes 30 jours), puis sélectionner une région proche (ex. `europe-west`).
3. La collection `sandwiches` est créée automatiquement au premier lancement de l'application (amorçage avec les 6 sandwichs initiaux).

> Sans cette étape, l'application se rabat sur les données locales (seed) et affiche un avertissement dans la console (`Firestore getDocs timeout`). L'authentification fonctionne, mais le backend n'est pas actif.

### 6. Relancer l'application

```bash
npm run dev
```

Le bandeau « Mode démonstration » de la page de connexion disparaît dès que `VITE_FIREBASE_API_KEY` est renseigné. Les variables sont lues au démarrage : un redémarrage du serveur de dev est nécessaire après modification de `.env`.

> Sans ces variables, l'application fonctionne en **mode démonstration** : l'authentification accepte n'importe quel e-mail et mot de passe non vide, et la session est conservée localement.

### Étapes suivantes (branchement réel)

- **Storage** : les photos sont téléversées vers Firebase Storage (`src/services/firebase.ts` → `telechargerImage`) dès que Firebase est configuré ; sinon elles restent en base64 local. Penser à configurer les règles de Storage (lecture publique, écriture authentifiée) **et le CORS** pour le développement local (voir ci-dessous).
- **Cloud Messaging** : enregistrement du token FCM (`src/services/notifications.ts`), écoute des messages au premier plan (`ecouterMessages`), service worker `public/firebase-messaging-sw.js` pour l'arrière-plan. Nécessite une clé VAPID (console Firebase → Cloud Messaging → Web Push certificates) dans `VITE_FIREBASE_VAPID_KEY`.
- **Règles de sécurité Firestore** : passer du mode test à des règles strictes (lecture publique, écriture authentifiée) avant la mise en production.
- **APK** : `npm run build && npx cap sync && npx cap open android`, puis Build APK dans Android Studio. Sur appareil physique, `localhost` désigne le téléphone : renseigner l'adresse LAN si un backend local est utilisé.

### Règles de sécurité (avant la mise en production)

**Firestore** (console → Firestore → Règles) :
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /sandwiches/{id} {
      allow read: if true;
      allow create, update, delete: if request.auth != null;
    }
  }
}
```

**Storage** (console → Storage → Règles) :
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /sandwichs/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

L'upload depuis `http://localhost:5173` est bloqué par CORS tant que le bucket ne l'autorise pas. Pour le dev, configurer le bucket :

```bash
# Installer gsutil (Google Cloud SDK) si nécessaire, puis :
echo '[{"origin":["http://localhost:5173","http://localhost:4173"],"method":["GET","POST","PUT","DELETE"],"maxAgeSeconds":3600}]' > cors.json
gsutil cors set cors.json gs://binonme-sandwich.firebasestorage.app
```

En production (APK / domaine déployé), ajouter l'origine de production dans `cors.json`. En l'absence de configuration CORS, l'application se rabat automatiquement sur le stockage de l'image en base64 (aucun crash).

## Choix d'architecture (conformes au cours)

- `<script setup lang="ts">` sur toutes les pages ; `vue-tsc --noEmit` fait partie du `build`.
- État partagé dans des composables dont la `ref` est déclarée **hors de la fonction** (`useSandwiches`, `useFavoris`, `useAuth`), comme `usePanier` dans le cours.
- Gardes de type (`estSandwich`, `estListeIds`, …) sur toutes les données lues depuis le stockage ou le réseau ; aucun `any`, aucun `as` utilisé comme vérification.
- Un seul serviced'accès aux ressources externes (`services/firebase.ts`, `services/stockage.ts`, `services/notifications.ts`) : les pages ne font pas d'appel direct.
- Navigation Ionic (`useIonRouter`, `ion-back-button`, deux `ion-router-outlet`) et hooks `onIonViewWillEnter` pour tenir compte du cache des pages.
- Contrôles Ionic (`ion-select`, `ion-toggle`, `ion-alert`, `ion-toast`) plutôt que les contrôles natifs, et `aria-hidden` sur les icônes décoratives.
- `vite.config.js` reste en JavaScript ; `capacitor.config.ts` et tout `src/` sont en TypeScript.

## Construction de l'APK

Android Studio et un SDK Android sont requis.

```bash
npm run build
npx cap add android      # une seule fois
npm run cap:sync         # après chaque build
npm run cap:open         # ouvre le projet Android Studio
```

Depuis Android Studio : *Build > Build Bundle(s) / APK(s) > Build APK(s)*.

Sur appareil physique, `localhost` désigne le téléphone : renseigner l'adresse LAN de la machine dans `VITE_API_URL` si un backend local est utilisé, puis rebuild + sync.

## Ce qui reste à faire

### Fonctionnel (sujet)
- [x] Renseigner `.env` avec les clés Firebase et désactiver le mode démonstration.
- [x] Persister la carte des sandwichs dans **Firestore** (collection `sandwiches`, temps réel, amorçage automatique), avec repli local si Firebase indisponible.
- [x] Uploader les photos via **Firebase Storage** (`telechargerImage`), repli automatique en base64 si CORS/Storage indisponible.
- [x] Enregistrer le token **FCM** et écouter les messages au premier plan (`ecouterMessages`), service worker pour l'arrière-plan.
- [x] Vraie **suppression / modification** distante (Firestore `updateDoc` / `deleteDoc`).
- [ ] Générer et signer l'**APK** (Android Studio) et tester sur appareil physique.
- [ ] Règles de sécurité Firestore/Storage à durcir avant la mise en production (mode test actuellement).

### Design / qualité
- [ ] Vérifier le thème sombre (palette Ionic déjà définie dans `theme/variables.css`).
- [ ] Remplacer les photos Unsplash par des assets locaux pour un usage hors ligne.
- [ ] Ajouter des tests Playwright pour les parcours critiques (connexion, ajout, suppression).
- [ ] Réduire la taille du bundle (code-splitting du SDK Firebase).

### Limites connues
- Les photos de la carte sont servies depuis Unsplash : le rendu nécessite une connexion réseau. L'upload fonctionne hors ligne.
- Le thème clair est la cible validée ; la palette Ionic sombre est définie mais non vérifiée visuellement.
