// Calculs des portefeuilles virtuels : positions, liquidités, gains,
// répartition, points de vigilance et lecture de l'état des entreprises.
// Fonctions pures (sans accès réseau) pour pouvoir les tester.

export type TransactionKind = 'achat' | 'vente' | 'versement' | 'retrait' | 'dividende' | 'frais' | 'vl'
export type Instrument = 'action' | 'obligation' | 'opcvm'

export type VirtualTransaction = {
  id: string
  kind: TransactionKind
  instrument: Instrument | null
  symbol: string | null
  label: string | null
  quantity: number | null
  price: number | null
  fees: number
  amount: number | null
  trade_date: string
  note: string | null
  created_at?: string
}

export type MarketCompany = {
  symbol: string
  name: string
  sector: string | null
  country: string | null
  last_price: number | null
  change: number | null
  price_date: string | null
}
export type MarketBond = {
  code: string
  name: string
  price: number | null
  rate: number | null
  end_year: number | null
  issuer_type: string
}
export type MarketFund = {
  name: string
  allocation: string | null
  manager: string
  fund_country: string | null
}

export type Market = {
  companies: Map<string, MarketCompany>
  bonds: Map<string, MarketBond>
  funds: Map<string, MarketFund>
  /** Fractionnements d'actions par code (ex. Sonatel : 1 action → 10 le 26/10/2026). */
  splits?: Map<string, { effective_date: string; ratio: number }[]>
}

/**
 * Ramène une opération sur action à l'action d'aujourd'hui : un achat de
 * 20 Sonatel à 31 500 F avant le fractionnement par 10 devient 200 actions
 * à 3 150 F (même montant).
 */
function splitAdjusted(tx: VirtualTransaction, market: Market): { quantity: number; price: number } {
  const quantity = tx.quantity ?? 0
  const price = tx.price ?? 0
  if (tx.instrument !== 'action' || !tx.symbol) return { quantity, price }
  const ratio = (market.splits?.get(tx.symbol) ?? [])
    .filter((split) => split.effective_date > tx.trade_date)
    .reduce((total, split) => total * split.ratio, 1)
  return { quantity: quantity * ratio, price: price / ratio }
}

export type PriceSource = 'cours' | 'vl' | 'operation'

export type Position = {
  instrument: Instrument
  symbol: string
  name: string
  quantity: number
  /** Prix de revient moyen (frais d'achat inclus). */
  averageCost: number
  cost: number
  price: number
  priceSource: PriceSource
  priceDate: string | null
  dayChange: number | null
  value: number
  gain: number
  gainPct: number | null
  /** Part dans la valeur des titres (hors liquidités), en %. */
  weight: number
  sector: string
  country: string | null
}

export type PortfolioSummary = {
  positions: Position[]
  cash: number
  invested: number
  total: number
  deposits: number
  withdrawals: number
  netDeposits: number
  gain: number
  performance: number | null
  unrealized: number
  realized: number
  dividends: number
  fees: number
  firstDate: string | null
}

const round = (value: number) => Math.round(value * 100) / 100

const byDate = (a: VirtualTransaction, b: VirtualTransaction) =>
  a.trade_date.localeCompare(b.trade_date) || (a.created_at ?? '').localeCompare(b.created_at ?? '')

function describe(instrument: Instrument, symbol: string, market: Market, label: string | null) {
  if (instrument === 'action') {
    const company = market.companies.get(symbol)
    return {
      name: company?.name ?? label ?? symbol,
      sector: company?.sector ?? 'Actions',
      country: company?.country ?? null,
    }
  }
  if (instrument === 'obligation') {
    const bond = market.bonds.get(symbol)
    return { name: bond?.name ?? label ?? symbol, sector: 'Obligations', country: null }
  }
  const fund = market.funds.get(symbol)
  return { name: fund?.name ?? label ?? symbol, sector: 'OPCVM', country: fund?.fund_country ?? null }
}

