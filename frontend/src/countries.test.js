// Tests du referentiel des pays - "npm test" (runner integre a Node, sans dependance).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { ISO_COUNTRIES, EXTRA_COUNTRIES, COUNTRY_ALIASES } from './countries.js'
import { countryFlagIso, countryOptions, COUNTRY_NAMES } from './labels.js'

const FLAG_DIR = new URL('../node_modules/flag-icons/flags/4x3/', import.meta.url)
const availableFlags = new Set(readdirSync(FLAG_DIR).map(f => f.replace(/\.svg$/, '')))
// Codes a 2 lettres de flag-icons qui ne sont pas des pays ISO 3166-1.
const NON_ISO_FLAGS = new Set(['cp', 'dg', 'eu', 'ic', 'pc', 'un', 'xk', 'xx'])

test('la liste couvre les 249 codes ISO 3166-1 alpha-2, sans doublon', () => {
  const codes = ISO_COUNTRIES.map(([code]) => code)
  assert.equal(codes.length, 249)
  assert.equal(new Set(codes).size, codes.length)
  const expected = [...availableFlags].filter(c => c.length === 2 && !NON_ISO_FLAGS.has(c)).sort()
  assert.deepEqual([...codes].sort(), expected)
})

test('chaque pays propose a un drapeau disponible dans flag-icons', () => {
  for (const [code, name] of [...ISO_COUNTRIES, ...EXTRA_COUNTRIES]) {
    assert.ok(availableFlags.has(code), `${name} -> ${code}`)
    assert.equal(countryFlagIso(name), code, name)
  }
  for (const code of Object.values(COUNTRY_ALIASES)) assert.ok(availableFlags.has(code), code)
})

test('les noms sont uniques, en majuscules sans accents', () => {
  assert.equal(new Set(COUNTRY_NAMES).size, COUNTRY_NAMES.length)
  for (const name of COUNTRY_NAMES) assert.match(name, /^[A-Z ]+$/, name)
  for (const alias of Object.keys(COUNTRY_ALIASES)) assert.ok(!COUNTRY_NAMES.includes(alias), alias)
})

test("chaque nom de l'ancienne liste garde son drapeau", () => {
  const legacy = {
    'AFRIQUE SUD': 'za', ALGERIE: 'dz', ALLEMAGNE: 'de', ANGLETERRE: 'gb-eng', ARGENTINE: 'ar', ARUBA: 'aw',
    AUSTRALIE: 'au', AUTRICHE: 'at', BAHAMAS: 'bs', BAHREIN: 'bh', BARBADE: 'bb', BELGIQUE: 'be', BERMUDES: 'bm',
    BIELORUSSIE: 'by', BOLIVIE: 'bo', BOSNIE: 'ba', BOTSWANA: 'bw', BRESIL: 'br', BULGARIE: 'bg', BURUNDI: 'bi',
    CANADA: 'ca', CHILI: 'cl', CHINE: 'cn', CHYPRE: 'cy', COLOMBIE: 'co', COREE: 'kr', 'COSTA RICA': 'cr',
    'COTE IVOIRE': 'ci', CROATIE: 'hr', DANEMARK: 'dk', DOMINIQUE: 'dm', DOMINQUE: 'dm', EAU: 'ae', ECOSSE: 'gb-sct',
    EGYPTE: 'eg', EQUATEUR: 'ec', ESPAGNE: 'es', ESTONIE: 'ee', FINLANDE: 'fi', FRANCE: 'fr', GEORGIE: 'ge',
    'GRANDE BRETAGNE': 'gb', GRECE: 'gr', HOLLANDE: 'nl', 'HONG KONG': 'hk', HONGRIE: 'hu', INDE: 'in',
    INDONESIE: 'id', IRAN: 'ir', IRLANDE: 'ie', ISRAEL: 'il', ITALIE: 'it', JAMAIQUE: 'jm', JAPON: 'jp',
    KAZAKHSTAN: 'kz', LETTONIE: 'lv', LIBAN: 'lb', LITUANIE: 'lt', LUXEMBOURG: 'lu', MACEDOINE: 'mk',
    MALAISIE: 'my', MALTE: 'mt', MAROC: 'ma', MEXIQUE: 'mx', MOLDAVIE: 'md', MONACO: 'mc', NEPAL: 'np',
    'NEW ZELAND': 'nz', NIGERIA: 'ng', NORVEGE: 'no', OUZBEKISTAN: 'uz', PAKISTAN: 'pk', PARAGUAY: 'py',
    PEROU: 'pe', POLOGNE: 'pl', PORTUGAL: 'pt', QATAR: 'qa', 'RD CONGO': 'cd', 'REPUBLIQUE DOMINICAINE': 'do',
    ROUMANIE: 'ro', RUSSIE: 'ru', 'SAINT MARIN': 'sm', SERBIE: 'rs', SLOVAQUIE: 'sk', SLOVENIE: 'si',
    SUEDE: 'se', SUISSE: 'ch', TAIWAN: 'tw', TCHEQUIE: 'cz', THAILANDE: 'th', TUNISIE: 'tn', TUNSIE: 'tn',
    TURQUIE: 'tr', UKRAINE: 'ua', URUGUAY: 'uy', USA: 'us', VENEZUELA: 've', VIETNAM: 'vn', ZIMBABWE: 'zw',
    'ILES VIERGES': 'vg'
  }
  for (const [name, code] of Object.entries(legacy)) {
    assert.equal(countryFlagIso(name), code, name)
    if (name !== 'DOMINQUE' && name !== 'TUNSIE') assert.ok(COUNTRY_NAMES.includes(name), name)
  }
})

test('des pays absents de l ancienne liste ont maintenant un drapeau', () => {
  assert.equal(countryFlagIso('TOGO'), 'tg')
  assert.equal(countryFlagIso('CONGO'), 'cg')
  assert.equal(countryFlagIso('KOSOVO'), 'xk')
})

test('la recherche du drapeau tolere casse, accents et tirets, et renvoie vide sinon', () => {
  assert.equal(countryFlagIso('  france '), 'fr')
  assert.equal(countryFlagIso("Côte-d'Ivoire"), '')
  assert.equal(countryFlagIso('Côte Ivoire'), 'ci')
  assert.equal(countryFlagIso('Pays-Bas'), 'nl')
  assert.equal(countryFlagIso('ATLANTIDE'), '')
  assert.equal(countryFlagIso(null), '')
  assert.equal(countryFlagIso(''), '')
})

test('une valeur actuelle hors liste reste proposee (jamais effacee en silence)', () => {
  assert.equal(countryOptions(''), COUNTRY_NAMES)
  assert.equal(countryOptions('FRANCE'), COUNTRY_NAMES)
  const opts = countryOptions('DOMINQUE')
  assert.equal(opts[0], 'DOMINQUE')
  assert.equal(opts.length, COUNTRY_NAMES.length + 1)
})
