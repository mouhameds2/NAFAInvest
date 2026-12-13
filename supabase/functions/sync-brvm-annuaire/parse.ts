// Lecture des pages publiques de brvm.org pour l'annuaire du marché :
// sociétés cotées (et secteurs), obligations, OPCVM/FCP et SGI.

export type Company = {
  symbol: string
  name: string
  country: string | null
  sector: string | null
  last_price: number | null
  previous_price: number | null
  open_price: number | null
  change: number | null
  volume: number | null
}
export type Report = { url: string; symbol: string; title: string; published_on: string | null }
export type Bond = {
  code: string
  name: string
  issuer_type: string
  rate: number | null
  start_year: number | null
  end_year: number | null
  issue_date: string | null
  last_coupon_date: string | null
  last_coupon: number | null
  price: number | null
  accrued_coupon: number | null
}
export type Announcement = {
  url: string
  symbol: string
  category: string
  title: string
  published_on: string | null
}
export type DividendRow = {
  symbol: string
  fiscal_year: number
  amount: number
  payment_date: string | null
  ex_date: string | null
  notice_url: string | null
  source: 'brvm'
}
export type Fund = {
  name: string
  fund_type: string
  manager: string
  depositary: string | null
  manager_country: string | null
  fund_country: string | null
  allocation: string | null
  periodicity: string | null
}
export type Broker = {
  name: string
  country: string | null
  address: string | null
  po_box: string | null
  email: string | null
  phone: string | null
  website: string | null
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  lt: '<',
  gt: '>',
  rsquo: '’',
  lsquo: '‘',
  eacute: 'é',
  egrave: 'è',
  ecirc: 'ê',
  agrave: 'à',
  ccedil: 'ç',
  ocirc: 'ô',
  icirc: 'î',
}

export function clean(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (match, name) => ENTITIES[name.toLowerCase()] ?? match)
    .replace(/\s+/g, ' ')
    .trim()
}

/** Tableaux de la page : liste de lignes, chaque ligne = cellules nettoyées. */
export function tables(html: string): string[][][] {
  return [...html.matchAll(/<table[\s\S]*?<\/table>/gi)].map((table) =>
    [...table[0].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)]
      .map((row) => [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((cell) => clean(cell[1])))
      .filter((cells) => cells.length > 0),
  )
}

function findTable(html: string, firstHeader: string): string[][] {
  const table = tables(html).find((rows) => rows[0]?.[0]?.toLowerCase().startsWith(firstHeader.toLowerCase()))
  if (!table)
    throw new Error(`Tableau « ${firstHeader} » introuvable : la structure de brvm.org a peut-être changé.`)
  return table.slice(1)
}

const toIsoDate = (value: string | undefined): string | null => {
  const match = value?.match(/(\d{2})\/(\d{2})\/(\d{4})/)
  return match ? `${match[3]}-${match[2]}-${match[1]}` : null
}

const toNumber = (value: string | undefined): number | null => {
  if (!value) return null
  const parsed = Number(value.replace(/\s/g, '').replace(',', '.'))
  return Number.isFinite(parsed) ? parsed : null
}

