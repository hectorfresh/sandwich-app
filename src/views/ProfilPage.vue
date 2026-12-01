<script setup lang="ts">
import { computed } from 'vue'
import {
  IonContent,
  IonIcon,
  IonPage,
  toastController,
  useIonRouter
} from '@ionic/vue'
import { logOutOutline, notificationsOutline, shieldCheckmarkOutline } from 'ionicons/icons'
import { useAuth } from '@/composables/useAuth'

const ionRouter = useIonRouter()
const { identifiant, firebaseActif, deconnecter } = useAuth()

const initiales = computed(() => identifiant.value.slice(0, 2).toUpperCase())

async function seDeconnecter(): Promise<void> {
  await deconnecter()
  const toast = await toastController.create({
    message: 'Vous êtes déconnecté.',
    duration: 1800,
    color: 'success'
  })
  await toast.present()
  await ionRouter.navigate('/connexion', 'back', 'replace')
}
</script>

<template>
  <IonPage>
    <IonContent>
      <div class="page">
        <p class="eyebrow">Espace personnel</p>
        <h1 class="page-title">Votre profil.</h1>

        <div class="carte-profil surface">
          <span class="avatar">{{ initiales }}</span>
          <div>
            <strong>{{ identifiant }}</strong>
            <span class="carte-profil__etat">
              {{ firebaseActif ? 'Compte Firebase' : 'Session locale (démo)' }}
            </span>
          </div>
          <IonIcon :icon="shieldCheckmarkOutline" class="carte-profil__icon" aria-hidden="true" />
        </div>

        <section class="section">
          <div class="section-head"><h2>Préférences</h2></div>
          <div class="liste surface">
            <button class="ligne" type="button" @click="ionRouter.navigate('/tabs/profil/notifications', 'forward')">
              <IonIcon :icon="notificationsOutline" aria-hidden="true" />
              <span>Notifications</span>
              <span class="ligne__chevron" aria-hidden="true">›</span>
            </button>
          </div>
        </section>

        <button class="btn btn--danger btn--block deconnexion" type="button" @click="seDeconnecter">
          <IonIcon :icon="logOutOutline" aria-hidden="true" />
          Se déconnecter
        </button>
      </div>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.carte-profil {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  margin-top: var(--sp-6);
  padding: var(--sp-4);
}

.avatar {
  flex-shrink: 0;
  width: 52px;
  height: 52px;
  border-radius: var(--r-lg);
  display: grid;
  place-items: center;
  background: var(--c-primary-soft);
  color: var(--c-primary);
  font-size: 16px;
  font-weight: 800;
}

.carte-profil strong {
  display: block;
  font-size: 15px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.carte-profil__etat {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  color: var(--c-ink-soft);
}

.carte-profil__icon {
  margin-left: auto;
  font-size: 20px;
  color: var(--c-success);
}

.liste {
  overflow: hidden;
}

.ligne {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  width: 100%;
  min-height: 56px;
  padding: 0 var(--sp-4);
  border: 0;
  background: transparent;
  font-family: var(--font);
  font-size: 14px;
  font-weight: 700;
  color: var(--c-ink);
  text-align: left;
  cursor: pointer;
}

.ligne:active {
  background: var(--c-surface-2);
}

.ligne ion-icon {
  font-size: 20px;
  color: var(--c-primary);
}

.ligne__chevron {
  margin-left: auto;
  font-size: 20px;
  color: var(--c-ink-soft);
}

.deconnexion {
  margin-top: var(--sp-8);
}

.deconnexion ion-icon {
  font-size: 18px;
}
</style>