/** Positions, liquidités et gains à partir de la liste des opérations. */
export function computePortfolio(transactions: VirtualTransaction[], market: Market): PortfolioSummary {
  type Lot = {
    instrument: Instrument
    symbol: string
    label: string | null
    quantity: number
    cost: number
    lastTradePrice: number
    lastTradeDate: string
    nav: number | null
    navDate: string | null
  }
  const lots = new Map<string, Lot>()
  let cash = 0
  let deposits = 0
  let withdrawals = 0
  let realized = 0
  let dividends = 0
  let fees = 0

  for (const tx of [...transactions].sort(byDate)) {
    const amount = tx.amount ?? 0
    switch (tx.kind) {
      case 'versement':
        cash += amount
        deposits += amount
        break
      case 'retrait':
        cash -= amount
        withdrawals += amount
        break
      case 'dividende':
        cash += amount
        dividends += amount
        break
      case 'frais':
        cash -= amount
        fees += amount
        break
      case 'vl': {
        if (!tx.symbol) break
        const lot = lots.get(tx.symbol)
        if (lot) {
          lot.nav = tx.price
          lot.navDate = tx.trade_date
        }
        break
      }
      case 'achat':
      case 'vente': {
        if (!tx.symbol || !tx.instrument || !tx.quantity || tx.price === null) break
        const { quantity, price } = splitAdjusted(tx, market)
        const gross = quantity * price
        let lot = lots.get(tx.symbol)
        if (!lot) {
          lot = {
            instrument: tx.instrument,
            symbol: tx.symbol,
            label: tx.label,
            quantity: 0,
            cost: 0,
            lastTradePrice: price,
            lastTradeDate: tx.trade_date,
            nav: null,
            navDate: null,
          }
          lots.set(tx.symbol, lot)
        }
        lot.lastTradePrice = price
        lot.lastTradeDate = tx.trade_date
        fees += tx.fees
        if (tx.kind === 'achat') {
          cash -= gross + tx.fees
          lot.quantity += quantity
          lot.cost += gross + tx.fees
        } else {
          const sold = Math.min(quantity, lot.quantity)
          const average = lot.quantity > 0 ? lot.cost / lot.quantity : 0
          cash += gross - tx.fees
          realized += gross - tx.fees - average * sold
          lot.quantity -= sold
          lot.cost -= average * sold
          if (lot.quantity <= 1e-9) {
            lot.quantity = 0
            lot.cost = 0
          }
        }
        break
      }
    }
  }

  const open = [...lots.values()].filter((lot) => lot.quantity > 0)
  const rows = open.map((lot) => {
    const info = describe(lot.instrument, lot.symbol, market, lot.label)
    let price = lot.lastTradePrice
    let priceSource: PriceSource = 'operation'
    let priceDate: string | null = lot.lastTradeDate
    let dayChange: number | null = null
    if (lot.instrument === 'action') {
      const company = market.companies.get(lot.symbol)
      if (company?.last_price) {
        price = company.last_price
        priceSource = 'cours'
        priceDate = company.price_date
        dayChange = company.change
      }
    } else if (lot.instrument === 'obligation') {
      const bond = market.bonds.get(lot.symbol)
      if (bond?.price) {
        price = bond.price
        priceSource = 'cours'
        priceDate = null
      }
    } else if (lot.nav) {
      price = lot.nav
      priceSource = 'vl'
      priceDate = lot.navDate
    }
    const value = lot.quantity * price
    return {
      instrument: lot.instrument,
      symbol: lot.symbol,
      name: info.name,
      quantity: lot.quantity,
      averageCost: lot.cost / lot.quantity,
      cost: lot.cost,
      price,
      priceSource,
      priceDate,
      dayChange,
      value,
      gain: value - lot.cost,
      gainPct: lot.cost > 0 ? ((value - lot.cost) / lot.cost) * 100 : null,
      weight: 0,
      sector: info.sector,
      country: info.country,
    }
  })

  const invested = rows.reduce((total, row) => total + row.value, 0)
  for (const row of rows) row.weight = invested > 0 ? (row.value / invested) * 100 : 0
  rows.sort((a, b) => b.value - a.value)

  const netDeposits = deposits - withdrawals
  const total = invested + cash
  const gain = total - netDeposits
  const sorted = [...transactions].sort(byDate)

  return {
    positions: rows,
    cash: round(cash),
    invested: round(invested),
    total: round(total),
    deposits,
    withdrawals,
    netDeposits,
    gain: round(gain),
    performance: netDeposits > 0 ? (gain / netDeposits) * 100 : null,
    unrealized: round(rows.reduce((sum, row) => sum + row.gain, 0)),
    realized: round(realized),
    dividends,
    fees: round(fees),
    firstDate: sorted[0]?.trade_date ?? null,
  }
}

/** Effet d'une opération sur les liquidités (achat : montant brut + frais). */
function cashEffect(tx: VirtualTransaction): number {
  const amount = tx.amount ?? 0
  const gross = (tx.quantity ?? 0) * (tx.price ?? 0)
  switch (tx.kind) {
    case 'versement':
    case 'dividende':
      return amount
    case 'retrait':
    case 'frais':
      return -amount
    case 'achat':
      return -(gross + tx.fees)
    case 'vente':
      return gross - tx.fees
    default:
      return 0
  }
}

