<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  IonContent,
  IonPage,
  IonToggle,
  onIonViewWillEnter,
  toastController,
  type ToggleCustomEvent
} from '@ionic/vue'
import EnTeteRetour from '@/components/EnTeteRetour.vue'
import {
  demanderNotifications,
  etatNotification,
  notifier,
  type EtatNotification
} from '@/services/notifications'
import { ecrire, lire } from '@/services/stockage'

const props = defineProps<{ origine?: 'carte' | 'profil' }>()
const route = useRoute()

const etat = ref<EtatNotification>('default')
const actives = ref(true)

const autorise = computed(() => etat.value === 'granted')

const origine = computed(() => props.origine ?? (route.query.depuis === 'carte' ? 'carte' : 'profil'))
const retour = computed(() => (origine.value === 'carte' ? '/tabs/carte' : '/tabs/profil'))
const libelleRetour = computed(() => (origine.value === 'carte' ? 'la carte' : 'votre profil'))

const libelleEtat = computed(() => {
  const traductions: Record<EtatNotification, string> = {
    granted: 'Autorisées',
    denied: 'Refusées',
    default: 'À autoriser',
    'non-supporte': 'Non prises en charge'
  }
  return traductions[etat.value]
})

onIonViewWillEnter(async () => {
  etat.value = etatNotification()
  actives.value = await lire(
    'notificationsActives',
    true,
    (v): v is boolean => typeof v === 'boolean'
  )
})

async function demander(): Promise<void> {
  etat.value = await demanderNotifications()
  if (autorise.value) {
    actives.value = true
    await ecrire('notificationsActives', true)
  }
}

async function changerActives(evenement: ToggleCustomEvent): Promise<void> {
  actives.value = evenement.detail.checked
  await ecrire('notificationsActives', actives.value)
}

async function tester(): Promise<void> {
  if (!autorise.value) {
    await demander()
    if (!autorise.value) return
  }
  if (!actives.value) {
    const alerte = await toastController.create({
      message: 'Activez d’abord les notifications.',
      duration: 2000,
      color: 'warning'
    })
    await alerte.present()
    return
  }
  notifier('La Sandwicherie', 'Votre sandwich est prêt !')
  const toast = await toastController.create({
    message: 'Notification de test envoyée.',
    duration: 2000,
    color: 'success'
  })
  await toast.present()
}
</script>

<template>
  <IonPage>
    <EnTeteRetour titre="Notifications" :retour="retour" :libelle-retour="libelleRetour" />

    <IonContent>
      <div class="page">
        <p class="eyebrow">Restez informé</p>
        <h1 class="page-title">Notifications.</h1>
        <p class="page-subtitle">
          Recevez un message quand votre commande est prête ou lorsque la carte change.
        </p>

        <div class="bloc surface">
          <div class="ligne-toggle">
            <div>
              <strong>Notifications actives</strong>
              <span>Afficher les alertes de commande</span>
            </div>
            <IonToggle
              :checked="actives"
              :disabled="!autorise"
              aria-label="Activer les notifications"
              @ion-change="changerActives"
            />
          </div>
        </div>

        <div class="bloc surface etat">
          <div>
            <strong>Autorisation</strong>
            <span>{{ libelleEtat }}</span>
          </div>
          <button v-if="!autorise" class="btn btn--ghost" type="button" @click="demander">
            Autoriser
          </button>
        </div>

        <button class="btn btn--block test" type="button" @click="tester">
          Envoyer une notification de test
        </button>

        <p class="note">
          Le branchement Firebase Cloud Messaging se fera dès que le projet Firebase sera
          configuré. Les préférences locales sont déjà persistées avec Capacitor Preferences.
        </p>
      </div>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.bloc {
  margin-top: var(--sp-6);
  padding: var(--sp-4);
  border-radius: var(--r-md);
}

ion-toggle::part(track) {
  border-radius: var(--r-md);
}

ion-toggle::part(handle) {
  border-radius: 50%;
}

.ligne-toggle,
.etat {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
}

.ligne-toggle strong,
.etat strong {
  display: block;
  font-size: 14px;
  font-weight: 800;
}

.ligne-toggle span,
.etat span {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  color: var(--c-ink-soft);
}

.test {
  margin-top: var(--sp-6);
}

.note {
  margin-top: var(--sp-5);
  font-size: 12px;
  line-height: 1.6;
  color: var(--c-ink-soft);
}
</style>