const COUNTRIES: [RegExp, string][] = [
  [/C[OÔ]TE D['’ ]?IVOIRE$/i, "Côte d'Ivoire"],
  [/S[EÉ]N[EÉ]GAL$/i, 'Sénégal'],
  [/B[EÉ]NIN$/i, 'Bénin'],
  [/BURKINA FASO$/i, 'Burkina Faso'],
  [/MALI$/i, 'Mali'],
  [/NIGER$/i, 'Niger'],
  [/TOGO$/i, 'Togo'],
  [/GUIN[EÉ]E[- ]BISSAU$/i, 'Guinée-Bissau'],
]

/** Sociétés cotées (page « Toutes ») ; le pays se lit en fin de nom chez la BRVM. */
export function parseCompanies(html: string): Company[] {
  return findTable(html, 'Symbole').map((cells) => {
    // Nom complet conservé (« BANK OF AFRICA BENIN » ≠ « BANK OF AFRICA MALI »).
    // Colonnes : symbole, nom, volume, cours veille, ouverture, clôture, variation.
    const name = cells[1]
    const country = COUNTRIES.find(([pattern]) => pattern.test(name))?.[1] ?? null
    return {
      symbol: cells[0].toUpperCase(),
      name,
      country,
      sector: null,
      last_price: toNumber(cells[5]),
      previous_price: toNumber(cells[3]),
      open_price: toNumber(cells[4]),
      change: toNumber(cells[6]),
      volume: toNumber(cells[2]),
    }
  })
}

/** Symboles d'une page de secteur. */
export function parseSectorSymbols(html: string): string[] {
  return findTable(html, 'Symbole').map((cells) => cells[0].toUpperCase())
}

function issuerType(code: string, name: string): string {
  if (/^F[A-Z]/.test(code) && /FCTC|FIDELIS/i.test(name)) return 'Titrisation'
  if (/^(TP|EO|SUK)/.test(code) || /^ETAT|TRESOR PUBLIC|SUKUK/i.test(name)) return 'État'
  if (/^(BOAD|BIDC|CRRH|SHAF|AFHB)/.test(code)) return 'Organisme régional'
  return 'Entreprise'
}

export function parseBonds(html: string): Bond[] {
  return findTable(html, 'Code obligation').map((cells) => {
    const [code, name, issueDate, , price, accrued, lastPayment] = cells
    const rate = name.match(/(\d+(?:[.,]\d+)?)\s*%/)
    const years = name.match(/(\d{4})\s*-\s*(\d{4})/)
    const coupon = (lastPayment ?? '').match(/(\d{2}\/\d{2}\/\d{4})\s*\/\s*([\d\s,.]+)/)
    return {
      code: code.toUpperCase(),
      name,
      issuer_type: issuerType(code.toUpperCase(), name),
      rate: rate ? toNumber(rate[1]) : null,
      start_year: years ? Number(years[1]) : null,
      end_year: years ? Number(years[2]) : null,
      issue_date: toIsoDate(issueDate),
      last_coupon_date: toIsoDate(coupon?.[1]),
      last_coupon: toNumber(coupon?.[2]),
      price: toNumber(price),
      accrued_coupon: toNumber(accrued),
    }
  })
}

const ALLOCATIONS: Record<string, string> = {
  A: 'Actions',
  OMLT: 'Obligataire',
  D: 'Diversifié',
  OCT: 'Monétaire',
}

const PLACEHOLDER = /^(Asset Corp|X Amanager|BankCorp|City)$/i

export function parseFunds(html: string): Fund[] {
  const seen = new Set<string>()
  const funds: Fund[] = []
  for (const cells of findTable(html, 'Nom')) {
    let [name, type, manager, depositary, managerCountry, fundCountry, allocation, periodicity] = cells
    if (!name || PLACEHOLDER.test(manager ?? '') || PLACEHOLDER.test(depositary ?? '')) continue
    // Ligne décalée sur brvm.org : le nom du fonds est répété à la place du gestionnaire.
    if (manager === name) {
      manager = depositary
      depositary = null as unknown as string
    }
    const key = `${name.toUpperCase()}|${(manager ?? '').toUpperCase()}`
    if (seen.has(key)) continue
    seen.add(key)
    funds.push({
      name,
      fund_type: type || (/^FCPE/i.test(name) ? 'FCPE' : /^SICAV/i.test(name) ? 'SICAV' : 'FCP'),
      manager: manager || '',
      depositary: depositary || null,
      manager_country: managerCountry?.replace("Cote d'Ivoire", "Côte d'Ivoire") || null,
      fund_country: fundCountry?.replace("Cote d'Ivoire", "Côte d'Ivoire") || null,
      allocation: ALLOCATIONS[allocation] ?? (allocation || null),
      periodicity: periodicity || null,
    })
  }
  return funds
}

// Pays déduit de l'adresse ou de l'indicatif quand brvm.org ne l'indique pas.
const COUNTRY_HINTS: [RegExp, string][] = [
  [/dakar|\(?\+?\s?221\)?/i, 'Sénégal'],
  [/abidjan|\(?\+?\s?225\)?/i, "Côte d'Ivoire"],
  [/cotonou|\(?\+?\s?229\)?/i, 'Bénin'],
  [/ouaga|\(?\+?\s?226\)?/i, 'Burkina Faso'],
  [/bamako|\(?\+?\s?223\)?/i, 'Mali'],
  [/niamey|\(?\+?\s?227\)?/i, 'Niger'],
  [/lom[eé]|\(?\+?\s?228\)?/i, 'Togo'],
]

function guessCountry(...fields: (string | null)[]): string | null {
  const text = fields.filter(Boolean).join(' ')
  return COUNTRY_HINTS.find(([pattern]) => pattern.test(text))?.[1] ?? null
}

/** Fiches SGI d'une page de l'annuaire (4 par page). */
export function parseBrokers(html: string): Broker[] {
  const field = (block: string, cls: string) => {
    const match = block.match(new RegExp(`<div class="${cls}[^>]*>([\\s\\S]*?)</div>`, 'i'))
    return match ? clean(match[1]) || null : null
  }
  return [...html.matchAll(/<div class="views-row[\s\S]*?views-field-edit-node/gi)]
    .map((match) => match[0])
    .filter((block) => /adresse_sgi/.test(block))
    .map((block): Broker => {
      // En-tête de la fiche : <div class="Pays"><img drapeau> Nom</div>
      const head = block.match(/<span class="field-content">\s*<div class="([^"]*)">([\s\S]*?)<\/div>/i)
      const website = field(block, 'site_sgi')
      return {
        name: head ? clean(head[2]) : '',
        country:
          (head ? clean(head[1]) : '') ||
          guessCountry(field(block, 'adresse_sgi'), field(block, 'bp'), field(block, 'tel_sgi')),
        address: field(block, 'adresse_sgi'),
        po_box: field(block, 'bp'),
        email: field(block, 'email_sgi'),
        phone: field(block, 'tel_sgi'),
        website: website ? (/^https?:\/\//.test(website) ? website : `https://${website}`) : null,
      }
    })
    .filter((broker) => broker.name)
}

const MONTHS: Record<string, string> = {
  janvier: '01',
  fevrier: '02',
  mars: '03',
  avril: '04',
  mai: '05',
  juin: '06',
  juillet: '07',
  aout: '08',
  septembre: '09',
  octobre: '10',
  novembre: '11',
  decembre: '12',
}

/** Date de la « Dernière mise à jour » affichée par brvm.org. */
export function parseUpdateDate(html: string): string | null {
  const text = html.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const match = text.match(/Derniere mise a jour\s*:\s*[a-z]+,?\s*(\d{1,2})\s+([a-z]+),?\s*(\d{4})/i)
  const month = match ? MONTHS[match[2].toLowerCase()] : undefined
  return match && month ? `${match[3]}-${month}-${match[1].padStart(2, '0')}` : null
}

/** Rapports d'une société (titre + PDF) ; la date est en tête du nom de fichier. */
export function parseReports(html: string, symbol: string): Report[] {
  const reports: Report[] = []
  for (const row of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const title = row[1].match(/<strong>([\s\S]*?)<\/strong>/i)
    const link = row[1].match(/<a href="([^"]+\.pdf)"/i)
    if (!title || !link) continue
    const url = link[1].startsWith('http') ? link[1] : `https://www.brvm.org${link[1]}`
    const date = url.match(/\/(\d{4})(\d{2})(\d{2})[_-]/)
    reports.push({
      url,
      symbol,
      title: clean(title[1]),
      published_on: date ? `${date[1]}-${date[2]}-${date[3]}` : null,
    })
  }
  return reports
}

// Nom de la société dans les annonces brvm.org → code de cotation.
const ISSUER_SYMBOLS: Record<string, string> = {
  'AIR LIQUIDE CI': 'SIVC',
  'BANK OF AFRICA BF': 'BOABF',
  'BANK OF AFRICA BN': 'BOAB',
  'BANK OF AFRICA CI': 'BOAC',
  'BANK OF AFRICA ML': 'BOAM',
  'BANK OF AFRICA NG': 'BOAN',
  'BANK OF AFRICA SN': 'BOAS',
  BBGCI: 'BBGC',
  'BERNABE CI': 'BNBC',
  'BICI CI': 'BICC',
  BIIC: 'BICB',
  'BOLLORE TRANSPORT & LOGISTICS': 'SDSC',
  'CFAO MOTORS CI': 'CFAC',
  'CIE CI': 'CIEC',
  'CORIS BANK INTERNATIONAL': 'CBIBF',
  'CROWN SIEM CI': 'SEMC',
  'ECOBANK CI': 'ECOC',
  'ECOBANK TG': 'ETIT',
  'FILTISAC CI': 'FTSC',
  LNB: 'LNBB',
  'NEI-CEDA CI': 'NEIC',
  'NESTLE CI': 'NTLC',
  NSBC: 'NSBC',
  'ONATEL BF': 'ONTBF',
  ORAGROUP: 'ORGT',
  'ORANGE CI': 'ORAC',
  'PALM CI': 'PALC',
  'SAFCA CI': 'SAFC',
  'SAPH CI': 'SPHC',
  'SERVAIR ABIDJAN CI': 'ABJC',
  'SETAO CI': 'STAC',
  'SGB CI': 'SGBC',
  SGCI: 'SGBC',
  SIB: 'SIBC',
  SICABLE: 'CABC',
  SICOR: 'SICC',
  SITAB: 'STBC',
  SMB: 'SMBC',
  SODECI: 'SDCC',
  SOGB: 'SOGC',
  SOLIBRA: 'SLBC',
  SONATEL: 'SNTS',
  SUCRIVOIRE: 'SCRC',
  TOTAL: 'TTLC',
  'TOTAL SENEGAL S.A.': 'TTLS',
  'TOTALENERGIES MARKETING SN': 'TTLS',
  'TRACTAFRIC CI': 'PRSC',
  'UNILEVER CI': 'UNLC',
  'UNIWAX CI': 'UNXC',
  'VIVO ENERGY CI': 'SHEC',
}

/** Annonces d'une page « Annonces émetteurs » : date | société | titre + PDF. */
export function parseAnnouncements(html: string, category: string): Announcement[] {
  const announcements: Announcement[] = []
  for (const row of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) => cell[1])
    const link = row[1].match(/<a href="([^"]+\.pdf)"/i)
    if (cells.length < 3 || !link) continue
    const date = toIsoDate(clean(cells[0]))
    const symbol = ISSUER_SYMBOLS[clean(cells[1]).toUpperCase()]
    if (!date || !symbol) continue
    announcements.push({
      url: link[1].startsWith('http') ? link[1] : `https://www.brvm.org${link[1]}`,
      symbol,
      category,
      title: clean(cells[2]).replace(/\s*Télécharger\s*$/i, ''),
      published_on: date,
    })
  }
  return announcements
}