/**
 * Point le plus bas des liquidités au fil des opérations (ordre chronologique).
 * Sert à refuser un achat ou un retrait qui dépasserait l'argent disponible
 * à sa date, même si un versement arrive plus tard.
 */
export function lowestCash(transactions: VirtualTransaction[]): {
  min: number
  date: string | null
  final: number
} {
  let cash = 0
  let min = 0
  let date: string | null = null
  for (const tx of [...transactions].sort(byDate)) {
    cash += cashEffect(tx)
    if (cash < min - 1e-6) {
      min = cash
      date = tx.trade_date
    }
  }
  return { min, date, final: cash }
}

/**
 * Message d'erreur si une modification fait passer les liquidités sous zéro
 * (ou plus bas qu'elles ne l'étaient déjà pour un ancien portefeuille).
 */
export function cashShortfall(before: VirtualTransaction[], after: VirtualTransaction[]): number {
  const previous = lowestCash(before)
  const next = lowestCash(after)
  // Au fil du temps : jamais plus bas que zéro (ou que le point bas d'un ancien portefeuille).
  const timeline = Math.min(0, previous.min) - next.min
  // Aujourd'hui : les liquidités finales ne doivent pas devenir (plus) négatives.
  const today = next.final < -0.5 && next.final < previous.final - 0.5 ? -next.final : 0
  const missing = Math.max(timeline, today)
  return missing > 0.5 ? missing : 0
}

/** Quantité détenue d'un titre (pour contrôler une vente). */
export function heldQuantity(transactions: VirtualTransaction[], symbol: string, market: Market): number {
  return transactions.reduce((total, tx) => {
    if (tx.symbol !== symbol || !tx.quantity) return total
    const { quantity } = splitAdjusted(tx, market)
    if (tx.kind === 'achat') return total + quantity
    if (tx.kind === 'vente') return total - quantity
    return total
  }, 0)
}

export type Slice = { label: string; value: number; share: number }

/** Répartition de la valeur des titres selon une clé (secteur, type, pays). */
export function allocation(positions: Position[], key: (position: Position) => string): Slice[] {
  const totals = new Map<string, number>()
  for (const position of positions)
    totals.set(key(position), (totals.get(key(position)) ?? 0) + position.value)
  const sum = [...totals.values()].reduce((a, b) => a + b, 0)
  return [...totals.entries()]
    .map(([label, value]) => ({ label, value, share: sum > 0 ? (value / sum) * 100 : 0 }))
    .sort((a, b) => b.value - a.value)
}

export const INSTRUMENT_LABELS: Record<Instrument, string> = {
  action: 'Actions',
  obligation: 'Obligations',
  opcvm: 'OPCVM',
}

export type Observation = { level: 'info' | 'attention'; text: string }

const pct = (value: number) => `${value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`

/**
 * Points de vigilance : des constats chiffrés, pas des recommandations.
 * Seuils indicatifs : un titre 20 %, un secteur 40 %, trois titres 60 %,
 * liquidités 30 %, perte latente 20 %.
 */
