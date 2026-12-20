// Accès aux données des portefeuilles virtuels (Supabase).

import type { CompanyRatio, FundNav, IdeasData } from './investmentIdeas'
import { supabase } from './supabase'
import { heldQuantity } from './virtualPortfolio'
import type {
  CompanyFacts,
  Market,
  MarketBond,
  MarketCompany,
  MarketFund,
  VirtualTransaction,
} from './virtualPortfolio'

export type VirtualPortfolio = {
  id: string
  name: string
  started_on: string
  fee_rate: number
  created_at: string
}

export type NewTransaction = Omit<VirtualTransaction, 'id' | 'created_at'>

function client() {
  if (!supabase) throw new Error('Base de données indisponible.')
  return supabase
}

/** Message lisible pour les refus de la base (limites des comptes gratuits). */
function fail(error: { message: string; hint?: string | null }): never {
  throw new Error(error.message)
}

export async function listPortfolios(): Promise<VirtualPortfolio[]> {
  const { data, error } = await client()
    .from('virtual_portfolios')
    .select('id, name, started_on, fee_rate, created_at')
    .order('created_at')
  if (error) fail(error)
  return (data ?? []).map((row) => ({ ...row, fee_rate: Number(row.fee_rate) }))
}

export async function createPortfolio(input: {
  name: string
  started_on: string
  fee_rate: number
}): Promise<VirtualPortfolio> {
  const { data, error } = await client()
    .from('virtual_portfolios')
    .insert(input)
    .select('id, name, started_on, fee_rate, created_at')
    .single()
  if (error) fail(error)
  return { ...data, fee_rate: Number(data.fee_rate) }
}

export async function updatePortfolio(
  id: string,
  input: { name: string; started_on: string; fee_rate: number },
): Promise<void> {
  const { error } = await client().from('virtual_portfolios').update(input).eq('id', id)
  if (error) fail(error)
}

export async function deletePortfolio(id: string): Promise<void> {
  const { error } = await client().from('virtual_portfolios').delete().eq('id', id)
  if (error) fail(error)
}

const NUMBER_FIELDS = ['quantity', 'price', 'fees', 'amount'] as const

export async function listTransactions(portfolioId: string): Promise<VirtualTransaction[]> {
  const { data, error } = await client()
    .from('virtual_transactions')
    .select(
      'id, kind, instrument, symbol, label, quantity, price, fees, amount, trade_date, note, created_at',
    )
    .eq('portfolio_id', portfolioId)
    .order('trade_date')
    .order('created_at')
  if (error) fail(error)
  return (data ?? []).map((row) => {
    const tx = { ...row } as Record<string, unknown>
    for (const field of NUMBER_FIELDS) tx[field] = row[field] === null ? null : Number(row[field])
    tx.fees = Number(row.fees ?? 0)
    return tx as unknown as VirtualTransaction
  })
}

export async function addTransactions(portfolioId: string, transactions: NewTransaction[]): Promise<void> {
  if (!transactions.length) return
  const { error } = await client()
    .from('virtual_transactions')
    .insert(transactions.map((transaction) => ({ ...transaction, portfolio_id: portfolioId })))
  if (error) fail(error)
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await client().from('virtual_transactions').delete().eq('id', id)
  if (error) fail(error)
}

/** Sociétés, obligations, OPCVM et fractionnements (pour les cours et les noms). */
export async function loadMarket(): Promise<Market> {
  const db = client()
  const [companies, bonds, funds, splits] = await Promise.all([
    db
      .from('listed_companies')
      .select('symbol, name, sector, country, last_price, change, price_date')
      .order('name'),
    db.from('listed_bonds').select('code, name, price, rate, end_year, issuer_type').order('name'),
    db.from('investment_funds').select('name, allocation, manager, fund_country').order('name'),
    db.from('company_splits').select('symbol, effective_date, ratio'),
  ])
  const num = (value: unknown) => (value === null || value === undefined ? null : Number(value))
  const splitMap = new Map<string, { effective_date: string; ratio: number }[]>()
  for (const row of splits.data ?? []) {
    const list = splitMap.get(row.symbol) ?? []
    list.push({ effective_date: row.effective_date, ratio: Number(row.ratio) })
    splitMap.set(row.symbol, list)
  }
  return {
    companies: new Map(
      (companies.data ?? []).map((row) => [
        row.symbol,
        { ...row, last_price: num(row.last_price), change: num(row.change) } as MarketCompany,
      ]),
    ),
    bonds: new Map(
      (bonds.data ?? []).map((row) => [
        row.code,
        { ...row, price: num(row.price), rate: num(row.rate) } as MarketBond,
      ]),
    ),
    funds: new Map((funds.data ?? []).map((row) => [row.name, row as MarketFund])),
    splits: splitMap,
  }
}

