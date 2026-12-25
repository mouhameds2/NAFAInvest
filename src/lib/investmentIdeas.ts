// « Pistes à étudier » : sélection transparente de titres selon des critères
// publics (PER, rendement net, régularité du dividende, échéance, catégorie
// d'OPCVM) adaptés au profil déclaré. Ce n'est pas un conseil en
// investissement : aucun montant, aucun ordre suggéré, seulement des titres
// qui remplissent des critères affichés.

import { islamicIssue, isIslamicName } from './islamicScreening'
import type { Market, PortfolioSummary } from './virtualPortfolio'

export type IdeaProfile = 'prudent' | 'équilibré' | 'dynamique' | 'horizon court'

export const PROFILE_LABELS: Record<IdeaProfile, string> = {
  prudent: 'Prudent',
  équilibré: 'Équilibré',
  dynamique: 'Dynamique',
  'horizon court': 'Horizon court',
}

export type CompanyRatio = {
  symbol: string
  session_date: string
  per: number | null
  net_yield: number | null
}

export type DividendYear = { symbol: string; fiscal_year: number }

export type FundNav = { name: string; nav: number; nav_date: string }

export type IdeasData = {
  ratios: Map<string, CompanyRatio>
  dividends: DividendYear[]
  navs: Map<string, FundNav>
}

export type StockCriteria = {
  /** Années de dividende sur les 5 derniers exercices. */
  minDividendYears: number
  minYield: number
  maxPer: number
}

/** Critères par profil. Le PER sous 3 est écarté : souvent un bénéfice exceptionnel. */
export const STOCK_CRITERIA: Record<Exclude<IdeaProfile, 'horizon court'>, StockCriteria> = {
  prudent: { minDividendYears: 4, minYield: 5, maxPer: 15 },
  équilibré: { minDividendYears: 3, minYield: 4, maxPer: 18 },
  dynamique: { minDividendYears: 2, minYield: 0, maxPer: 22 },
}

const MIN_PER = 3
/** Au-delà, le rendement vient presque toujours d'un dividende exceptionnel. */
const MAX_PLAUSIBLE_YIELD = 15

export const FUND_ALLOCATIONS: Record<IdeaProfile, string[]> = {
  'horizon court': ['Monétaire'],
  prudent: ['Monétaire', 'Obligataire'],
  équilibré: ['Obligataire', 'Diversifié'],
  dynamique: ['Diversifié', 'Actions'],
}

export const BOND_ISSUERS: Record<IdeaProfile, string[]> = {
  'horizon court': ['État', 'Organisme régional'],
  prudent: ['État', 'Organisme régional'],
  équilibré: ['État', 'Organisme régional', 'Entreprise'],
  dynamique: ['État', 'Organisme régional', 'Entreprise', 'Titrisation'],
}

/** Durée de placement maximale, en années, selon l'horizon déclaré. */
export function horizonYears(horizon: string | undefined): number {
  if (horizon === 'Moins de 12 mois') return 1
  if (horizon === '1 à 3 ans') return 3
  if (horizon === '3 à 5 ans') return 5
  return 10
}

export const isIslamic = isIslamicName

export type Check = { label: string; ok: boolean }

export type StockIdea = {
  symbol: string
  name: string
  sector: string
  country: string | null
  price: number | null
  per: number | null
  netYield: number | null
  dividendYears: number
  checks: Check[]
  held: boolean
  newSector: boolean
  /** Raison de non-conformité à la finance islamique (mode islamique). */
  islamicIssue?: string
}

export type BondIdea = {
  code: string
  name: string
  issuerType: string
  rate: number | null
  endYear: number | null
  price: number | null
  held: boolean
}

export type FundIdea = {
  name: string
  allocation: string
  manager: string
  nav: FundNav | null
  held: boolean
}

export type Ideas = {
  sessionDate: string | null
  stocks: StockIdea[]
  /** Titres proches qui ratent un seul critère (pour la transparence). */
  nearMisses: StockIdea[]
  /** Titres qui remplissent les critères financiers mais pas le filtre islamique. */
  islamicExcluded: StockIdea[]
  bonds: BondIdea[]
  funds: FundIdea[]
  islamicOnly: boolean
}

const fmt = (value: number) => value.toLocaleString('fr-FR', { maximumFractionDigits: 2 })

