<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { closeCircle, searchOutline } from 'ionicons/icons'

defineProps<{
  modelValue: string
  placeholder?: string
  label: string
}>()

const emit = defineEmits<{ 'update:modelValue': [valeur: string] }>()

function saisir(evenement: Event): void {
  emit('update:modelValue', (evenement.target as HTMLInputElement).value)
}
</script>

<template>
  <div class="recherche">
    <IonIcon :icon="searchOutline" class="recherche__icone" aria-hidden="true" />

    <input
      class="recherche__champ"
      type="search"
      :value="modelValue"
      :placeholder="placeholder"
      :aria-label="label"
      @input="saisir"
    />

    <button
      v-if="modelValue"
      type="button"
      class="recherche__effacer"
      aria-label="Effacer la recherche"
      @click="emit('update:modelValue', '')"
    >
      <IonIcon :icon="closeCircle" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.recherche {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 52px;
  padding: 0 14px;
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-1);
  transition: border-color var(--motion), box-shadow var(--motion);
}

.recherche:focus-within {
  border-color: var(--c-primary);
  box-shadow: 0 0 0 3px rgba(194, 65, 12, 0.16);
}

.recherche__icone {
  flex-shrink: 0;
  font-size: 20px;
  color: var(--c-ink-soft);
}

.recherche__champ {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  background: transparent;
  font-family: var(--font);
  font-size: 14px;
  font-weight: 600;
  color: var(--c-ink);
  appearance: none;
}

.recherche__champ {
  outline: none;
}

.recherche__champ::placeholder {
  color: var(--c-ink-soft);
  font-weight: 500;
}

.recherche__champ::-webkit-search-cancel-button {
  display: none;
}

.recherche__effacer {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: var(--r-sm);
  background: var(--c-surface-2);
  color: var(--c-ink-soft);
  font-size: 16px;
  cursor: pointer;
}
</style>
