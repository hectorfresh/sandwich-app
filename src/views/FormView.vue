<template>
  <div class="view">
    <header class="view-header">
      <div class="header-row">
        <button class="back-btn" @click="cancel" aria-label="Retour">←</button>
        <h1 class="title">{{ isEdit ? 'Modifier' : 'Nouveau sandwich' }}</h1>
        <span class="header-spacer"></span>
      </div>
    </header>

    <form class="form" @submit.prevent="save">
      <!-- Image -->
      <div class="field">
        <label>Photo</label>
        <ImageUpload v-model="form.image" />
      </div>

      <!-- Nom -->
      <div class="field">
        <label for="nom">Nom *</label>
        <input
          id="nom"
          v-model="form.nom"
          type="text"
          placeholder="Ex. Le Classique Jambon-Beurre"
          :class="{ invalid: errors.nom }"
        />
        <span v-if="errors.nom" class="err">{{ errors.nom }}</span>
      </div>

      <!-- Emoji -->
      <div class="field">
        <label for="emoji">Emoji (fallback si pas de photo)</label>
        <div class="emoji-row">
          <input
            id="emoji"
            v-model="form.emoji"
            type="text"
            maxlength="4"
            class="emoji-input"
          />
          <div class="emoji-suggestions">
            <button
              v-for="e in emojiSuggestions"
              :key="e"
              type="button"
              class="emoji-btn"
              @click="form.emoji = e"
            >{{ e }}</button>
          </div>
        </div>
      </div>

      <!-- Catégorie + Pain -->
      <div class="grid-2">
        <div class="field">
          <label for="categorie">Catégorie</label>
          <select id="categorie" v-model="form.categorie">
            <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
          </select>
        </div>

        <div class="field">
          <label for="pain">Pain</label>
          <input
            id="pain"
            v-model="form.pain"
            list="pains-list"
            type="text"
            placeholder="Baguette..."
          />
          <datalist id="pains-list">
            <option v-for="p in pains" :key="p" :value="p" />
          </datalist>
        </div>
      </div>

      <!-- Prix + Note -->
      <div class="grid-2">
        <div class="field">
          <label for="prix">Prix (€) *</label>
          <input
            id="prix"
            v-model.number="form.prix"
            type="number"
            min="0"
            step="0.1"
            :class="{ invalid: errors.prix }"
          />
          <span v-if="errors.prix" class="err">{{ errors.prix }}</span>
        </div>

        <div class="field">
          <label for="note">Note (0-5)</label>
          <input
            id="note"
            v-model.number="form.note"
            type="number"
            min="0"
            max="5"
            step="0.1"
          />
        </div>
      </div>

      <!-- Description -->
      <div class="field">
        <label for="description">Description</label>
        <textarea
          id="description"
          v-model="form.description"
          rows="3"
          placeholder="Décrivez votre sandwich..."
        ></textarea>
      </div>

      <!-- Ingrédients -->
      <div class="field">
        <label for="ingredients">Ingrédients (séparés par des virgules)</label>
        <input
          id="ingredients"
          v-model="form.ingredientsText"
          type="text"
          placeholder="Jambon, Beurre, Cornichons"
        />
        <div v-if="parsedIngredients.length" class="tags-preview">
          <span v-for="i in parsedIngredients" :key="i" class="tag">{{ i }}</span>
        </div>
      </div>

      <!-- Disponible -->
      <div class="field field--switch">
        <label for="dispo">Disponible</label>
        <input id="dispo" v-model="form.disponible" type="checkbox" class="switch" />
      </div>

      <!-- Actions -->
      <div class="form-actions">
        <button type="submit" class="btn btn-primary">
          {{ isEdit ? '💾 Enregistrer' : '➕ Créer' }}
        </button>
        <button type="button" class="btn btn-secondary" @click="cancel">
          Annuler
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useSandwichStore } from '../stores/sandwichStore'
import { categories, pains, categoryColors } from '../data/categories'
import ImageUpload from '../components/ImageUpload.vue'

const router = useRouter()
const route = useRoute()
const store = useSandwichStore()

const isEdit = computed(() => route.name === 'edit')
const errors = ref({})