export function buildIdeas(options: {
  profile: IdeaProfile
  horizon?: string
  islamicOnly?: boolean
  market: Market
  data: IdeasData
  summary?: PortfolioSummary | null
  today: string
}): Ideas {
  const { profile, market, data, summary, today } = options
  const islamicOnly = options.islamicOnly === true
  const year = Number(today.slice(0, 4))
  const window = new Set([year - 5, year - 4, year - 3, year - 2, year - 1])
  const held = new Set((summary?.positions ?? []).map((position) => position.symbol))
  const heldSectors = new Set(
    (summary?.positions ?? [])
      .filter((position) => position.instrument === 'action')
      .map((position) => position.sector),
  )

  const paidYears = new Map<string, Set<number>>()
  for (const row of data.dividends) {
    if (!window.has(row.fiscal_year)) continue
    const set = paidYears.get(row.symbol) ?? new Set<number>()
    set.add(row.fiscal_year)
    paidYears.set(row.symbol, set)
  }

  // --- Actions (pas pour un horizon de moins d'un an) ---
  const stocks: StockIdea[] = []
  const nearMisses: StockIdea[] = []
  const islamicExcluded: StockIdea[] = []
  if (profile !== 'horizon court') {
    const criteria = STOCK_CRITERIA[profile]
    for (const company of market.companies.values()) {
      // Filtre islamique simplifié : les titres non conformes ne sont pas des pistes,
      // mais restent visibles à part, avec la raison.
      const issue = islamicOnly
        ? islamicIssue({
            instrument: 'action',
            symbol: company.symbol,
            sector: company.sector,
            name: company.name,
          })
        : null
      const ratio = data.ratios.get(company.symbol)
      if (!ratio) continue
      const years = paidYears.get(company.symbol)?.size ?? 0
      const per = ratio.per
      const netYield = ratio.net_yield
      const checks: Check[] = [
        {
          label: `PER entre ${MIN_PER} et ${criteria.maxPer}${per !== null ? ` (${fmt(per)})` : ' (non publié)'}`,
          ok: per !== null && per >= MIN_PER && per <= criteria.maxPer,
        },
        {
          label: `Dividende versé au moins ${criteria.minDividendYears} années sur 5 (${years}/5)`,
          ok: years >= criteria.minDividendYears,
        },
      ]
      if (criteria.minYield > 0) {
        checks.push({
          label: `Rendement net d’au moins ${criteria.minYield} %${netYield !== null ? ` (${fmt(netYield)} %)` : ' (non publié)'}`,
          ok: netYield !== null && netYield >= criteria.minYield && netYield <= MAX_PLAUSIBLE_YIELD,
        })
      }
      if (netYield !== null && netYield > MAX_PLAUSIBLE_YIELD) continue
      const idea: StockIdea = {
        symbol: company.symbol,
        name: company.name,
        sector: company.sector ?? '—',
        country: company.country,
        price: company.last_price,
        per,
        netYield,
        dividendYears: years,
        checks,
        held: held.has(company.symbol),
        newSector: !heldSectors.has(company.sector ?? '—'),
        islamicIssue: issue ?? undefined,
      }
      const failed = checks.filter((check) => !check.ok).length
      if (issue) {
        if (failed === 0) islamicExcluded.push(idea)
      } else if (failed === 0) stocks.push(idea)
      else if (failed === 1 && per !== null && per >= MIN_PER) nearMisses.push(idea)
    }
    // Ordre : rendement puis PER (plus bas d'abord), sans notion de « meilleur ».
    const order = (a: StockIdea, b: StockIdea) =>
      (b.netYield ?? 0) - (a.netYield ?? 0) || (a.per ?? 99) - (b.per ?? 99)
    stocks.sort(order)
    islamicExcluded.sort(order)
    nearMisses.sort(order)
  }

  // --- Obligations cotées ---
  const maxEnd = year + horizonYears(options.horizon)
  const issuers = BOND_ISSUERS[profile]
  const bonds: BondIdea[] = [...market.bonds.values()]
    .filter((bond) => (islamicOnly ? isIslamic(bond.name) : issuers.includes(bond.issuer_type)))
    .filter((bond) => bond.end_year !== null && bond.end_year > year && bond.end_year <= maxEnd)
    .filter((bond) => bond.rate !== null)
    .map((bond) => ({
      code: bond.code,
      name: bond.name,
      issuerType: bond.issuer_type,
      rate: bond.rate,
      endYear: bond.end_year,
      price: bond.price,
      held: held.has(bond.code),
    }))
    .sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0) || (a.endYear ?? 0) - (b.endYear ?? 0))

  // --- OPCVM ---
  const allocations = FUND_ALLOCATIONS[profile]
  const funds: FundIdea[] = [...market.funds.values()]
    .filter((fund) => (islamicOnly ? isIslamic(fund.name) : allocations.includes(fund.allocation ?? '')))
    .map((fund) => ({
      name: fund.name,
      allocation: fund.allocation ?? '—',
      manager: fund.manager,
      nav: data.navs.get(fund.name) ?? null,
      held: held.has(fund.name),
    }))
    // VL récente d'abord (fonds suivis et publiés), puis ordre alphabétique.
    .sort(
      (a, b) => (b.nav?.nav_date ?? '').localeCompare(a.nav?.nav_date ?? '') || a.name.localeCompare(b.name),
    )

  const sessionDate =
    [...data.ratios.values()]
      .map((ratio) => ratio.session_date)
      .sort()
      .at(-1) ?? null

  return { sessionDate, stocks, nearMisses, islamicExcluded, bonds, funds, islamicOnly }
}