/** « 27 octobre 2026 » → 2026-10-27. */
function frenchDate(value: string): string | null {
  const text = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  const match = text.match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/)
  const month = match ? MONTHS[match[2]] : undefined
  return match && month ? `${match[3]}-${month}-${match[1].padStart(2, '0')}` : null
}

/**
 * Avis de paiement de dividendes (actions seulement) :
 * émetteur | obligation | action | exercice | paiement | ex-dividende | montant net | avis.
 */
export function parseDividends(html: string): DividendRow[] {
  const rows: DividendRow[] = []
  for (const row of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) => clean(cell[1]))
    if (cells.length < 7) continue
    const [issuer, bond, , year, payment, exDate, amount] = cells
    const symbol = ISSUER_SYMBOLS[issuer.toUpperCase()]
    const value = toNumber(amount.replace(/FCFA/i, ''))
    if (!symbol || bond || !/^\d{4}$/.test(year) || !value) continue
    const link = row[1].match(/<a href="([^"]+\.pdf)"/i)
    rows.push({
      symbol,
      fiscal_year: Number(year),
      amount: value,
      payment_date: frenchDate(payment),
      ex_date: frenchDate(exDate),
      notice_url: link ? (link[1].startsWith('http') ? link[1] : `https://www.brvm.org${link[1]}`) : null,
      source: 'brvm',
    })
  }
  return rows
}

/**
 * Une ligne par société et par exercice : on garde l'avis le plus récent (la
 * page est triée du plus récent au plus ancien), ce qui écarte les avis
 * remplacés (« annule et remplace »).
 */
export function mergeDividends(rows: DividendRow[]): DividendRow[] {
  const merged = new Map<string, DividendRow>()
  for (const row of rows) {
    const key = `${row.symbol}|${row.fiscal_year}`
    if (!merged.has(key)) merged.set(key, row)
  }
  return [...merged.values()]
}
