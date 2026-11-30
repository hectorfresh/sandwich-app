import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { sandwiches as initial } from '../data/sandwiches'

export const useSandwichStore = defineStore('sandwich', () => {
  const sandwiches = ref(initial.map((s) => ({ ...s })))

  const all = computed(() => sandwiches.value)
  const count = computed(() => sandwiches.value.length)

  function getById(id) {
    return sandwiches.value.find((s) => s.id === Number(id))
  }

  function add(data) {
    const newId = Math.max(0, ...sandwiches.value.map((s) => s.id)) + 1
    sandwiches.value.push({ ...data, id: newId })
    return newId
  }

  function update(id, data) {
    const idx = sandwiches.value.findIndex((s) => s.id === Number(id))
    if (idx !== -1) {
      sandwiches.value[idx] = { ...sandwiches.value[idx], ...data, id: Number(id) }
    }
  }

  function remove(id) {
    sandwiches.value = sandwiches.value.filter((s) => s.id !== Number(id))
  }

  return { sandwiches, all, count, getById, add, update, remove }
})