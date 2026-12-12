import { isSupabaseConfigured, supabase } from './supabase'

export type ListedCompany = { symbol: string; name: string; country: string | null; sector: string | null }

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

/** Annuaire complet du marché (lecture publique). */
export async function loadAnnuaire(): Promise<Annuaire> {
  if (!isSupabaseConfigured || !supabase) {
    return { companies: [], bonds: [], funds: [], brokers: [], updatedAt: null }
  }
  const [companies, bonds, funds, brokers] = await Promise.all([
    supabase.from('listed_companies').select('symbol, name, country, sector, updated_at').order('name'),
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