const emojiSuggestions = ['🥪', '🥖', '🥙', '🌯', '🍔', '🥯', '🧀', '🐟', '🍗', '🥬']

const form = reactive({
  nom: '',
  categorie: 'Classique',
  pain: 'Baguette',
  prix: 4.5,
  description: '',
  ingredientsText: '',
  note: 4.5,
  disponible: true,
  image: '',
  emoji: '🥪'
})

const parsedIngredients = computed(() =>
  form.ingredientsText
    .split(',')
    .map((i) => i.trim())
    .filter(Boolean)
)

onMounted(() => {
  if (isEdit.value) {
    const s = store.getById(route.params.id)
    if (!s) {
      router.replace('/')
      return
    }
    Object.assign(form, {
      nom: s.nom,
      categorie: s.categorie,
      pain: s.pain,
      prix: s.prix,
      description: s.description,
      ingredientsText: (s.ingredients || []).join(', '),
      note: s.note,
      disponible: s.disponible,
      image: s.image || '',
      emoji: s.emoji || '🥪'
    })
  }
})

function validate() {
  const e = {}
  if (!form.nom.trim()) e.nom = 'Le nom est requis.'
  if (form.prix === '' || form.prix === null || form.prix < 0)
    e.prix = 'Le prix doit être positif.'
  errors.value = e
  return Object.keys(e).length === 0
}

function save() {
  if (!validate()) return
  const payload = {
    nom: form.nom.trim(),
    categorie: form.categorie,
    pain: form.pain.trim(),
    prix: Number(form.prix),
    description: form.description.trim(),
    ingredients: parsedIngredients.value,
    note: Number(form.note),
    disponible: form.disponible,
    image: form.image,
    emoji: form.emoji || '🥪',
    color: categoryColors[form.categorie] || '#f4a261'
  }

  if (isEdit.value) {
    store.update(route.params.id, payload)
    router.replace(`/sandwich/${route.params.id}`)
  } else {
    const newId = store.add(payload)
    router.replace(`/sandwich/${newId}`)
  }
}

function cancel() {
  router.back()
}
</script>

<style scoped>
.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.header-row .title { font-size: 20px; }
.header-spacer { width: 42px; }

.back-btn {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: none;
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
  font-size: 20px;
  font-weight: 700;
  color: var(--color-dark);
  cursor: pointer;
}

.form {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field { display: flex; flex-direction: column; gap: 6px; }

.field label {
  font-size: 13px;
  font-weight: 700;
  color: var(--color-dark);
  letter-spacing: 0.2px;
}

.field input[type='text'],
.field input[type='number'],
.field input[type='search'],
.field select,
.field textarea {
  width: 100%;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  font-size: 15px;
  color: var(--color-text);
  outline: none;
  font-family: inherit;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.field input:focus,
.field select:focus,
.field textarea:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(231, 111, 81, 0.15);
}

.field input.invalid { border-color: var(--color-danger); }
.err { font-size: 12px; color: var(--color-danger); font-weight: 600; }

.field textarea { resize: vertical; min-height: 80px; }

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.emoji-row {
  display: flex;
  gap: 10px;
  align-items: center;
}
.emoji-input {
  width: 60px !important;
  text-align: center;
  font-size: 22px !important;
  padding: 8px !important;
}
.emoji-suggestions {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.emoji-btn {
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  border-radius: 10px;
  font-size: 18px;
  width: 34px;
  height: 34px;
  cursor: pointer;
  padding: 0;
  display: grid;
  place-items: center;
}
.emoji-btn:active { transform: scale(0.92); }

.tags-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}
.tag {
  background: var(--color-cream);
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--color-dark);
}

.field--switch {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: 12px 14px;
}

.switch {
  appearance: none;
  -webkit-appearance: none;
  width: 44px;
  height: 26px;
  border-radius: 999px;
  background: #ddd;
  position: relative;
  cursor: pointer;
  transition: background 0.2s ease;
  flex-shrink: 0;
}
.switch::after {
  content: '';
  position: absolute;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #fff;
  top: 2px;
  left: 2px;
  transition: transform 0.2s ease;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
}
.switch:checked { background: var(--color-accent); }
.switch:checked::after { transform: translateX(18px); }

.form-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 8px;
}
</style>