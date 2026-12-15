<template>
  <button
    type="button"
    class="favorite-star"
    :class="{ active: player.favorite }"
    :disabled="saving"
    :aria-pressed="player.favorite"
    :aria-label="player.favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'"
    :title="player.favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'"
    @click="toggle"
  >{{ player.favorite ? '★' : '☆' }}</button>
  <span v-if="error" class="favorite-error" role="alert" :title="error">Échec</span>
</template>

<script setup>
import { ref } from 'vue'
import api, { errorMessage } from '../services/api'

// Bascule le favori cote serveur puis renvoie le joueur a jour au parent
// (evenement "update"), qui le remplace dans sa liste sans tout recharger.
const props = defineProps({ player: { type: Object, required: true } })
const emit = defineEmits(['update'])
const saving = ref(false)
const error = ref('')

async function toggle() {
  saving.value = true
  error.value = ''
  try {
    emit('update', await api.togglePlayerFavorite(props.player.id))
  } catch (e) {
    error.value = errorMessage(e, 'Favori non enregistré.')
  } finally {
    saving.value = false
  }
}
</script>
