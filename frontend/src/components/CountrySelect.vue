<template>
  <span class="country-select">
    <span v-if="flag" class="fi" :class="`fi-${flag}`" aria-hidden="true"></span>
    <select :value="modelValue ?? ''" :aria-label="ariaLabel" :required="required" @change="emit('update:modelValue', $event.target.value)">
      <option value="" :disabled="required">{{ placeholder }}</option>
      <option v-for="c in options" :key="c" :value="c">
        {{ c }}{{ isLegacy(c) ? ' (valeur actuelle, hors liste)' : '' }}
      </option>
    </select>
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { countryFlagIso, countryOptions, COUNTRY_NAMES } from '../labels'

/*
 * Liste deroulante de tous les pays (ISO 3166-1 complet), avec le drapeau du
 * pays choisi a cote (une <option> ne peut pas afficher d'image). Une valeur
 * actuelle absente de la liste reste selectionnee et signalee "hors liste",
 * pour pouvoir la corriger sans risque de l'effacer par megarde.
 */
const props = defineProps({
  modelValue: { type: String, default: '' },
  ariaLabel: { type: String, default: 'Pays' },
  placeholder: { type: String, default: 'Pays non renseigné' },
  required: { type: Boolean, default: false }
})
const emit = defineEmits(['update:modelValue'])

const options = computed(() => countryOptions(props.modelValue))
const flag = computed(() => countryFlagIso(props.modelValue))

function isLegacy(name) {
  return !COUNTRY_NAMES.includes(name)
}
</script>
