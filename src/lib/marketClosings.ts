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

// ---------------------------------------------------------------------------
// Jours de séance (lundi à vendredi). Les jours fériés ne sont pas connus :
// le rédacteur corrige la date si besoin.
// ---------------------------------------------------------------------------

/** Heure (UTC) après laquelle la séance du jour est considérée comme close. */
const SESSION_CLOSE_UTC_HOUR = 16

const toIso = (date: Date) => date.toISOString().slice(0, 10)

function previousWeekday(date: Date): Date {
  const result = new Date(date)
  do {
    result.setUTCDate(result.getUTCDate() - 1)
  } while (result.getUTCDay() === 0 || result.getUTCDay() === 6)
  return result
}

/** Date de la dernière séance close : aujourd'hui après la clôture, sinon le jour ouvré précédent. */
export function lastSessionDate(now = new Date()): string {
  const day = now.getUTCDay()
  const isWeekday = day !== 0 && day !== 6
  if (isWeekday && now.getUTCHours() >= SESSION_CLOSE_UTC_HOUR) return toIso(now)
  return toIso(previousWeekday(now))
}

/** Nombre de séances (jours ouvrés) écoulées entre deux dates ISO, la première exclue. */
export function sessionsBetween(fromIso: string, toIsoDate: string): number {
  let count = 0
  const cursor = new Date(`${fromIso}T12:00:00Z`)
  const end = new Date(`${toIsoDate}T12:00:00Z`)
  while (cursor < end) {
    cursor.setUTCDate(cursor.getUTCDate() + 1)
    const day = cursor.getUTCDay()
    if (day !== 0 && day !== 6) count += 1
  }
  return count
}
