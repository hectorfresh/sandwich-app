<script setup lang="ts">
import { IonButtons, IonHeader, IonIcon, IonToolbar, useIonRouter } from '@ionic/vue'
import { arrowBackOutline } from 'ionicons/icons'

const props = defineProps<{
  titre: string
  retour: string
  libelleRetour: string
}>()

const ionRouter = useIonRouter()

function revenir(): void {
  const dansOnglets = window.location.pathname.startsWith('/tabs')
  const cibleDansOnglets = props.retour.startsWith('/tabs')
  if (dansOnglets && cibleDansOnglets) {
    void ionRouter.navigate(props.retour, 'back', 'replace')
  } else {
    window.location.replace(props.retour)
  }
}
</script>

<template>
  <IonHeader class="entete">
    <IonToolbar class="entete__barre">
      <IonButtons slot="start">
        <button
          type="button"
          class="entete__retour"
          :aria-label="`Retour à ${libelleRetour}`"
          @click="revenir"
        >
          <IonIcon :icon="arrowBackOutline" aria-hidden="true" />
        </button>
      </IonButtons>

      <span class="entete__titre">{{ titre }}</span>
    </IonToolbar>
  </IonHeader>
</template>

<style scoped>
.entete__barre {
  --background: var(--c-bg);
  --border-width: 0;
  --min-height: 60px;
  --padding-start: 12px;
  --padding-end: 16px;
  --padding-top: 6px;
  --padding-bottom: 6px;
}

.entete__retour {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  margin-right: 14px;
  padding: 0;
  border: 1px solid var(--c-border);
  border-radius: var(--r-md);
  background: var(--c-surface);
  color: var(--c-ink);
  font-size: 20px;
  cursor: pointer;
  box-shadow: var(--shadow-1);
  transition: background var(--motion);
}

.entete__retour:hover {
  background: var(--c-surface-2);
}

.entete__retour:active {
  transform: scale(0.95);
}

.entete__titre {
  margin-inline-start: 4px;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--c-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