export function observations(summary: PortfolioSummary): Observation[] {
  const list: Observation[] = []
  const { positions } = summary
  if (summary.cash < -1) {
    list.push({
      level: 'attention',
      text: 'Les liquidités sont négatives : enregistrez le versement qui a financé vos achats pour que les calculs soient justes.',
    })
  }
  if (!positions.length) return list

  const top = positions[0]
  if (top.weight > 20) {
    list.push({
      level: 'attention',
      text: `${top.name} représente ${pct(top.weight)} de vos titres. Si ce titre baisse fortement, tout le portefeuille est touché.`,
    })
  }
  const sectors = allocation(
    positions.filter((position) => position.instrument === 'action'),
    (position) => position.sector,
  )
  const invested = summary.invested
  const heavySector = sectors.find((slice) => invested > 0 && (slice.value / invested) * 100 > 40)
  if (heavySector) {
    list.push({
      level: 'attention',
      text: `Le secteur ${heavySector.label} pèse ${pct((heavySector.value / invested) * 100)} de vos titres : vos placements dépendent beaucoup de la santé de ce secteur.`,
    })
  }
  const top3 = positions.slice(0, 3).reduce((total, position) => total + position.weight, 0)
  if (positions.length > 3 && top3 > 60) {
    list.push({ level: 'info', text: `Vos trois premières lignes font ${pct(top3)} de vos titres.` })
  }
  if (summary.total > 0 && summary.cash / summary.total > 0.3) {
    list.push({
      level: 'info',
      text: `Plus de 30 % du portefeuille est en liquidités (${pct((summary.cash / summary.total) * 100)}). Vérifiez que cette réserve correspond à votre horizon.`,
    })
  }
  const losers = positions.filter((position) => (position.gainPct ?? 0) < -20)
  if (losers.length) {
    list.push({
      level: 'attention',
      text: `${losers.map((position) => position.name).join(', ')} : perte latente de plus de 20 %. Relisez les raisons de l’achat et l’actualité de la société.`,
    })
  }
  const countries = new Set(positions.map((position) => position.country).filter(Boolean))
  if (positions.some((position) => position.instrument === 'action') && countries.size === 1) {
    list.push({
      level: 'info',
      text: `Toutes vos actions sont dans un seul pays (${[...countries][0]}). La BRVM permet d’investir dans les 8 pays de l’UEMOA.`,
    })
  }
  const types = new Set(positions.map((position) => position.instrument))
  if (types.size === 1 && types.has('action')) {
    list.push({
      level: 'info',
      text: 'Le portefeuille ne contient que des actions. Les obligations et les OPCVM varient en général moins fortement.',
    })
  }
  if (!list.length) {
    list.push({ level: 'info', text: 'Aucun point de vigilance particulier selon les seuils indicatifs.' })
  }
  return list
}

// ---------------------------------------------------------------------------
// État des entreprises détenues
// ---------------------------------------------------------------------------

export type CompanyFacts = {
  symbol: string
  dividends: { fiscal_year: number; amount: number; payment_date: string | null; ex_date: string | null }[]
  splits: { effective_date: string; ratio: number }[]
  announcements: { title: string; category: string; published_on: string | null; url: string }[]
  latestReport: { title: string; url: string; published_on: string | null } | null
}

export type HealthSignal = { label: string; value: string; tone: 'positive' | 'neutral' | 'warning' }

export type CompanyHealth = {
  symbol: string
  name: string
  sector: string
  signals: HealthSignal[]
  announcements: CompanyFacts['announcements']
  latestReport: CompanyFacts['latestReport']
}

/** Dividende ramené à l'action d'aujourd'hui (fractionnements). */
function adjusted(dividend: CompanyFacts['dividends'][number], splits: CompanyFacts['splits']): number {
  const reference = dividend.ex_date ?? dividend.payment_date
  if (!reference) return dividend.amount
  const ratio = splits
    .filter((split) => split.effective_date > reference)
    .reduce((total, split) => total * split.ratio, 1)
  return dividend.amount / ratio
}

/**
 * Lecture de l'état d'une entreprise à partir des données publiques :
 * régularité et évolution du dividende, rendement au cours actuel,
 * évolution du cours face à votre prix de revient, actualité récente.
 */
