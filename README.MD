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

Copier `.env.example` vers `.env` puis renseigner les clés du projet Firebase :

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Sans ces variables, l'application fonctionne en **mode démonstration** : l'authentification accepte n'importe quel e-mail et mot de passe non vide, et la session est conservée localement. Le bandeau de la page de connexion l'indique explicitement.

> Seules les variables préfixées `VITE_` sont exposées au front. Ne jamais y placer de secret.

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
- [ ] Renseigner `.env` avec les clés Firebase et désactiver le mode démonstration.
- [ ] Persister la carte des sandwichs dans **Firestore** (remplacer le seed local par `collection('sandwiches')`), avec règles de sécurité.
- [ ] Uploader les photos via **Firebase Storage** au lieu de les garder en base64 local.
- [ ] Envoyer des **notifications push** via Firebase Cloud Messaging (token, topic, handler au clic).
- [ ] Vraie **suppression / modification** distante et gestion des conflits.
- [ ] Générer et signer l'**APK** (Android Studio) et tester sur appareil physique.

### Design / qualité
- [ ] Vérifier le thème sombre (palette Ionic déjà définie dans `theme/variables.css`).
- [ ] Remplacer les photos Unsplash par des assets locaux pour un usage hors ligne.
- [ ] Ajouter des tests Playwright pour les parcours critiques (connexion, ajout, suppression).
- [ ] Réduire la taille du bundle (code-splitting du SDK Firebase).

### Limites connues
- Les photos de la carte sont servies depuis Unsplash : le rendu nécessite une connexion réseau. L'upload fonctionne hors ligne.
- Le thème clair est la cible validée ; la palette Ionic sombre est définie mais non vérifiée visuellement.
