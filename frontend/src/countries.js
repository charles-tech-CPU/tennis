/*
 * Referentiel des pays : les 249 codes ISO 3166-1 alpha-2, chacun associe a un
 * nom francais en majuscules sans accents (convention des donnees existantes :
 * la nationalite d'un joueur et le pays d'un tournoi sont stockes en base sous
 * ce nom, pas sous le code). Le code sert a afficher le drapeau SVG du package
 * "flag-icons" (classe CSS "fi fi-xx").
 *
 * Quand un pays figurait deja dans l'ancienne liste restreinte, son nom
 * historique est conserve tel quel (USA, HOLLANDE, COREE, EAU, NEW ZELAND...) :
 * les fiches existantes continuent ainsi de correspondre exactement a une
 * entree de la liste, et les regroupements par pays (stats, filtre du
 * classement) ne se retrouvent pas coupes en deux.
 */
export const ISO_COUNTRIES = [
  ['ad', 'ANDORRE'], ['ae', 'EAU'], ['af', 'AFGHANISTAN'], ['ag', 'ANTIGUA ET BARBUDA'],
  ['ai', 'ANGUILLA'], ['al', 'ALBANIE'], ['am', 'ARMENIE'], ['ao', 'ANGOLA'],
  ['aq', 'ANTARCTIQUE'], ['ar', 'ARGENTINE'], ['as', 'SAMOA AMERICAINES'], ['at', 'AUTRICHE'],
  ['au', 'AUSTRALIE'], ['aw', 'ARUBA'], ['ax', 'ILES ALAND'], ['az', 'AZERBAIDJAN'],
  ['ba', 'BOSNIE'], ['bb', 'BARBADE'], ['bd', 'BANGLADESH'], ['be', 'BELGIQUE'],
  ['bf', 'BURKINA FASO'], ['bg', 'BULGARIE'], ['bh', 'BAHREIN'], ['bi', 'BURUNDI'],
  ['bj', 'BENIN'], ['bl', 'SAINT BARTHELEMY'], ['bm', 'BERMUDES'], ['bn', 'BRUNEI'],
  ['bo', 'BOLIVIE'], ['bq', 'PAYS BAS CARIBEENS'], ['br', 'BRESIL'], ['bs', 'BAHAMAS'],
  ['bt', 'BHOUTAN'], ['bv', 'ILE BOUVET'], ['bw', 'BOTSWANA'], ['by', 'BIELORUSSIE'],
  ['bz', 'BELIZE'], ['ca', 'CANADA'], ['cc', 'ILES COCOS'], ['cd', 'RD CONGO'],
  ['cf', 'CENTRAFRIQUE'], ['cg', 'CONGO'], ['ch', 'SUISSE'], ['ci', 'COTE IVOIRE'],
  ['ck', 'ILES COOK'], ['cl', 'CHILI'], ['cm', 'CAMEROUN'], ['cn', 'CHINE'],
  ['co', 'COLOMBIE'], ['cr', 'COSTA RICA'], ['cu', 'CUBA'], ['cv', 'CAP VERT'],
  ['cw', 'CURACAO'], ['cx', 'ILE CHRISTMAS'], ['cy', 'CHYPRE'], ['cz', 'TCHEQUIE'],
  ['de', 'ALLEMAGNE'], ['dj', 'DJIBOUTI'], ['dk', 'DANEMARK'], ['dm', 'DOMINIQUE'],
  ['do', 'REPUBLIQUE DOMINICAINE'], ['dz', 'ALGERIE'], ['ec', 'EQUATEUR'], ['ee', 'ESTONIE'],
  ['eg', 'EGYPTE'], ['eh', 'SAHARA OCCIDENTAL'], ['er', 'ERYTHREE'], ['es', 'ESPAGNE'],
  ['et', 'ETHIOPIE'], ['fi', 'FINLANDE'], ['fj', 'FIDJI'], ['fk', 'ILES MALOUINES'],
  ['fm', 'MICRONESIE'], ['fo', 'ILES FEROE'], ['fr', 'FRANCE'], ['ga', 'GABON'],
  ['gb', 'GRANDE BRETAGNE'], ['gd', 'GRENADE'], ['ge', 'GEORGIE'], ['gf', 'GUYANE'],
  ['gg', 'GUERNESEY'], ['gh', 'GHANA'], ['gi', 'GIBRALTAR'], ['gl', 'GROENLAND'],
  ['gm', 'GAMBIE'], ['gn', 'GUINEE'], ['gp', 'GUADELOUPE'], ['gq', 'GUINEE EQUATORIALE'],
  ['gr', 'GRECE'], ['gs', 'GEORGIE DU SUD ET ILES SANDWICH'], ['gt', 'GUATEMALA'], ['gu', 'GUAM'],
  ['gw', 'GUINEE BISSAU'], ['gy', 'GUYANA'], ['hk', 'HONG KONG'], ['hm', 'ILES HEARD ET MACDONALD'],
  ['hn', 'HONDURAS'], ['hr', 'CROATIE'], ['ht', 'HAITI'], ['hu', 'HONGRIE'],
  ['id', 'INDONESIE'], ['ie', 'IRLANDE'], ['il', 'ISRAEL'], ['im', 'ILE DE MAN'],
  ['in', 'INDE'], ['io', 'TERRITOIRE BRITANNIQUE OCEAN INDIEN'], ['iq', 'IRAK'], ['ir', 'IRAN'],
  ['is', 'ISLANDE'], ['it', 'ITALIE'], ['je', 'JERSEY'], ['jm', 'JAMAIQUE'],
  ['jo', 'JORDANIE'], ['jp', 'JAPON'], ['ke', 'KENYA'], ['kg', 'KIRGHIZISTAN'],
  ['kh', 'CAMBODGE'], ['ki', 'KIRIBATI'], ['km', 'COMORES'], ['kn', 'SAINT KITTS ET NEVIS'],
  ['kp', 'COREE DU NORD'], ['kr', 'COREE'], ['kw', 'KOWEIT'], ['ky', 'ILES CAIMANS'],
  ['kz', 'KAZAKHSTAN'], ['la', 'LAOS'], ['lb', 'LIBAN'], ['lc', 'SAINTE LUCIE'],
  ['li', 'LIECHTENSTEIN'], ['lk', 'SRI LANKA'], ['lr', 'LIBERIA'], ['ls', 'LESOTHO'],
  ['lt', 'LITUANIE'], ['lu', 'LUXEMBOURG'], ['lv', 'LETTONIE'], ['ly', 'LIBYE'],
  ['ma', 'MAROC'], ['mc', 'MONACO'], ['md', 'MOLDAVIE'], ['me', 'MONTENEGRO'],
  ['mf', 'SAINT MARTIN'], ['mg', 'MADAGASCAR'], ['mh', 'ILES MARSHALL'], ['mk', 'MACEDOINE'],
  ['ml', 'MALI'], ['mm', 'MYANMAR'], ['mn', 'MONGOLIE'], ['mo', 'MACAO'],
  ['mp', 'ILES MARIANNES DU NORD'], ['mq', 'MARTINIQUE'], ['mr', 'MAURITANIE'], ['ms', 'MONTSERRAT'],
  ['mt', 'MALTE'], ['mu', 'MAURICE'], ['mv', 'MALDIVES'], ['mw', 'MALAWI'],
  ['mx', 'MEXIQUE'], ['my', 'MALAISIE'], ['mz', 'MOZAMBIQUE'], ['na', 'NAMIBIE'],
  ['nc', 'NOUVELLE CALEDONIE'], ['ne', 'NIGER'], ['nf', 'ILE NORFOLK'], ['ng', 'NIGERIA'],
  ['ni', 'NICARAGUA'], ['nl', 'HOLLANDE'], ['no', 'NORVEGE'], ['np', 'NEPAL'],
  ['nr', 'NAURU'], ['nu', 'NIUE'], ['nz', 'NEW ZELAND'], ['om', 'OMAN'],
  ['pa', 'PANAMA'], ['pe', 'PEROU'], ['pf', 'POLYNESIE FRANCAISE'], ['pg', 'PAPOUASIE NOUVELLE GUINEE'],
  ['ph', 'PHILIPPINES'], ['pk', 'PAKISTAN'], ['pl', 'POLOGNE'], ['pm', 'SAINT PIERRE ET MIQUELON'],
  ['pn', 'ILES PITCAIRN'], ['pr', 'PORTO RICO'], ['ps', 'PALESTINE'], ['pt', 'PORTUGAL'],
  ['pw', 'PALAOS'], ['py', 'PARAGUAY'], ['qa', 'QATAR'], ['re', 'LA REUNION'],
  ['ro', 'ROUMANIE'], ['rs', 'SERBIE'], ['ru', 'RUSSIE'], ['rw', 'RWANDA'],
  ['sa', 'ARABIE SAOUDITE'], ['sb', 'ILES SALOMON'], ['sc', 'SEYCHELLES'], ['sd', 'SOUDAN'],
  ['se', 'SUEDE'], ['sg', 'SINGAPOUR'], ['sh', 'SAINTE HELENE'], ['si', 'SLOVENIE'],
  ['sj', 'SVALBARD ET JAN MAYEN'], ['sk', 'SLOVAQUIE'], ['sl', 'SIERRA LEONE'], ['sm', 'SAINT MARIN'],
  ['sn', 'SENEGAL'], ['so', 'SOMALIE'], ['sr', 'SURINAME'], ['ss', 'SOUDAN DU SUD'],
  ['st', 'SAO TOME ET PRINCIPE'], ['sv', 'SALVADOR'], ['sx', 'SINT MAARTEN'], ['sy', 'SYRIE'],
  ['sz', 'ESWATINI'], ['tc', 'ILES TURQUES ET CAIQUES'], ['td', 'TCHAD'], ['tf', 'TERRES AUSTRALES FRANCAISES'],
  ['tg', 'TOGO'], ['th', 'THAILANDE'], ['tj', 'TADJIKISTAN'], ['tk', 'TOKELAU'],
  ['tl', 'TIMOR ORIENTAL'], ['tm', 'TURKMENISTAN'], ['tn', 'TUNISIE'], ['to', 'TONGA'],
  ['tr', 'TURQUIE'], ['tt', 'TRINITE ET TOBAGO'], ['tv', 'TUVALU'], ['tw', 'TAIWAN'],
  ['tz', 'TANZANIE'], ['ua', 'UKRAINE'], ['ug', 'OUGANDA'], ['um', 'ILES MINEURES ELOIGNEES DES ETATS UNIS'],
  ['us', 'USA'], ['uy', 'URUGUAY'], ['uz', 'OUZBEKISTAN'], ['va', 'VATICAN'],
  ['vc', 'SAINT VINCENT ET LES GRENADINES'], ['ve', 'VENEZUELA'], ['vg', 'ILES VIERGES'], ['vi', 'ILES VIERGES AMERICAINES'],
  ['vn', 'VIETNAM'], ['vu', 'VANUATU'], ['wf', 'WALLIS ET FUTUNA'], ['ws', 'SAMOA'],
  ['ye', 'YEMEN'], ['yt', 'MAYOTTE'], ['za', 'AFRIQUE SUD'], ['zm', 'ZAMBIE'],
  ['zw', 'ZIMBABWE']
]

