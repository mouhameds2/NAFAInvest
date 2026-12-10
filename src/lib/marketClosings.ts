import { isSupabaseConfigured, supabase } from './supabase'

export type Mover = {
  symbol: string
  price: number | null
  change: number | null
}

export type MarketClosing = {
  id: string
  session_date: string
  composite: number | null
  composite_change: number | null
  brvm30: number | null
  brvm30_change: number | null
  movers: Mover[]
  updated_at: string
}

export type MarketClosingInput = Omit<MarketClosing, 'id' | 'updated_at'>

const COLUMNS = 'id, session_date, composite, composite_change, brvm30, brvm30_change, movers, updated_at'

/** Dernières clôtures publiées (la plus récente en premier). Lecture publique. */
export async function listMarketClosings(limit = 1): Promise<MarketClosing[]> {
  if (!isSupabaseConfigured || !supabase) return []
  const { data, error } = await supabase
    .from('market_closings')
    .select(COLUMNS)
    .order('session_date', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data ?? []) as MarketClosing[]
}

/** Publie ou corrige la clôture d'une séance (éditeur ou admin). */
export async function saveMarketClosing(input: MarketClosingInput): Promise<void> {
  if (!supabase) throw new Error('Base de données indisponible.')
  const { error } = await supabase
    .from('market_closings')
    .upsert({ ...input, updated_at: new Date().toISOString() }, { onConflict: 'session_date' })
  if (error) throw new Error(error.message)
}

export async function deleteMarketClosing(id: string): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.from('market_closings').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

const numberFormat = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })

export function formatNumber(value: number | null | undefined): string {
  return value === null || value === undefined ? '' : numberFormat.format(value)
}

export function formatChange(value: number | null | undefined): string {
  if (value === null || value === undefined) return ''
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  return `${sign}${numberFormat.format(Math.abs(value))} %`
}

export function formatSessionDate(isoDate: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${isoDate}T12:00:00`))
}