export function companyHealth(
  position: Position,
  facts: CompanyFacts | undefined,
  today: string,
): CompanyHealth {
  const signals: HealthSignal[] = []
  const dividends = [...(facts?.dividends ?? [])].sort((a, b) => b.fiscal_year - a.fiscal_year)
  const currentYear = Number(today.slice(0, 4))
  const window = [currentYear - 5, currentYear - 4, currentYear - 3, currentYear - 2, currentYear - 1]
  const paidYears = window.filter((year) => dividends.some((dividend) => dividend.fiscal_year === year))

  signals.push({
    label: 'Régularité du dividende',
    value: `versé ${paidYears.length} année${paidYears.length > 1 ? 's' : ''} sur 5 (exercices ${window[0]}-${window[4]})`,
    tone: paidYears.length >= 4 ? 'positive' : paidYears.length >= 2 ? 'neutral' : 'warning',
  })

  if (dividends.length >= 2) {
    const last = adjusted(dividends[0], facts?.splits ?? [])
    const before = adjusted(dividends[1], facts?.splits ?? [])
    const change = before > 0 ? ((last - before) / before) * 100 : 0
    signals.push({
      label: 'Évolution du dividende',
      value:
        Math.abs(change) < 1
          ? `stable (exercice ${dividends[0].fiscal_year})`
          : `${change > 0 ? 'en hausse' : 'en baisse'} de ${pct(Math.abs(change))} (exercice ${dividends[0].fiscal_year} contre ${dividends[1].fiscal_year})`,
      tone: change > 1 ? 'positive' : change < -10 ? 'warning' : 'neutral',
    })
  }

  if (dividends.length && position.price > 0) {
    const yieldPct = (adjusted(dividends[0], facts?.splits ?? []) / position.price) * 100
    if (yieldPct < 25) {
      signals.push({
        label: `Rendement du dernier dividende (exercice ${dividends[0].fiscal_year})`,
        value: `${pct(yieldPct)} au cours actuel (${pct((adjusted(dividends[0], facts?.splits ?? []) / position.averageCost) * 100)} sur votre prix de revient)`,
        tone: 'neutral',
      })
    }
  }

  if (position.gainPct !== null) {
    signals.push({
      label: 'Cours face à votre prix de revient',
      value: `${position.gainPct >= 0 ? '+' : '−'}${pct(Math.abs(position.gainPct))}`,
      tone: position.gainPct >= 0 ? 'positive' : position.gainPct < -20 ? 'warning' : 'neutral',
    })
  }

  const recent = (facts?.announcements ?? []).filter((announcement) => {
    if (!announcement.published_on) return false
    const days = (Date.parse(today) - Date.parse(announcement.published_on)) / 86_400_000
    return days <= 120
  })
  signals.push({
    label: 'Actualité des 4 derniers mois',
    value: recent.length
      ? `${recent.length} publication${recent.length > 1 ? 's' : ''} (communiqués, assemblées, notations…)`
      : 'aucune publication récente',
    tone: 'neutral',
  })

  return {
    symbol: position.symbol,
    name: position.name,
    sector: position.sector,
    signals,
    announcements: (facts?.announcements ?? []).slice(0, 3),
    latestReport: facts?.latestReport ?? null,
  }
}

// ---------------------------------------------------------------------------
// Import d'un relevé (CSV)
// ---------------------------------------------------------------------------

export type ImportedLine = {
  raw: string
  instrument: Instrument | null
  symbol: string | null
  name: string | null
  quantity: number | null
  price: number | null
  date: string | null
  error: string | null
}

const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const parseNumber = (value: string | undefined): number | null => {
  if (!value) return null
  const cleaned = value
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace(/F(CFA)?|XOF/gi, '')
    .replace(',', '.')
  if (!cleaned) return null
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : null
}

const parseDate = (value: string | undefined): string | null => {
  if (!value) return null
  const french = value.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/)
  if (french) return `${french[3]}-${french[2].padStart(2, '0')}-${french[1].padStart(2, '0')}`
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null
}

// Noms courts utilisés par les SGI et les sites boursiers → code BRVM.
const NAME_ALIASES: Record<string, string> = {
  'AFRICA GLOBAL LOGISTICS': 'SDSC',
  AGL: 'SDSC',
  BICICI: 'BICC',
  'BICI CI': 'BICC',
  'ETI TG': 'ETIT',
  ECOBANK: 'ETIT',
  'ECOBANK TRANSNATIONAL': 'ETIT',
  'CROWN SIEM': 'SEMC',
  ORAGROUP: 'ORGT',
  'TOTALENERGIES CI': 'TTLC',
  'TOTAL CI': 'TTLC',
  'VIVO ENERGY': 'SHEC',
  'SODE CI': 'SDCC',
  'SOCIETE GENERALE CI': 'SGBC',
  'SGB CI': 'SGBC',
  'ORANGE CI': 'ORAC',
  ONATEL: 'ONTBF',
  'ONATEL BF': 'ONTBF',
}

// Abréviations de pays en fin de nom (« NESTLE CI », « CORIS BANK INTERNATIONAL BF »).
const COUNTRY_SUFFIXES: [RegExp, string][] = [
  [/ CI$/, ' COTE D IVOIRE'],
  [/ SN$/, ' SENEGAL'],
  [/ BF$/, ' BURKINA FASO'],
  [/ (BN|BE|BJ)$/, ' BENIN'],
  [/ ML$/, ' MALI'],
  [/ NG$/, ' NIGER'],
  [/ TG$/, ' TOGO'],
]

