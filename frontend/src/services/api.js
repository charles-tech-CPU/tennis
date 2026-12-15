import axios from 'axios'

// Ports du backend : HTTP en LAN (http://<ip>), HTTPS via Tailscale
// (https://serveur-foyer.tail0af124.ts.net).
const PORT_BACKEND_HTTP = 8082
const PORT_BACKEND_HTTPS = 8382

// L'API suit le protocole de la page : une page HTTPS qui appelle une API HTTP est
// bloquee par le navigateur ("contenu mixte").
const API_ORIGIN = window.location.protocol === 'https:'
  ? `https://${window.location.hostname}:${PORT_BACKEND_HTTPS}`
  : `http://${window.location.hostname}:${PORT_BACKEND_HTTP}`

// Au-dela, la requete est abandonnee avec un message clair au lieu d'un
// chargement infini (le backend coupe lui-meme une requete SQL a 15 s).
export const API_TIMEOUT_MS = 20000

const client = axios.create({ baseURL: `${API_ORIGIN}/api`, timeout: API_TIMEOUT_MS })

// Chaque echec d'appel est trace dans la console avec l'appel en cause, puis
// relaye a l'ecran qui l'affiche (voir errorMessage).
client.interceptors.response.use(undefined, (error) => {
  const { method = '?', url = '?', params } = error.config ?? {}
  const status = error.response?.status ?? error.code ?? 'reseau'
  console.error(`[API] ${method.toUpperCase()} ${url}`, params ?? '', '->', status, error.response?.data?.error ?? error.message)
  return Promise.reject(error)
})

/**
 * Message a afficher pour un appel en echec : delai depasse, serveur
 * injoignable, sinon le message renvoye par le backend ({"error": ...}),
 * sinon le message par defaut de l'ecran.
 */
export function errorMessage(error, fallback) {
  if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') {
    return `Le serveur ne répond pas (délai de ${API_TIMEOUT_MS / 1000} s dépassé). Réessaie dans un instant.`
  }
  if (error?.isAxiosError && !error.response) {
    return 'Serveur injoignable : vérifie ta connexion ou que le backend est démarré.'
  }
  return error?.response?.data?.error ?? fallback
}

export default {
  // Joueurs
  getPlayers() {
    return client.get('/players').then(r => r.data)
  },
  createPlayer(payload) {
    return client.post('/players', payload).then(r => r.data)
  },
  updatePlayer(id, payload) {
    return client.put(`/players/${id}`, payload).then(r => r.data)
  },
  togglePlayerFavorite(id) {
    return client.patch(`/players/${id}/favorite`).then(r => r.data)
  },
  getPlayerProfile(id) {
    return client.get(`/players/${id}/profile`).then(r => r.data)
  },
  getPlayerRankingHistory(id, season) {
    return client.get(`/players/${id}/ranking-history`, { params: { season } }).then(r => r.data)
  },

  // Tournois
  getTournaments() {
    return client.get('/tournaments').then(r => r.data)
  },
  getTournament(id) {
    return client.get(`/tournaments/${id}`).then(r => r.data)
  },
  createTournament(payload) {
    return client.post('/tournaments', payload).then(r => r.data)
  },
  updateTournament(id, payload) {
    return client.put(`/tournaments/${id}`, payload).then(r => r.data)
  },
  deleteTournament(id) {
    return client.delete(`/tournaments/${id}`)
  },
  createQualifyingDraw(id, payload) {
    return client.post(`/tournaments/${id}/qualifying`, payload).then(r => r.data)
  },

  // Entrees (tableau)
  getEntries(tournamentId) {
    return client.get(`/tournaments/${tournamentId}/entries`).then(r => r.data)
  },
  createEntry(tournamentId, payload) {
    return client.post(`/tournaments/${tournamentId}/entries`, payload).then(r => r.data)
  },
  deleteEntry(tournamentId, entryId) {
    return client.delete(`/tournaments/${tournamentId}/entries/${entryId}`)
  },

  // Matchs
  getMatches(tournamentId) {
    return client.get(`/tournaments/${tournamentId}/matches`).then(r => r.data)
  },
  recordScore(matchId, payload) {
    return client.put(`/matches/${matchId}/score`, payload).then(r => r.data)
  },

  // Poules (ATP Finals)
  getRoundRobin(tournamentId) {
    return client.get(`/tournaments/${tournamentId}/round-robin`).then(r => r.data)
  },
  replaceRoundRobinPlayer(tournamentId, payload) {
    return client.post(`/tournaments/${tournamentId}/round-robin/replacements`, payload).then(r => r.data)
  },

  // Classement
  getRanking() {
    return client.get('/ranking').then(r => r.data)
  },

  // Face a face
  getHeadToHead(player1Id, player2Id) {
    return client.get('/head-to-head', { params: { player1Id, player2Id } }).then(r => r.data)
  },

  // Stats
  getStats(season) {
    return client.get('/stats', { params: { season } }).then(r => r.data)
  },

  // Coupe Davis / United Cup (competition = DAVIS_CUP ou UNITED_CUP)
  getTeamTies(competition, season) {
    return client.get('/team-ties', { params: { competition, season } }).then(r => r.data)
  },
  updateTeamRubber(tieId, rubberOrder, payload) {
    return client.put(`/team-ties/${tieId}/rubbers/${rubberOrder}`, payload).then(r => r.data)
  },
  getTeamSeasons(competition) {
    return client.get('/team-ties/seasons', { params: { competition } }).then(r => r.data)
  },
  createTeamTie(payload) {
    return client.post('/team-ties', payload).then(r => r.data)
  },
  updateTeamTie(tieId, payload) {
    return client.put(`/team-ties/${tieId}`, payload).then(r => r.data)
  },
  deleteTeamTie(tieId) {
    return client.delete(`/team-ties/${tieId}`)
  },
  createTeamBracket(payload) {
    return client.post('/team-ties/bracket', payload).then(r => r.data)
  },
  deleteTeamBracket(competition, season) {
    return client.delete('/team-ties/bracket', { params: { competition, season } })
  }
}
