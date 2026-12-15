<template>
  <router-link to="/" class="back-link">← Tous les tournois</router-link>

  <div class="page-header tournament-hero" :class="`hero-${(tournament?.category ?? '').toLowerCase()}`">
    <div>
      <div v-if="tournament" class="hero-tags">
        <span class="tag" :class="categoryTagClass(tournament.category)">{{ categoryLabel(tournament.category) }}</span>
        <span v-if="mandatorySlotLabel(tournament.mandatorySlot)" class="tag tag-grass">{{ mandatorySlotLabel(tournament.mandatorySlot) }}</span>
      </div>
      <h1>{{ tournament?.name ?? (pageError ? 'Tournoi' : '...') }}</h1>
      <div v-if="tournament" class="hero-meta">
        <span class="hero-chip nation-cell">
          <span v-if="countryFlagIso(tournament.country)" class="fi" :class="`fi-${countryFlagIso(tournament.country)}`"></span>
          {{ tournament.country ?? 'Pays non renseigné' }}
        </span>
        <span v-if="surfaceLabel(tournament.surface, tournament.indoor)" class="hero-chip">{{ surfaceLabel(tournament.surface, tournament.indoor) }}</span>
        <span class="hero-chip">Saison {{ tournament.season }}</span>
        <span v-if="tournament.weekNumber" class="hero-chip">Semaine {{ tournament.weekNumber }}</span>
        <span v-if="tournament.roundRobin" class="hero-chip">2 poules de 4</span>
        <span v-else class="hero-chip">Tableau {{ tournament.drawSize }} ({{ tournament.drawSlots }} cases)</span>
      </div>
    </div>
    <div v-if="tournament" class="actions">
      <button class="secondary" @click="toggleEdit">{{ editing ? 'Fermer' : 'Modifier les réglages' }}</button>
      <button class="danger" :disabled="deleting" @click="removeTournament">
        <span v-if="deleting" class="spinner" aria-hidden="true"></span>{{ deleting ? 'Suppression...' : confirmDelete ? 'Confirmer la suppression ?' : 'Supprimer' }}
      </button>
      <button v-if="confirmDelete && !deleting" class="secondary" @click="confirmDelete = false">Annuler</button>
    </div>
  </div>
  <p v-if="deleteError" class="form-error">{{ deleteError }}</p>
  <LoadState :loading="pageLoading" :error="pageError" label="Chargement du tournoi..." @retry="init" />

  <div v-if="editing" class="card">
    <h3>Réglages du tournoi</h3>
    <p class="field-hint" style="margin-top:0">
      Le nom et la saison sont fixés à la création. Tout le reste est modifiable ici, y compris la taille du
      tableau — mais uniquement tant qu'aucun joueur n'est encore placé dedans (sinon retire-les d'abord).
    </p>
    <div class="inline" style="margin-top:12px">
      <select v-model="editForm.category" aria-label="Catégorie">
        <option v-for="c in categories" :key="c" :value="c">{{ categoryLabel(c) }}</option>
      </select>
      <input v-model.number="editForm.weekNumber" aria-label="Semaine ATP" type="number" placeholder="Semaine ATP" />
      <select v-model="editForm.country" aria-label="Pays">
        <option value="">Pays non renseigné</option>
        <option v-for="c in countryNames" :key="c" :value="c">{{ c }}</option>
      </select>
      <select v-model="editForm.surface" aria-label="Surface">
        <option value="">Surface non renseignée</option>
        <option v-for="s in surfaces" :key="s" :value="s">{{ SURFACE_LABELS[s] }}</option>
      </select>
      <select v-model="editForm.indoor" aria-label="Indoor ou outdoor">
        <option :value="null">Indoor / outdoor non renseigné</option>
        <option :value="false">Outdoor</option>
        <option :value="true">Indoor</option>
      </select>
      <select v-model="editForm.mandatorySlot" aria-label="Case obligatoire">
        <option value="">Pas une case obligatoire</option>
        <option v-for="m in mandatorySlots" :key="m" :value="m">{{ mandatorySlotLabel(m) }}</option>
      </select>
      <input v-if="!tournament?.roundRobin" v-model.number="editForm.drawSize" aria-label="Taille réelle du tableau" type="number" min="2" placeholder="Taille réelle du tableau" />
    </div>
    <div class="inline" style="margin-top:8px">
      <input v-model.number="editForm.qualifyingRound1Points" aria-label="Points qualif. tour 1" type="number" placeholder="Points qualif. tour 1" />
      <input v-model.number="editForm.qualifyingRound2Points" aria-label="Points qualif. tour 2" type="number" placeholder="Points qualif. tour 2" />
      <input v-model.number="editForm.runnerUpPoints" aria-label="Points du finaliste battu" type="number" placeholder="Points du finaliste battu" />
    </div>

    <h3 style="margin-top:20px">Barème de points par tour</h3>
    <div class="inline" style="margin-top:8px">
      <label v-for="r in editForm.rounds" :key="r.roundOrder" style="flex-direction:column;align-items:flex-start;gap:4px">
        <span style="font-size:11px;color:var(--text-muted);text-transform:uppercase">{{ r.roundLabel }}</span>
        <input v-model.number="r.points" type="number" min="0" style="width:90px" />
      </label>
    </div>

    <div class="inline" style="margin-top:16px">
      <button :disabled="savingEdit" :aria-busy="savingEdit" @click="saveEdit">
        <span v-if="savingEdit" class="spinner" aria-hidden="true"></span>{{ savingEdit ? 'Enregistrement...' : 'Enregistrer' }}
      </button>
      <button class="secondary" @click="toggleEdit">Annuler</button>
    </div>
    <p v-if="editError" class="form-error">{{ editError }}</p>
  </div>

  <template v-if="tournament">
  <div v-if="!tournament.roundRobin" class="draw-tabs">
    <button class="tab" :class="{ active: activeTab === 'main' }" @click="switchTab('main')">Tableau principal</button>
    <button class="tab" :class="{ active: activeTab === 'qualifying' }" @click="switchTab('qualifying')">Qualifs</button>
  </div>

  <template v-if="activeTab === 'qualifying' && !tournament?.qualifyingTournamentId">
    <div class="card">
      <h3>Créer le tableau de qualifications</h3>
      <p class="field-hint" style="margin-top:0">
        Taille du tableau de qualifs (doit être divisible par 2^nombre de tours, ex: 24 joueurs sur 2 tours = 6 qualifiés en groupes de 4).
      </p>
      <div class="inline" style="margin-top:10px">
        <input v-model.number="qualifForm.drawSize" aria-label="Nombre de joueurs en qualif" type="number" min="2" placeholder="Nb de joueurs en quali" />
        <input v-model.number="qualifRoundsCount" aria-label="Nombre de tours de qualif" type="number" min="1" max="4" placeholder="Nb de tours" />
      </div>
      <div class="inline" style="margin-top:10px">
        <label v-for="r in qualifForm.rounds" :key="r.roundOrder" style="flex-direction:column;align-items:flex-start;gap:4px">
          <span style="font-size:11px;color:var(--text-muted);text-transform:uppercase">{{ r.roundLabel }}</span>
          <input v-model.number="r.points" type="number" min="0" style="width:90px" />
        </label>
      </div>
      <button style="margin-top:12px" @click="createQualifying">Créer le tableau de qualifs</button>
      <p v-if="qualifError" class="form-error">{{ qualifError }}</p>
    </div>
  </template>

  <template v-else>
    <LoadState :loading="drawLoading" :error="drawError" label="Chargement du tableau..." @retry="switchTab(activeTab)" />
    <template v-if="drawTournament?.roundRobin">
      <h2 class="section-title">Poules</h2>
      <RoundRobinView
        v-if="roundRobin"
        :overview="roundRobin"
        :matches="drawMatches"
        :rounds="drawTournament.rounds"
        @select-match="openScoreEditor"
        @remove-entry="removeEntry"
        @replace="replacePlayer"
      />
      <p v-if="replaceError" class="form-error">{{ replaceError }}</p>
    </template>
    <template v-else>
    <h2 class="section-title">Tableau</h2>
    <BracketView v-if="drawMatches.length" :rounds="drawTournament?.rounds ?? []" :matches="drawMatches" @select-match="openScoreEditor" @remove-entry="removeEntry" />
    <div v-else-if="drawLoaded" class="empty-state">
      <div class="icon">🎾</div>
      <p>Ajoute des joueurs ci-dessous pour faire apparaître le tableau du 1er tour.</p>
    </div>
    </template>

    <div class="card" style="margin-top:20px">
      <h3>Ajouter au tableau ({{ drawEntries.length }} / {{ drawTournament?.drawSlots ?? '?' }})</h3>
      <p v-if="drawTournament?.roundRobin" class="field-hint" style="margin-top:0">
        Positions 1 à 4 : {{ drawTournament.groupAName ?? 'Groupe A' }} (poule A) — 5 à 8 : {{ drawTournament.groupBName ?? 'Groupe B' }} (poule B) —
        9 et 10 : remplaçants. Dans chaque poule, mets la tête de série la mieux classée en premier.
      </p>
      <form class="inline" style="margin-top:10px" @submit.prevent="submitEntry">
        <input v-model.number="entryForm.drawPosition" aria-label="Position dans le tableau" type="number" min="1" :max="drawTournament?.roundRobin ? 10 : drawTournament?.drawSlots" placeholder="Position" required />
        <label v-if="!drawTournament?.roundRobin"><input v-model="entryForm.bye" type="checkbox" /> Bye</label>

        <template v-if="!entryForm.bye">
          <template v-if="!entryForm.newPlayer">
            <select v-model.number="entryForm.playerId" aria-label="Joueur" required>
              <option disabled value="">{{ qualifyingPick ? qualifyingPick.placeholder : 'Joueur' }}</option>
              <option v-for="p in selectablePlayers" :key="p.id" :value="p.id">{{ p.lastName }} {{ p.firstName ?? '' }}</option>
            </select>
            <button v-if="!qualifyingPick" type="button" class="secondary" @click="entryForm.newPlayer = true">+ Nouveau joueur</button>
          </template>
          <template v-else>
            <input v-model="newPlayerForm.lastName" aria-label="Nom" placeholder="Nom" required />
            <input v-model="newPlayerForm.firstName" aria-label="Prénom" placeholder="Prénom" required />
            <select v-model="newPlayerForm.nationality" aria-label="Nationalité" required>
              <option disabled value="">Pays</option>
              <option v-for="c in countryNames" :key="c" :value="c">{{ c }}</option>
            </select>
            <button type="button" class="secondary" @click="entryForm.newPlayer = false">Annuler</button>
          </template>
        </template>

        <input v-if="!entryForm.bye" v-model.number="entryForm.seed" aria-label="Tête de série" type="number" placeholder="Tête de série" />
        <select v-if="!entryForm.bye" v-model="entryForm.entryType" aria-label="Type d'entrée">
          <option value="">Entrée directe</option>
          <option value="WILD_CARD">Wild card (WC)</option>
          <option value="QUALIFIER">Qualifié (Q)</option>
          <option value="LUCKY_LOSER">Lucky loser (LL)</option>
          <option value="ALTERNATE">Remplaçant (ALT)</option>
          <option value="NEW_GENERATION">New Generation (NG)</option>
          <option value="SPECIAL_EXEMPT">Special exempt (SE)</option>
          <option value="PROTECTED_RANKING">Classement protégé (PR)</option>
          <option value="CUT_OFF">Repêché / cut-off (CO)</option>
        </select>
        <button type="submit">Ajouter</button>
      </form>
      <p v-if="qualifyingPick" class="field-hint">{{ qualifyingPick.hint }}</p>
      <p v-if="qualifyingPick && qualifyingResultsError" class="form-error">{{ qualifyingResultsError }}</p>
      <p v-if="error" class="form-error">{{ error }}</p>
      <p v-if="duplicateWarning" class="form-warning">{{ duplicateWarning }}</p>
    </div>
  </template>
  </template>

  <div v-if="scoreEditorMatch" class="score-editor" @click.self="scoreEditorMatch = null" @keydown.esc="scoreEditorMatch = null">
    <div class="card">
      <h3>Score du match</h3>
      <p class="matchup">{{ scoreEditorMatch.entry1.playerLastName }} vs {{ scoreEditorMatch.entry2.playerLastName }}</p>
      <label>
        <input v-model="scoreForm.winnerEntryId" type="radio" :value="scoreEditorMatch.entry1.id" />
        {{ scoreEditorMatch.entry1.playerLastName }} gagne
      </label>
      <label>
        <input v-model="scoreForm.winnerEntryId" type="radio" :value="scoreEditorMatch.entry2.id" />
        {{ scoreEditorMatch.entry2.playerLastName }} gagne
      </label>
      <input v-model="scoreForm.score" aria-label="Score" placeholder="Score set par set, ex: 63 46 63" />
      <p v-if="scoreForm.score" class="field-hint" style="margin-top:4px">Enregistré comme : {{ formatMatchScore(scoreForm.score) }}</p>
      <div class="inline">
        <button :disabled="savingScore" :aria-busy="savingScore" @click="submitScore">
          <span v-if="savingScore" class="spinner" aria-hidden="true"></span>{{ savingScore ? 'Enregistrement...' : 'Enregistrer' }}
        </button>
        <button class="secondary" @click="scoreEditorMatch = null">Annuler</button>
      </div>
      <p v-if="scoreError" class="form-error">{{ scoreError }}</p>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import api, { errorMessage } from '../services/api'
import LoadState from '../components/LoadState.vue'
import BracketView from '../components/BracketView.vue'
import RoundRobinView from '../components/RoundRobinView.vue'
import { categoryLabel, categoryTagClass, mandatorySlotLabel, formatMatchScore, countryFlagIso, COUNTRY_NAMES, SURFACES, SURFACE_LABELS, surfaceLabel } from '../labels'

const countryNames = COUNTRY_NAMES
const surfaces = SURFACES

const props = defineProps({ id: { type: [String, Number], required: true } })

const tournament = ref(null)
const players = ref([])
const error = ref('')
const duplicateWarning = ref('')

const activeTab = ref('main')
const drawTournament = ref(null)
const drawEntries = ref([])
const drawMatches = ref([])
const drawLoaded = ref(false)
const drawLoading = ref(false)
const drawError = ref('')
const pageLoading = ref(false)
const pageError = ref('')
const qualifyingResultsError = ref('')
const savingScore = ref(false)
const scoreError = ref('')
const roundRobin = ref(null)
const replaceError = ref('')

const entryForm = reactive({ drawPosition: null, bye: false, playerId: '', seed: null, entryType: '', newPlayer: false })
const newPlayerForm = reactive({ lastName: '', firstName: '', nationality: '' })
const scoreEditorMatch = ref(null)
const scoreForm = reactive({ score: '', winnerEntryId: null })

const mandatorySlots = ['AUSTRALIAN_OPEN', 'ROLAND_GARROS', 'WIMBLEDON', 'US_OPEN', 'ATP_FINALS',
  'INDIAN_WELLS', 'MIAMI', 'MONTE_CARLO', 'MADRID', 'ROME', 'CANADA', 'CINCINNATI', 'SHANGHAI', 'PARIS_BERCY']
const categories = ['GRAND_SLAM', 'MASTERS_1000', 'ATP_500', 'ATP_250', 'ATP_175', 'ATP_125', 'ATP_100', 'ATP_75', 'ATP_50', 'NEXT_GEN']

const router = useRouter()

const editing = ref(false)
const editError = ref('')
const savingEdit = ref(false)
const confirmDelete = ref(false)
const deleting = ref(false)
const deleteError = ref('')
const editForm = reactive({
  category: '', weekNumber: null, country: '', surface: '', indoor: null, mandatorySlot: '',
  qualifyingRound1Points: null, qualifyingRound2Points: null, runnerUpPoints: null,
  rounds: [], drawSize: null
})

const qualifForm = reactive({ drawSize: 24, rounds: [{ roundOrder: 1, roundLabel: 'Q1', points: 7 }, { roundOrder: 2, roundLabel: 'Q2', points: 13 }] })
const qualifRoundsCount = ref(2)
const qualifError = ref('')

watch(qualifRoundsCount, (n) => {
  n = Math.max(1, Math.min(4, n || 1))
  const rounds = []
  for (let i = 1; i <= n; i++) {
    const existing = qualifForm.rounds.find(r => r.roundOrder === i)
    rounds.push({ roundOrder: i, roundLabel: `Q${i}`, points: existing ? existing.points : 0 })
  }
  qualifForm.rounds = rounds
})

async function loadMain() {
  tournament.value = await api.getTournament(Number(props.id))
  players.value = await api.getPlayers()
}

// Matchs et bareme du tableau de qualifs, pour proposer directement les
// qualifies / lucky losers dans le tableau principal (plutot que la liste
// complete des joueurs).
const qualifyingMatches = ref([])
const qualifyingRoundCount = ref(0)

async function loadQualifyingResults() {
  const qid = tournament.value?.qualifyingTournamentId
  if (!qid) {
    qualifyingMatches.value = []
    qualifyingRoundCount.value = 0
    return
  }
  qualifyingResultsError.value = ''
  try {
    const [qt, qm] = await Promise.all([api.getTournament(qid), api.getMatches(qid)])
    qualifyingRoundCount.value = qt.rounds?.length ?? 0
    qualifyingMatches.value = qm
  } catch (e) {
    // Non bloquant : seule la liste des qualifies / lucky losers proposes manque.
    qualifyingMatches.value = []
    qualifyingRoundCount.value = 0
    qualifyingResultsError.value = errorMessage(e, 'Résultats des qualifs indisponibles : impossible de proposer les qualifiés.')
  }
}

function entryPlayer(e) {
  return e?.playerId ? { id: e.playerId, lastName: e.playerLastName, firstName: e.playerFirstName } : null
}

const qualifyingPick = computed(() => {
  if (activeTab.value !== 'main' || !tournament.value?.qualifyingTournamentId) return null
  const type = entryForm.entryType
  if (type !== 'QUALIFIER' && type !== 'LUCKY_LOSER') return null
  const lastRound = qualifyingMatches.value.filter(m =>
    m.roundOrder === qualifyingRoundCount.value && m.status === 'COMPLETED' && m.winnerEntryId)
  const inMainDraw = new Set(drawEntries.value.map(e => e.playerId).filter(Boolean))
  const byId = new Map()
  for (const m of lastRound) {
    const winner = [m.entry1, m.entry2].find(e => e?.id === m.winnerEntryId)
    const loser = [m.entry1, m.entry2].find(e => e && e.id !== m.winnerEntryId)
    const p = entryPlayer(type === 'QUALIFIER' ? winner : loser)
    if (p && !inMainDraw.has(p.id)) byId.set(p.id, p)
  }
  const list = [...byId.values()].sort((a, b) => a.lastName.localeCompare(b.lastName))
  return type === 'QUALIFIER'
    ? { players: list, placeholder: list.length ? 'Qualifié' : 'Aucun qualifié disponible',
        hint: 'Liste limitée aux vainqueurs du dernier tour des qualifs pas encore placés dans le tableau.' }
    : { players: list, placeholder: list.length ? 'Lucky loser' : 'Aucun lucky loser disponible',
        hint: 'Liste limitée aux perdants du dernier tour des qualifs pas encore placés dans le tableau.' }
})

const selectablePlayers = computed(() => qualifyingPick.value ? qualifyingPick.value.players : players.value)

watch(() => entryForm.entryType, () => {
  if (qualifyingPick.value) {
    entryForm.newPlayer = false
    if (!qualifyingPick.value.players.some(p => p.id === entryForm.playerId)) entryForm.playerId = ''
  }
})

// Tableau demande en dernier : une reponse arrivee apres un changement d'onglet est ignoree.
let drawRequest = null

async function loadDraw(tid) {
  drawRequest = tid
  drawLoaded.value = false
  drawError.value = ''
  if (!tid) {
    drawTournament.value = null
    drawEntries.value = []
    drawMatches.value = []
    drawLoaded.value = true
    return
  }
  drawLoading.value = true
  try {
    const [t, entries, m] = await Promise.all([api.getTournament(tid), api.getEntries(tid), api.getMatches(tid)])
    const rr = t.roundRobin ? await api.getRoundRobin(tid) : null
    if (drawRequest !== tid) return
    drawTournament.value = t
    drawEntries.value = entries
    drawMatches.value = m
    roundRobin.value = rr
    drawLoaded.value = true
  } catch (e) {
    if (drawRequest === tid) drawError.value = errorMessage(e, 'Impossible de charger le tableau.')
  } finally {
    if (drawRequest === tid) drawLoading.value = false
  }
}

async function switchTab(tab) {
  activeTab.value = tab
  const tid = tab === 'main' ? Number(props.id) : tournament.value?.qualifyingTournamentId
  await Promise.all([loadDraw(tid), tab === 'main' ? loadQualifyingResults() : Promise.resolve()])
}

async function createQualifying() {
  qualifError.value = ''
  try {
    await api.createQualifyingDraw(Number(props.id), { drawSize: qualifForm.drawSize, rounds: qualifForm.rounds })
    await loadMain()
    await switchTab('qualifying')
  } catch (e) {
    qualifError.value = errorMessage(e, 'Erreur lors de la création des qualifs.')
  }
}

function toggleEdit() {
  if (!editing.value && tournament.value) {
    editForm.category = tournament.value.category
    editForm.weekNumber = tournament.value.weekNumber
    editForm.country = tournament.value.country ?? ''
    editForm.surface = tournament.value.surface ?? ''
    editForm.indoor = tournament.value.indoor ?? null
    editForm.mandatorySlot = tournament.value.mandatorySlot ?? ''
    editForm.qualifyingRound1Points = tournament.value.qualifyingRound1Points
    editForm.qualifyingRound2Points = tournament.value.qualifyingRound2Points
    editForm.runnerUpPoints = tournament.value.runnerUpPoints
    editForm.rounds = tournament.value.rounds.map(r => ({ ...r }))
    editForm.drawSize = tournament.value.drawSize
    editError.value = ''
  }
  editing.value = !editing.value
}

async function saveEdit() {
  if (savingEdit.value) return
  savingEdit.value = true
  editError.value = ''
  try {
    // Si la taille du tableau change, le nombre/bareme des tours est
    // regenere cote backend (voir TournamentService.resizeDraw) : inutile (et
    // potentiellement incoherent) de renvoyer l'ancien detail par tour dans
    // ce cas, on laisse les nouveaux points par defaut de la categorie.
    const drawSizeChanged = editForm.drawSize && editForm.drawSize !== tournament.value.drawSize
    tournament.value = await api.updateTournament(Number(props.id), {
      category: editForm.category,
      weekNumber: editForm.weekNumber || null,
      country: editForm.country || null,
      surface: editForm.surface || null,
      indoor: editForm.indoor,
      mandatorySlot: editForm.mandatorySlot || null,
      qualifyingRound1Points: editForm.qualifyingRound1Points,
      qualifyingRound2Points: editForm.qualifyingRound2Points,
      runnerUpPoints: editForm.runnerUpPoints,
      rounds: drawSizeChanged ? null : editForm.rounds,
      drawSize: editForm.drawSize || null
    })
    editing.value = false
    if (activeTab.value === 'main') await loadDraw(Number(props.id))
  } catch (e) {
    editError.value = errorMessage(e, 'Erreur lors de la mise à jour du tournoi.')
  } finally {
    savingEdit.value = false
  }
}

// Meme principe que les autres apps : 1er appui = demande de confirmation sur
// le bouton, 2e appui = suppression. Le backend refuse si des joueurs sont deja
// places dans le tableau (ou ses qualifs) - voir TournamentService.delete.
async function removeTournament() {
  if (!confirmDelete.value) {
    confirmDelete.value = true
    deleteError.value = ''
    return
  }
  deleting.value = true
  try {
    await api.deleteTournament(Number(props.id))
    router.push('/')
  } catch (e) {
    deleteError.value = errorMessage(e, 'Erreur lors de la suppression du tournoi.')
    confirmDelete.value = false
  } finally {
    deleting.value = false
  }
}

function normName(s) {
  return (s ?? '').trim().toUpperCase()
}

/** Detecte un joueur deja existant avec le meme nom, et separement le cas exact (nom + prenom). */
function findDuplicatePlayer(lastName, firstName) {
  const ln = normName(lastName)
  const fn = normName(firstName)
  const sameLastName = players.value.filter(p => normName(p.lastName) === ln)
  const exact = sameLastName.find(p => normName(p.firstName) === fn)
  return { sameLastName, exact }
}

async function submitEntry() {
  error.value = ''
  duplicateWarning.value = ''
  try {
    let playerId = entryForm.playerId
    if (!entryForm.bye && entryForm.newPlayer) {
      const { sameLastName, exact } = findDuplicatePlayer(newPlayerForm.lastName, newPlayerForm.firstName)
      if (exact) {
        error.value = `${exact.lastName} ${exact.firstName ?? ''} existe déjà : impossible d'ajouter un doublon (même nom et prénom).`
        return
      }
      if (sameLastName.length) {
        duplicateWarning.value = `Attention : un joueur nommé ${sameLastName[0].lastName} existe déjà (prénom${sameLastName.length > 1 ? 's' : ''} : ${sameLastName.map(p => p.firstName ?? '—').join(', ')}). Vérifie qu'il ne s'agit pas d'un doublon.`
      }

      const created = await api.createPlayer({
        lastName: newPlayerForm.lastName,
        firstName: newPlayerForm.firstName,
        nationality: newPlayerForm.nationality
      })
      playerId = created.id
      players.value = await api.getPlayers()
    }

    await api.createEntry(drawTournament.value.id, {
      playerId: entryForm.bye ? null : playerId,
      drawPosition: entryForm.drawPosition,
      seed: entryForm.seed || null,
      entryType: entryForm.entryType || null,
      bye: entryForm.bye
    })
    entryForm.drawPosition = null
    entryForm.bye = false
    entryForm.playerId = ''
    entryForm.seed = null
    entryForm.entryType = ''
    entryForm.newPlayer = false
    newPlayerForm.lastName = ''
    newPlayerForm.firstName = ''
    newPlayerForm.nationality = ''
    await loadDraw(drawTournament.value.id)
  } catch (e) {
    error.value = errorMessage(e, "Erreur lors de l'ajout au tableau.")
  }
}

async function removeEntry(entry) {
  const label = entry.bye ? 'ce bye' : `${entry.playerLastName} ${entry.playerFirstName ?? ''}`.trim()
  if (!confirm(`Retirer ${label} de la position ${entry.drawPosition} ?`)) return
  error.value = ''
  try {
    await api.deleteEntry(drawTournament.value.id, entry.id)
    await loadDraw(drawTournament.value.id)
  } catch (e) {
    error.value = errorMessage(e, "Erreur lors du retrait de l'entrée.")
  }
}

function openScoreEditor(match) {
  scoreEditorMatch.value = match
  scoreForm.score = match.score ?? ''
  scoreForm.winnerEntryId = match.winnerEntryId ?? null
  scoreError.value = ''
}

async function submitScore() {
  if (!scoreForm.winnerEntryId || savingScore.value) return
  const score = formatMatchScore(scoreForm.score) || null
  savingScore.value = true
  scoreError.value = ''
  try {
    await api.recordScore(scoreEditorMatch.value.id, { score, winnerEntryId: scoreForm.winnerEntryId })
  } catch (e) {
    // La fenetre reste ouverte avec la saisie, pour corriger ou reessayer.
    scoreError.value = errorMessage(e, "Erreur lors de l'enregistrement du score.")
    return
  } finally {
    savingScore.value = false
  }
  scoreEditorMatch.value = null
  await loadDraw(drawTournament.value.id)
}

async function replacePlayer(payload) {
  replaceError.value = ''
  try {
    await api.replaceRoundRobinPlayer(drawTournament.value.id, payload)
    await loadDraw(drawTournament.value.id)
  } catch (e) {
    replaceError.value = errorMessage(e, 'Erreur lors du remplacement.')
  }
}

async function init() {
  pageLoading.value = true
  pageError.value = ''
  tournament.value = null
  try {
    await loadMain()
  } catch (e) {
    pageError.value = e.response?.status === 404 ? 'Tournoi introuvable.' : errorMessage(e, 'Impossible de charger le tournoi.')
    return
  } finally {
    pageLoading.value = false
  }
  await switchTab('main')
}

watch(() => props.id, init)
onMounted(init)
</script>
