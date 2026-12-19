import { isSupabaseConfigured, supabase } from './supabase'

export type ListedCompany = {
  symbol: string
  name: string
  country: string | null
  sector: string | null
  last_price: number | null
  previous_price: number | null
  open_price: number | null
  change: number | null
  volume: number | null
  price_date: string | null
}

export type CompanyProfile = { symbol: string; description: string | null; website: string | null }
export type CompanyReport = { url: string; title: string; published_on: string | null }

export type ListedBond = {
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

export type InvestmentFund = {
  id: number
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
  id: number
  name: string
  country: string | null
  address: string | null
  po_box: string | null
  email: string | null
  phone: string | null
  website: string | null
}

export type Annuaire = {
  companies: ListedCompany[]
  bonds: ListedBond[]
  funds: InvestmentFund[]
  brokers: Broker[]
  updatedAt: string | null
}

const COMPANY_COLUMNS =
  'symbol, name, country, sector, last_price, previous_price, open_price, change, volume, price_date'

/** Annuaire complet du marché (lecture publique). */
export async function loadAnnuaire(): Promise<Annuaire> {
  if (!isSupabaseConfigured || !supabase) {
    return { companies: [], bonds: [], funds: [], brokers: [], updatedAt: null }
  }
  const [companies, bonds, funds, brokers] = await Promise.all([
    supabase.from('listed_companies').select(`${COMPANY_COLUMNS}, updated_at`).order('name'),
    supabase
      .from('listed_bonds')
      .select(
        'code, name, issuer_type, rate, start_year, end_year, issue_date, last_coupon_date, last_coupon, price, accrued_coupon',
      )
      .order('end_year', { ascending: false }),
    supabase
      .from('investment_funds')
      .select(
        'id, name, fund_type, manager, depositary, manager_country, fund_country, allocation, periodicity',
      )
      .order('name'),
    supabase
      .from('brokers')
      .select('id, name, country, address, po_box, email, phone, website')
      .order('name'),
  ])
  const error = companies.error ?? bonds.error ?? funds.error ?? brokers.error
  if (error) throw new Error(error.message)
  return {
    companies: (companies.data ?? []) as ListedCompany[],
    bonds: (bonds.data ?? []) as ListedBond[],
    funds: (funds.data ?? []) as InvestmentFund[],
    brokers: (brokers.data ?? []) as Broker[],
    updatedAt: (companies.data?.[0] as { updated_at?: string } | undefined)?.updated_at ?? null,
  }
}

/** Recherche sans accents ni casse. */
export const normalize = (value: string | null | undefined) =>
  (value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export type PricePoint = { session_date: string; close: number; volume: number | null }
export type Announcement = { url: string; category: string; title: string; published_on: string | null }
export type Dividend = {
  id: number
  symbol: string
  fiscal_year: number
  amount: number
  payment_date: string | null
  /** Date de détachement : il faut détenir l'action la veille pour toucher le dividende. */
  ex_date?: string | null
  /** Avis officiel de paiement publié par la BRVM (PDF). */
  notice_url?: string | null
  source?: 'manuel' | 'brvm'
  /** Montant ramené à l'action d'aujourd'hui après un fractionnement (sinon = amount). */
  adjusted_amount?: number
  /** Nombre d'actions d'aujourd'hui pour une action de l'époque (1 si aucun fractionnement). */
  split_ratio?: number
}

export type CompanyDetail = {
  company: ListedCompany
  profile: CompanyProfile | null
  reports: CompanyReport[]
  history: PricePoint[]
  announcements: Announcement[]
  dividends: Dividend[]
  /** Valeur totale échangée sur toutes les actions lors de la même séance (FCFA). */
  marketValue: number | null
}

/** Fiche d'une société cotée : données de marché, présentation et rapports. */
export async function loadCompany(symbol: string): Promise<CompanyDetail | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const [company, profile, reports, history, announcements, dividends, market, splits] = await Promise.all([
    supabase.from('listed_companies').select(COMPANY_COLUMNS).eq('symbol', symbol).maybeSingle(),
    supabase
      .from('company_profiles')
      .select('symbol, description, website')
      .eq('symbol', symbol)
      .maybeSingle(),
    supabase
      .from('company_reports')
      .select('url, title, published_on')
      .eq('symbol', symbol)
      .order('published_on', { ascending: false })
      .limit(8),
    supabase
      .from('company_prices')
      .select('session_date, close, volume')
      .eq('symbol', symbol)
      .order('session_date', { ascending: true })
      .limit(400),
    supabase
      .from('company_announcements')
      .select('url, category, title, published_on')
      .eq('symbol', symbol)
      .order('published_on', { ascending: false })
      .limit(8),
    supabase
      .from('company_dividends')
      .select('id, symbol, fiscal_year, amount, payment_date, ex_date, notice_url, source')
      .eq('symbol', symbol)
      .order('fiscal_year', { ascending: false }),
    supabase.from('listed_companies').select('last_price, volume, price_date'),
    supabase.from('company_splits').select('effective_date, ratio').eq('symbol', symbol),
  ])
  if (company.error) throw new Error(company.error.message)
  if (!company.data) return null
  const current = company.data as ListedCompany
  const sameSession = (market.data ?? []).filter(
    (row) => row.price_date === current.price_date && row.last_price !== null && row.volume !== null,
  )
  const marketValue = sameSession.length
    ? sameSession.reduce((total, row) => total + Number(row.last_price) * Number(row.volume), 0)
    : null
  return {
    company: current,
    profile: (profile.data as CompanyProfile | null) ?? null,
    reports: (reports.data ?? []) as CompanyReport[],
    history: ((history.data ?? []) as PricePoint[]).map((point) => ({
      ...point,
      close: Number(point.close),
    })),
    announcements: (announcements.data ?? []) as Announcement[],
    dividends: ((dividends.data ?? []) as Dividend[]).map((row) => {
      const amount = Number(row.amount)
      // Dividende versé avant un fractionnement : on le ramène à l'action d'aujourd'hui.
      const reference = row.ex_date ?? row.payment_date
      const ratio = reference
        ? (splits.data ?? [])
            .filter((split) => split.effective_date > reference)
            .reduce((total, split) => total * Number(split.ratio), 1)
        : 1
      return { ...row, amount, split_ratio: ratio, adjusted_amount: amount / ratio }
    }),
    marketValue,
  }
}

/** Liste courte des sociétés (pour l'éditeur de l'équipe). */
export async function listCompanyProfiles(): Promise<(CompanyProfile & { name: string })[]> {
  if (!supabase) return []
  const [companies, profiles] = await Promise.all([
    supabase.from('listed_companies').select('symbol, name').order('symbol'),
    supabase.from('company_profiles').select('symbol, description, website'),
  ])
  if (companies.error) throw new Error(companies.error.message)
  const bySymbol = new Map((profiles.data ?? []).map((row) => [row.symbol as string, row as CompanyProfile]))
  return (companies.data ?? []).map((row) => ({
    symbol: row.symbol as string,
    name: row.name as string,
    description: bySymbol.get(row.symbol as string)?.description ?? null,
    website: bySymbol.get(row.symbol as string)?.website ?? null,
  }))
}

export async function saveCompanyProfile(profile: CompanyProfile): Promise<void> {
  if (!supabase) throw new Error('Base de données indisponible.')
  const { error } = await supabase
    .from('company_profiles')
    .upsert({ ...profile, updated_at: new Date().toISOString() }, { onConflict: 'symbol' })
  if (error) throw new Error(error.message)
}

export async function listDividends(symbol: string): Promise<Dividend[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('company_dividends')
    .select('id, symbol, fiscal_year, amount, payment_date, ex_date, notice_url, source')
    .eq('symbol', symbol)
    .order('fiscal_year', { ascending: false })
  if (error) throw new Error(error.message)
  return ((data ?? []) as Dividend[]).map((row) => ({ ...row, amount: Number(row.amount) }))
}

export async function saveDividend(dividend: Omit<Dividend, 'id'>): Promise<void> {
  if (!supabase) throw new Error('Base de données indisponible.')
  const { error } = await supabase
    .from('company_dividends')
    .upsert({ ...dividend, updated_at: new Date().toISOString() }, { onConflict: 'symbol,fiscal_year' })
  if (error) throw new Error(error.message)
}

export async function deleteDividend(id: number): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.from('company_dividends').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// ---------------------------------------------------------------------------
// Fiches détaillées des OPCVM (saisies par l'équipe d'après le DICI du fonds)
// ---------------------------------------------------------------------------

export type FundProfile = {
  name: string
  objective: string | null
  benchmark: string | null
  /** Indicateur de risque et de rendement du DICI, de 1 (faible) à 7 (élevé). */
  risk_level: number | null
  horizon_years: number | null
  entry_fee: number | null
  exit_fee: number | null
  ongoing_fee: number | null
  income_policy: 'Capitalisation' | 'Distribution' | 'Mixte' | null
  approval: string | null
  order_cutoff: string | null
  nav: number | null
  nav_date: string | null
  perf_ytd: number | null
  perf_1y: number | null
  perf_3y: number | null
  document_url: string | null
  website: string | null
}

const FUND_PROFILE_COLUMNS =
  'name, objective, benchmark, risk_level, horizon_years, entry_fee, exit_fee, ongoing_fee, income_policy, approval, order_cutoff, nav, nav_date, perf_ytd, perf_1y, perf_3y, document_url, website'

const toNumber = (value: unknown) => (value === null || value === undefined ? null : Number(value))

function normalizeFundProfile(row: Record<string, unknown>): FundProfile {
  const profile = row as unknown as FundProfile
  return {
    ...profile,
    entry_fee: toNumber(row.entry_fee),
    exit_fee: toNumber(row.exit_fee),
    ongoing_fee: toNumber(row.ongoing_fee),
    nav: toNumber(row.nav),
    perf_ytd: toNumber(row.perf_ytd),
    perf_1y: toNumber(row.perf_1y),
    perf_3y: toNumber(row.perf_3y),
  }
}

/** Fiche d'un fonds, ou null si l'équipe ne l'a pas encore remplie. */
export async function getFundProfile(name: string): Promise<FundProfile | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('fund_profiles')
    .select(FUND_PROFILE_COLUMNS)
    .eq('name', name)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? normalizeFundProfile(data) : null
}

/** Noms des fonds qui ont une fiche détaillée (pour les signaler dans la liste). */
export async function listFundProfileNames(): Promise<Set<string>> {
  if (!supabase) return new Set()
  const { data } = await supabase.from('fund_profiles').select('name')
  return new Set((data ?? []).map((row) => row.name as string))
}

export async function saveFundProfile(profile: FundProfile): Promise<void> {
  if (!supabase) throw new Error('Base de données indisponible.')
  const { error } = await supabase
    .from('fund_profiles')
    .upsert({ ...profile, updated_at: new Date().toISOString() }, { onConflict: 'name' })
  if (error) throw new Error(error.message)
}