/** Données publiques sur les sociétés détenues : dividendes, annonces, rapports. */
export async function loadCompanyFacts(symbols: string[]): Promise<Map<string, CompanyFacts>> {
  const facts = new Map<string, CompanyFacts>()
  if (!symbols.length) return facts
  const db = client()
  const [dividends, splits, announcements, reports] = await Promise.all([
    db
      .from('company_dividends')
      .select('symbol, fiscal_year, amount, payment_date, ex_date')
      .in('symbol', symbols)
      .order('fiscal_year', { ascending: false }),
    db.from('company_splits').select('symbol, effective_date, ratio').in('symbol', symbols),
    db
      .from('company_announcements')
      .select('symbol, title, category, published_on, url')
      .in('symbol', symbols)
      .order('published_on', { ascending: false })
      .limit(200),
    db
      .from('company_reports')
      .select('symbol, title, url, published_on')
      .in('symbol', symbols)
      .order('published_on', { ascending: false })
      .limit(200),
  ])
  for (const symbol of symbols) {
    facts.set(symbol, {
      symbol,
      dividends: (dividends.data ?? [])
        .filter((row) => row.symbol === symbol)
        .map((row) => ({ ...row, amount: Number(row.amount) })),
      splits: (splits.data ?? [])
        .filter((row) => row.symbol === symbol)
        .map((row) => ({ effective_date: row.effective_date, ratio: Number(row.ratio) })),
      announcements: (announcements.data ?? []).filter((row) => row.symbol === symbol),
      latestReport: (reports.data ?? []).find((row) => row.symbol === symbol) ?? null,
    })
  }
  return facts
}

/** BRVM Composite au début du portefeuille et à la dernière séance. */
export async function loadBenchmark(
  since: string,
): Promise<{ start: number; startDate: string; end: number; endDate: string } | null> {
  const db = client()
  const [first, last] = await Promise.all([
    db
      .from('market_closings')
      .select('session_date, composite')
      .gte('session_date', since)
      .not('composite', 'is', null)
      .order('session_date')
      .limit(1),
    db
      .from('market_closings')
      .select('session_date, composite')
      .not('composite', 'is', null)
      .order('session_date', { ascending: false })
      .limit(1),
  ])
  const start = first.data?.[0]
  const end = last.data?.[0]
  if (!start || !end || start.session_date === end.session_date) return null
  return {
    start: Number(start.composite),
    startDate: start.session_date,
    end: Number(end.composite),
    endDate: end.session_date,
  }
}

/** Données des « Pistes à étudier » : ratios du BOC, années de dividende, VL des OPCVM. */
export async function loadIdeasData(): Promise<IdeasData> {
  const db = client()
  const [ratios, dividends, navs] = await Promise.all([
    db.from('company_ratios').select('symbol, session_date, per, net_yield'),
    db.from('company_dividends').select('symbol, fiscal_year'),
    db.from('fund_navs').select('name, nav, nav_date'),
  ])
  const num = (value: unknown) => (value === null || value === undefined ? null : Number(value))
  return {
    ratios: new Map(
      (ratios.data ?? []).map((row) => [
        row.symbol,
        { ...row, per: num(row.per), net_yield: num(row.net_yield) } as CompanyRatio,
      ]),
    ),
    dividends: (dividends.data ?? []).map((row) => ({
      symbol: row.symbol,
      fiscal_year: Number(row.fiscal_year),
    })),
    navs: new Map((navs.data ?? []).map((row) => [row.name, { ...row, nav: Number(row.nav) } as FundNav])),
  }
}

export type SymbolHolding = { portfolio: VirtualPortfolio; quantity: number }

/** Portefeuilles virtuels de la personne connectée et quantité détenue d'une action. */
export async function loadSymbolHoldings(symbol: string): Promise<SymbolHolding[]> {
  const db = client()
  const [portfolios, rows, splits] = await Promise.all([
    listPortfolios(),
    db
      .from('virtual_transactions')
      .select(
        'id, portfolio_id, kind, instrument, symbol, quantity, price, fees, amount, trade_date, created_at',
      )
      .eq('symbol', symbol)
      .eq('instrument', 'action'),
    db.from('company_splits').select('effective_date, ratio').eq('symbol', symbol),
  ])
  if (rows.error) fail(rows.error)
  const market: Market = {
    companies: new Map(),
    bonds: new Map(),
    funds: new Map(),
    splits: new Map([
      [
        symbol,
        (splits.data ?? []).map((row) => ({ effective_date: row.effective_date, ratio: Number(row.ratio) })),
      ],
    ]),
  }
  return portfolios.map((portfolio) => {
    const transactions = (rows.data ?? [])
      .filter((row) => row.portfolio_id === portfolio.id)
      .map(
        (row) =>
          ({
            ...row,
            quantity: row.quantity === null ? null : Number(row.quantity),
            price: row.price === null ? null : Number(row.price),
            fees: Number(row.fees ?? 0),
            amount: row.amount === null ? null : Number(row.amount),
          }) as unknown as VirtualTransaction,
      )
    return { portfolio, quantity: heldQuantity(transactions, symbol, market) }
  })
}
