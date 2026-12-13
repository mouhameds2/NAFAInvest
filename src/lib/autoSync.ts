import { supabase } from './supabase'

export type SyncRunStatus = 'publie' | 'ignore' | 'erreur' | 'desactive' | 'test'

export type SyncRun = {
  id: number
  status: SyncRunStatus
  session_date: string | null
  message: string | null
  ran_at: string
}

export const SYNC_STATUS_LABELS: Record<SyncRunStatus, string> = {
  publie: 'Publiée',
  ignore: 'Rien à publier',
  erreur: 'Échec',
  desactive: 'Désactivée',
  test: 'Test',
}

/** Réglage de la récupération automatique (admin uniquement ; null sinon). */
export async function getAutoSyncEnabled(): Promise<boolean | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', 'brvm_auto_sync')
    .maybeSingle()
  if (error || !data) return null
  return (data.value as { enabled?: boolean }).enabled === true
}

export async function setAutoSyncEnabled(enabled: boolean): Promise<void> {
  if (!supabase) throw new Error('Base de données indisponible.')
  const { data, error } = await supabase
    .from('app_settings')
    .update({ value: { enabled }, updated_at: new Date().toISOString() })
    .eq('key', 'brvm_auto_sync')
    .select('key')
  if (error) throw new Error(error.message)
  if (!data?.length) throw new Error('Seul un administrateur peut modifier ce réglage.')
}

/** Dernières exécutions (éditeur et admin). */
export async function listSyncRuns(limit = 5): Promise<SyncRun[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('sync_runs')
    .select('id, status, session_date, message, ran_at')
    .order('ran_at', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data ?? []) as SyncRun[]
}

export type SyncTestResult = {
  status: string
  message?: string
  parsed?: {
    sessionDate: string
    composite: number
    compositeChange: number
    brvm30: number | null
    brvm30Change: number | null
    brvmPres: number | null
    brvmPresChange: number | null
    movers: { symbol: string; price: number; change: number }[]
  }
}

/** Lance la récupération : test (rien n'est publié) ou publication immédiate. */
export async function runAutoSync(dryRun: boolean): Promise<SyncTestResult> {
  if (!supabase) throw new Error('Base de données indisponible.')
  const { data, error } = await supabase.functions.invoke('sync-brvm-closing', { body: { dryRun } })
  if (error) {
    const context = (error as { context?: Response }).context
    const body = context ? await context.json().catch(() => null) : null
    throw new Error(body?.message ?? body?.error ?? error.message)
  }
  return data as SyncTestResult
}

/** Relit les cours de l'annuaire (ou les retire si la récupération est désactivée). */
export async function refreshDirectoryPrices(): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.functions.invoke('sync-brvm-annuaire', { body: { mode: 'cours' } })
  if (error) throw new Error(error.message)
}
