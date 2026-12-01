<script setup lang="ts">
import { onMounted } from 'vue'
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
import { useAuth } from '@/composables/useAuth'

const ionRouter = useIonRouter()
const { nombre } = useFavoris()
const { connecte } = useAuth()

// IonTabs n'est pas une IonPage : les hooks Ionic ne s'y déclenchent pas.
onMounted(() => {
  if (!connecte.value) void ionRouter.navigate('/connexion', 'back', 'replace')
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
