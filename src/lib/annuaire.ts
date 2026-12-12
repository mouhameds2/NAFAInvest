import { isSupabaseConfigured, supabase } from './supabase'

export type ListedCompany = {
  symbol: string
  name: string
  country: string | null
  sector: string | null
  last_price: number | null
  previous_price: number | null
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
  'symbol, name, country, sector, last_price, previous_price, change, volume, price_date'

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
        'code, name, issuer_type, rate, start_year, end_year, issue_date, last_coupon_date, last_coupon',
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

export type CompanyDetail = {
  company: ListedCompany
  profile: CompanyProfile | null
  reports: CompanyReport[]
}

/** Fiche d'une société cotée : données de marché, présentation et rapports. */
export async function loadCompany(symbol: string): Promise<CompanyDetail | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const [company, profile, reports] = await Promise.all([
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
  ])
  if (company.error) throw new Error(company.error.message)
  if (!company.data) return null
  return {
    company: company.data as ListedCompany,
    profile: (profile.data as CompanyProfile | null) ?? null,
    reports: (reports.data ?? []) as CompanyReport[],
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
