<template>
  <div class="image-upload">
    <div
      class="dropzone"
      :class="{ 'has-image': !!modelValue, dragging }"
      @click="pickFile"
      @dragover.prevent="dragging = true"
      @dragleave.prevent="dragging = false"
      @drop.prevent="handleDrop"
    >
      <img v-if="modelValue" :src="modelValue" alt="Aperçu" class="preview" />
      <div v-else class="placeholder">
        <span class="upload-icon">📷</span>
        <p>Cliquez ou déposez une image</p>
        <small>JPG, PNG · 2 Mo max</small>
      </div>
    </div>

    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      hidden
      @change="handleFile"
    />

    <button
      v-if="modelValue"
      type="button"
      class="btn-remove"
      @click.stop="removeImage"
    >
      ✕ Retirer l'image
    </button>

    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue'])

const fileInput = ref(null)
const dragging = ref(false)
const error = ref('')

function pickFile() {
  fileInput.value?.click()
}

function handleFile(e) {
  const file = e.target.files?.[0]
  if (file) processFile(file)
  e.target.value = '' // allow same file re-selection
}

function handleDrop(e) {
  dragging.value = false
  const file = e.dataTransfer.files?.[0]
  if (file) processFile(file)
}

function processFile(file) {
  error.value = ''
  if (!file.type.startsWith('image/')) {
    error.value = 'Le fichier doit être une image.'
    return
  }
  if (file.size > 2 * 1024 * 1024) {
    error.value = "L'image ne doit pas dépasser 2 Mo."
    return
  }
  const reader = new FileReader()
  reader.onload = (ev) => emit('update:modelValue', ev.target.result)
  reader.onerror = () => (error.value = "Erreur lors de la lecture de l'image.")
  reader.readAsDataURL(file)
}

function removeImage() {
  emit('update:modelValue', '')
  error.value = ''
}
</script>

<style scoped>
.image-upload { margin-bottom: 8px; }

.dropzone {
  height: 180px;
  border-radius: var(--radius);
  border: 2px dashed var(--color-border);
  background: var(--color-surface);
  display: grid;
  place-items: center;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.15s ease, background 0.15s ease;
  position: relative;
}

.dropzone.dragging {
  border-color: var(--color-primary);
  background: rgba(231, 111, 81, 0.06);
}

.dropzone.has-image { border-style: solid; border-color: transparent; }

.preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.placeholder { text-align: center; color: var(--color-text-muted); }
.placeholder p { margin: 8px 0 4px; font-weight: 600; font-size: 14px; }
.placeholder small { font-size: 12px; opacity: 0.8; }
.upload-icon { font-size: 32px; }

.btn-remove {
  margin-top: 10px;
  background: transparent;
  border: none;
  color: var(--color-danger);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  padding: 6px 0;
}

.error {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--color-danger);
  font-weight: 600;
}
</style>