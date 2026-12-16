import { ISO_COUNTRIES, EXTRA_COUNTRIES, COUNTRY_ALIASES } from './countries.js'

export const CATEGORY_LABELS = {
  GRAND_SLAM: 'Grand Chelem',
  MASTERS_1000: 'Masters 1000',
  ATP_500: 'ATP 500',
  ATP_250: 'ATP 250',
  ATP_175: 'ATP 175',
  ATP_125: 'ATP 125',
  ATP_100: 'ATP 100',
  ATP_75: 'ATP 75',
  ATP_50: 'ATP 50',
  NEXT_GEN: 'Next Gen Finals'
}

export const CATEGORY_TAG_CLASS = {
  GRAND_SLAM: 'tag-gold',
  MASTERS_1000: 'tag-clay',
  ATP_500: 'tag-blue',
  ATP_250: 'tag-teal',
  ATP_175: 'tag-purple',
  ATP_125: 'tag-rose',
  ATP_100: 'tag-olive',
  ATP_75: 'tag-slate',
  ATP_50: 'tag-neutral',
  NEXT_GEN: 'tag-purple'
}

export function categoryLabel(category) {
  return CATEGORY_LABELS[category] ?? category
}

export function categoryTagClass(category) {
  return CATEGORY_TAG_CLASS[category] ?? ''
}

export const MANDATORY_SLOT_LABELS = {
  AUSTRALIAN_OPEN: "Open d'Australie",
  ROLAND_GARROS: 'Roland-Garros',
  WIMBLEDON: 'Wimbledon',
  US_OPEN: 'US Open',
  ATP_FINALS: 'ATP Finals',
  INDIAN_WELLS: 'Indian Wells',
  MIAMI: 'Miami',
  MONTE_CARLO: 'Monte-Carlo',
  MADRID: 'Madrid',
  ROME: 'Rome',
  CANADA: 'Canada',
  CINCINNATI: 'Cincinnati',
  SHANGHAI: 'Shanghai',
  PARIS_BERCY: 'Paris-Bercy'
}

export function mandatorySlotLabel(slot) {
  if (!slot) return null
  return MANDATORY_SLOT_LABELS[slot] ?? slot
}

export const ENTRY_TYPE_SHORT_LABELS = {
  WILD_CARD: 'WC',
  QUALIFIER: 'Q',
  LUCKY_LOSER: 'LL',
  ALTERNATE: 'ALT',
  NEW_GENERATION: 'NG',
  SPECIAL_EXEMPT: 'SE',
  PROTECTED_RANKING: 'PR',
  CUT_OFF: 'CO'
}

export const ENTRY_TYPE_LABELS = {
  WILD_CARD: 'Wild card',
  QUALIFIER: 'Qualifié',
  LUCKY_LOSER: 'Lucky loser',
  ALTERNATE: 'Remplaçant (ALT)',
  NEW_GENERATION: 'New Generation',
  SPECIAL_EXEMPT: 'Special exempt',
  PROTECTED_RANKING: 'Classement protégé (PR)',
  CUT_OFF: 'Repêché / cut-off (CO)'
}

export function entryTypeShortLabel(type) {
  return ENTRY_TYPE_SHORT_LABELS[type] ?? ''
}

export function entryTypeLabel(type) {
  return ENTRY_TYPE_LABELS[type] ?? type
}

/*
 * Drapeaux : chaque nom de pays du referentiel (src/countries.js, liste ISO
 * 3166-1 complete) est associe a son code, utilise par le package "flag-icons"
 * pour afficher un vrai drapeau SVG - contrairement aux emoji drapeaux,
 * illisibles sur beaucoup de configurations Windows faute de glyphes dans la
 * police systeme.
 */
const COUNTRY_ISO = Object.fromEntries([
  ...[...ISO_COUNTRIES, ...EXTRA_COUNTRIES].map(([code, name]) => [name, code]),
  ...Object.entries(COUNTRY_ALIASES)
])

/** Majuscules, sans accents ni tirets/apostrophes : "Côte-d'Ivoire" et "COTE D IVOIRE" se comparent pareil. */
function normalizeCountry(name) {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toUpperCase().replace(/[-'’]/g, ' ').replace(/\s+/g, ' ').trim()
}

/** Code ISO (pour classe CSS "fi fi-xx" du package flag-icons), ou '' si inconnu. */
export function countryFlagIso(nationality) {
  if (!nationality) return ''
  return COUNTRY_ISO[nationality.trim().toUpperCase()] ?? COUNTRY_ISO[normalizeCountry(nationality)] ?? ''
}

/*
 * Liste triee de tous les pays (ISO + nations du Royaume-Uni + Kosovo), pour
 * un <select> plutot qu'un champ libre - un pays mal orthographie
 * n'afficherait jamais de drapeau. Les alias (fautes de frappe historiques,
 * orthographes alternatives) n'y figurent pas.
 */
export const COUNTRY_NAMES = [...ISO_COUNTRIES, ...EXTRA_COUNTRIES]
  .map(([, name]) => name)
  .sort((a, b) => a.localeCompare(b))

/**
 * Options d'un <select> de pays : la liste complete, plus la valeur actuelle
 * si elle n'en fait pas partie (ancienne saisie libre, faute de frappe...),
 * placee en tete. Sans ca le <select> s'afficherait vide et un simple
 * "Enregistrer" effacerait le pays : on ne change jamais une valeur existante
 * sans que l'utilisateur la choisisse explicitement.
 */
export function countryOptions(current) {
  if (!current || COUNTRY_NAMES.includes(current)) return COUNTRY_NAMES
  return [current, ...COUNTRY_NAMES]
}

/**
 * Couleur pastel HSL a partir d'une teinte (0-359) - utilisee pour colorer un
 * tournoi en cours de la meme couleur partout (liste des tournois, classement),
 * voir TournamentDto.colorHue / LiveTournamentDto.colorHue cote backend.
 */
export function hslColor(hue, sat = 65, light = 55) {
  return `hsl(${hue}, ${sat}%, ${light}%)`
}

/**
 * Accepte une saisie rapide set par set ("63 46 63") et la transforme dans le
 * format d'affichage standard ("6-3 4-6 6-3"). Un set qui contient deja un
 * tiret, ou qui ne fait pas exactement 2 chiffres (ex: un super tie-break
 * "10-8"), est laisse tel quel plutot que de risquer un mauvais decoupage.
 */
export function formatMatchScore(raw) {
  if (!raw) return raw
  return raw.trim().split(/\s+/)
    .map(set => /^\d{2}$/.test(set) ? `${set[0]}-${set[1]}` : set)
    .join(' ')
}

export const SURFACES = ['HARD', 'CLAY', 'GRASS', 'CARPET']

export const SURFACE_LABELS = {
  HARD: 'Dur',
  CLAY: 'Terre battue',
  GRASS: 'Gazon',
  CARPET: 'Moquette'
}

export const SURFACE_TAG_CLASS = {
  HARD: 'tag-blue',
  CLAY: 'tag-clay',
  GRASS: 'tag-grass',
  CARPET: 'tag-purple'
}

export function surfaceTagClass(surface) {
  return SURFACE_TAG_CLASS[surface] ?? 'tag-neutral'
}

/** "Terre battue · Outdoor", "Indoor" (surface inconnue), ou '' si rien n'est renseigne. */
export function surfaceLabel(surface, indoor) {
  const parts = []
  if (surface) parts.push(SURFACE_LABELS[surface] ?? surface)
  if (indoor === true) parts.push('Indoor')
  if (indoor === false) parts.push('Outdoor')
  return parts.join(' · ')
}
