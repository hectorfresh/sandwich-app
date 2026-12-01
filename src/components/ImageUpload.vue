<script setup lang="ts">
import { ref } from 'vue'
import { Capacitor } from '@capacitor/core'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { IonButton, IonIcon } from '@ionic/vue'
import { cameraOutline, closeOutline } from 'ionicons/icons'

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [valeur: string] }>()

const champFichier = ref<HTMLInputElement | null>(null)
const erreur = ref('')
const natif = Capacitor.isNativePlatform()

function ouvrirGalerie(): void {
  champFichier.value?.click()
}

async function prendrePhoto(): Promise<void> {
  erreur.value = ''
  try {
    const photo = await Camera.getPhoto({
      quality: 80,
      width: 1200,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera
    })
    if (photo.dataUrl) emit('update:modelValue', photo.dataUrl)
  } catch {
    erreur.value = 'La photo n’a pas pu être prise.'
  }
}

function chargerFichier(evenement: Event): void {
  const cible = evenement.target as HTMLInputElement
  const fichier = cible.files?.[0]
  cible.value = ''

  if (!fichier) return
  erreur.value = ''

  if (!fichier.type.startsWith('image/')) {
    erreur.value = 'Choisissez un fichier image.'
    return
  }
  if (fichier.size > 5 * 1024 * 1024) {
    erreur.value = 'L’image ne doit pas dépasser 5 Mo.'
    return
  }

  const lecteur = new FileReader()
  lecteur.onload = () => {
    if (typeof lecteur.result === 'string') emit('update:modelValue', lecteur.result)
  }
  lecteur.onerror = () => {
    erreur.value = 'L’image n’a pas pu être lue.'
  }
  lecteur.readAsDataURL(fichier)
}

function retirer(): void {
  emit('update:modelValue', '')
  erreur.value = ''
}
</script>

<template>
  <div class="upload">
    <div class="upload__apercu" :class="{ 'upload__apercu--vide': !props.modelValue }">
      <img v-if="props.modelValue" :src="props.modelValue" alt="Aperçu de la photo" />
      <span v-else class="upload__vide">Aucune photo pour le moment</span>
    </div>

    <div class="upload__actions">
      <IonButton fill="outline" size="small" @click="ouvrirGalerie">
        {{ props.modelValue ? 'Changer la photo' : 'Choisir une photo' }}
      </IonButton>
      <IonButton v-if="natif" fill="clear" size="small" @click="prendrePhoto">
        <IonIcon slot="start" :icon="cameraOutline" aria-hidden="true" />
        Appareil photo
      </IonButton>
      <button
        v-if="props.modelValue"
        type="button"
        class="upload__retirer"
        @click="retirer"
      >
        <IonIcon :icon="closeOutline" aria-hidden="true" />
        Retirer
      </button>
    </div>

    <input
      ref="champFichier"
      class="upload__fichier"
      type="file"
      accept="image/*"
      @change="chargerFichier"
    />

    <span v-if="erreur" class="field-error" role="alert">{{ erreur }}</span>
    <span class="field-hint">JPG ou PNG, 5 Mo maximum.</span>
  </div>
</template>

<style scoped>
.upload__apercu {
  width: 100%;
  aspect-ratio: 16 / 10;
  border: 1px dashed var(--c-border);
  border-radius: var(--r-md);
  background: var(--c-surface-2);
  overflow: hidden;
  display: grid;
  place-items: center;
}

.upload__apercu img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.upload__vide {
  font-size: 13px;
  color: var(--c-ink-soft);
}

.upload__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
  margin-top: var(--sp-3);
}

.upload__fichier {
  display: none;
}

.upload__retirer {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 40px;
  padding: 0 var(--sp-3);
  border: 0;
  background: transparent;
  color: var(--c-danger);
  font-family: var(--font);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
</style>