/*
 * Hors ISO 3166-1 mais utiles au tennis : nations du Royaume-Uni (deja
 * utilisees dans les donnees : ANGLETERRE, ECOSSE) et Kosovo. Proposees dans
 * les listes au meme titre que les pays ISO.
 */
export const EXTRA_COUNTRIES = [
  ['gb-eng', 'ANGLETERRE'], ['gb-sct', 'ECOSSE'], ['gb-wls', 'PAYS DE GALLES'],
  ['gb-nir', 'IRLANDE DU NORD'], ['xk', 'KOSOVO']
]

/*
 * Orthographes alternatives : reconnues pour afficher le bon drapeau, mais pas
 * proposees dans les listes (pour ne pas creer deux noms pour un meme pays).
 * DOMINQUE / TUNSIE sont des fautes de frappe deja presentes dans des donnees
 * importees.
 */
export const COUNTRY_ALIASES = {
  DOMINQUE: 'dm', TUNSIE: 'tn',
  'PAYS BAS': 'nl', 'ETATS UNIS': 'us', 'COREE DU SUD': 'kr', 'EMIRATS ARABES UNIS': 'ae',
  'NOUVELLE ZELANDE': 'nz', 'ROYAUME UNI': 'gb', 'BOSNIE HERZEGOVINE': 'ba',
  'MACEDOINE DU NORD': 'mk', 'REPUBLIQUE TCHEQUE': 'cz', BELARUS: 'by'
}
