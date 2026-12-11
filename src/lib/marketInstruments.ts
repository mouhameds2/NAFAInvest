import { isSupabaseConfigured, supabase } from './supabase'

export type InstrumentCategory = 'obligation' | 'opcvm'

export type MarketInstrument = {
  id: string
  category: InstrumentCategory
  symbol: string
  /** Cours (obligation) ou valeur liquidative (OPCVM), en FCFA. */
  price: number | null
  /** Taux du coupon en % (obligations). */
  rate: number | null
  /** Variation en % (facultative). */
  change: number | null
  as_of: string
  position: number
}

export type InstrumentInput = Omit<MarketInstrument, 'id'> & { id?: string }

export const CATEGORY_LABELS: Record<InstrumentCategory, string> = {
  obligation: 'Obligations',
  opcvm: 'OPCVM',
}

const COLUMNS = 'id, category, symbol, price, rate, change, as_of, position'

/** Instruments suivis (lecture publique), triés par catégorie puis par ordre. */
export async function listInstruments(): Promise<MarketInstrument[]> {
  if (!isSupabaseConfigured || !supabase) return []
  const { data, error } = await supabase
    .from('market_instruments')
    .select(COLUMNS)
    .order('category')
    .order('position')
  if (error) throw new Error(error.message)
  return (data ?? []) as MarketInstrument[]
}

/**
 * Enregistre la liste d'une catégorie telle qu'affichée dans l'éditeur :
 * met à jour ou ajoute chaque ligne, supprime celles qui ont été retirées.
 */
export async function saveInstruments(
  category: InstrumentCategory,
  rows: InstrumentInput[],
  removedIds: string[],
): Promise<void> {
  if (!supabase) throw new Error('Base de données indisponible.')
  if (removedIds.length) {
    const { error } = await supabase.from('market_instruments').delete().in('id', removedIds)
    if (error) throw new Error(error.message)
  }
  const now = new Date().toISOString()
  for (const [position, row] of rows.entries()) {
    const values = {
      symbol: row.symbol,
      price: row.price,
      rate: category === 'obligation' ? row.rate : null,
      change: row.change,
      as_of: row.as_of,
      position,
    }
    const { error } = row.id
      ? await supabase
          .from('market_instruments')
          .update({ ...values, updated_at: now })
          .eq('id', row.id)
      : await supabase.from('market_instruments').insert({ ...values, category })
    if (error) {
      if (error.code === '23505') throw new Error(`« ${row.symbol} » figure déjà dans la liste.`)
      throw new Error(error.message)
    }
  }
}
