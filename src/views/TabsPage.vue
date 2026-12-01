<script setup lang="ts">
import { onMounted, watch } from 'vue'
import {
  IonBadge,
  IonIcon,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  useIonRouter
} from '@ionic/vue'
import { heartOutline, personOutline, restaurantOutline } from 'ionicons/icons'
import { useFavoris } from '@/composables/useFavoris'
import { useAuth, sessionPret } from '@/composables/useAuth'

const ionRouter = useIonRouter()
const { nombre } = useFavoris()
const { connecte } = useAuth()

// Ionic garde les onglets en cache et onMounted ne se relance pas toujours :
// on attend que la session soit restaurée avant de décider de la redirection.
onMounted(() => {
  const verifier = () => {
    if (!connecte.value) void ionRouter.navigate('/connexion', 'back', 'replace')
  }
  if (sessionPret.value) {
    verifier()
  } else {
    const stop = watch(sessionPret, (pret) => {
      if (!pret) return
      verifier()
      stop()
    })
  }
})
</script>

<template>
  <IonTabs>
    <IonRouterOutlet />

    <IonTabBar slot="bottom">
      <IonTabButton tab="carte" href="/tabs/carte">
        <span aria-hidden="true"><IonIcon :icon="restaurantOutline" /></span>
        <span>La carte</span>
      </IonTabButton>

      <IonTabButton tab="favoris" href="/tabs/favoris">
        <span aria-hidden="true"><IonIcon :icon="heartOutline" /></span>
        <span>Favoris</span>
        <IonBadge v-if="nombre > 0" color="danger">{{ nombre }}</IonBadge>
      </IonTabButton>

      <IonTabButton tab="profil" href="/tabs/profil">
        <span aria-hidden="true"><IonIcon :icon="personOutline" /></span>
        <span>Profil</span>
      </IonTabButton>
    </IonTabBar>
  </IonTabs>
</template>