/** Retrouve un titre par son code, son nom ou un nom approchant (ex. « BANK OF AFRICA BE »). */
export function matchInstrument(
  text: string,
  market: Market,
): { instrument: Instrument; symbol: string; name: string } | null {
  const raw = normalizeText(text)
  if (!raw) return null
  const alias = NAME_ALIASES[raw]
  if (alias && market.companies.get(alias)) {
    const company = market.companies.get(alias)!
    return { instrument: 'action', symbol: company.symbol, name: company.name }
  }
  const expanded = COUNTRY_SUFFIXES.reduce((value, [pattern, full]) => value.replace(pattern, full), raw)
  const key = expanded
  const company = market.companies.get(raw.replace(/ /g, ''))
  if (company) return { instrument: 'action', symbol: company.symbol, name: company.name }
  const bond = market.bonds.get(text.trim().toUpperCase())
  if (bond) return { instrument: 'obligation', symbol: bond.code, name: bond.name }
  for (const fund of market.funds.values()) {
    if (normalizeText(fund.name) === raw) return { instrument: 'opcvm', symbol: fund.name, name: fund.name }
  }
  // Nom de société : correspondance exacte, puis début de nom (au moins 6 caractères).
  const companies = [...market.companies.values()]
  const exact = companies.find((item) => normalizeText(item.name) === key)
  if (exact) return { instrument: 'action', symbol: exact.symbol, name: exact.name }
  if (key.length >= 6) {
    const candidates = companies.filter((item) => {
      const name = normalizeText(item.name)
      return name.startsWith(key) || key.startsWith(name)
    })
    if (candidates.length === 1) {
      return { instrument: 'action', symbol: candidates[0].symbol, name: candidates[0].name }
    }
    // « BANK OF AFRICA BE » : préfixe commun mot à mot, le dernier mot abrégé.
    const words = key.split(' ')
    const abbreviated = companies.filter((item) => {
      const nameWords = normalizeText(item.name).split(' ')
      return (
        words.length <= nameWords.length &&
        words.every((word, index) =>
          index === words.length - 1 ? nameWords[index].startsWith(word) : nameWords[index] === word,
        )
      )
    })
    if (abbreviated.length === 1) {
      return { instrument: 'action', symbol: abbreviated[0].symbol, name: abbreviated[0].name }
    }
  }
  const fund = [...market.funds.values()].find(
    (item) => normalizeText(item.name).includes(key) && key.length >= 8,
  )
  if (fund) return { instrument: 'opcvm', symbol: fund.name, name: fund.name }
  return null
}

/**
 * Lit un relevé de positions en CSV (séparateur ; ou ,).
 * Colonnes reconnues (dans l'en-tête) : titre / valeur / code, quantité,
 * prix de revient / prix / cours d'achat, date. Sans en-tête : titre ;
 * quantité ; prix de revient ; date.
 */
export function parsePositionsCsv(text: string, market: Market): ImportedLine[] {
  const rows = text
    .replace(/^\ufeff/, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
  if (!rows.length) return []
  const separator = (rows[0].match(/;/g)?.length ?? 0) >= (rows[0].match(/,/g)?.length ?? 0) ? ';' : ','
  const split = (line: string) => line.split(separator).map((cell) => cell.trim().replace(/^"|"$/g, ''))

  let columns = { name: 0, quantity: 1, price: 2, date: 3 }
  const header = split(rows[0]).map(normalizeText)
  const hasHeader = header.some((cell) => /QUANTIT|PRIX|VALEUR|TITRE|CODE/.test(cell))
  if (hasHeader) {
    const find = (pattern: RegExp) => header.findIndex((cell) => pattern.test(cell))
    columns = {
      name: Math.max(find(/^(VALEUR|TITRE|CODE|SYMBOLE|LIBELLE|NOM)/), 0),
      quantity: find(/QUANTIT|QTE|NOMBRE/),
      price: find(/PRIX DE REVIENT|PRIX REVIENT|PRU|PRIX|COURS D ACHAT/),
      date: find(/DATE/),
    }
  }

  return rows.slice(hasHeader ? 1 : 0).map((raw) => {
    const cells = split(raw)
    const label = cells[columns.name] ?? ''
    const match = matchInstrument(label, market)
    const quantity = columns.quantity >= 0 ? parseNumber(cells[columns.quantity]) : null
    const price = columns.price >= 0 ? parseNumber(cells[columns.price]) : null
    const date = columns.date >= 0 ? parseDate(cells[columns.date]) : null
    let error: string | null = null
    if (!match) error = `Titre non reconnu : « ${label} »`
    else if (!quantity || quantity <= 0) error = 'Quantité manquante'
    else if (price === null || price < 0) error = 'Prix de revient manquant'
    return {
      raw,
      instrument: match?.instrument ?? null,
      symbol: match?.symbol ?? null,
      name: match?.name ?? (label || null),
      quantity,
      price,
      date,
      error,
    }
  })
}
