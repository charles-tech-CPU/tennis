<template>
  <p v-if="loading" class="load-state" role="status">
    <span class="spinner" aria-hidden="true"></span>{{ label }}
  </p>
  <div v-else-if="error" class="load-state load-state-error" role="alert">
    <span>{{ error }}</span>
    <button type="button" class="secondary" @click="emit('retry')">Réessayer</button>
  </div>
</template>

<script setup>
// Etat d'un chargement depuis l'API : en cours, ou en echec avec un bouton pour
// relancer. N'affiche rien une fois les donnees la (l'ecran gere alors lui-meme
// l'etat vide).
defineProps({
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  label: { type: String, default: 'Chargement...' }
})
const emit = defineEmits(['retry'])
</script>
