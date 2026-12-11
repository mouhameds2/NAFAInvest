// Fonction serveur : récupère la clôture du jour sur brvm.org et la publie
// dans market_closings (bande défilante du site).
//
// Appels acceptés :
// - tâche planifiée (pg_cron) avec l'en-tête x-sync-secret ;
// - administrateur connecté (Espace équipe).
// Les deux peuvent demander un test (dryRun) : lecture sans publication.
//
// Rien n'est publié tant que le réglage brvm_auto_sync est désactivé.

import { createClient } from 'npm:@supabase/supabase-js@2'
import { parseBrvmHomepage } from './parse.ts'

const BRVM_URL = 'https://www.brvm.org/fr'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
})

async function log(status: string, message: string, sessionDate: string | null = null) {
  await admin.from('sync_runs').insert({ status, message, session_date: sessionDate })
}

/** Vrai si l'appel vient de la tâche planifiée ou d'un administrateur connecté. */
async function authorize(req: Request): Promise<'cron' | 'admin' | null> {
  const secret = req.headers.get('x-sync-secret')
  if (secret) {
    const { data } = await admin.rpc('check_sync_secret', { candidate: secret })
    return data === true ? 'cron' : null
  }
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return null
  const { data: userData } = await admin.auth.getUser(token)
  const userId = userData.user?.id
  if (!userId) return null
  const { data: role } = await admin
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .eq('role', 'admin')
    .maybeSingle()
  return role ? 'admin' : null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée.' }, 405)

  const caller = await authorize(req)
  if (!caller) return json({ error: 'Accès refusé.' }, 401)

  const body = (await req.json().catch(() => ({}))) as { dryRun?: boolean }
  // Test de lecture sans publication : admin (Espace équipe) ou serveur.
  const dryRun = body.dryRun === true

  const { data: setting } = await admin
    .from('app_settings')
    .select('value')
    .eq('key', 'brvm_auto_sync')
    .maybeSingle()
  const enabled = (setting?.value as { enabled?: boolean } | null)?.enabled === true

  if (!enabled && !dryRun) {
    if (caller === 'cron')
      await log('desactive', 'Récupération automatique désactivée : rien n’a été publié.')
    return json({ status: 'desactive', message: 'La récupération automatique est désactivée.' })
  }

  try {
    const response = await fetch(BRVM_URL, {
      headers: { 'User-Agent': 'NAFA-Invest/1.0 (clôture quotidienne ; contact : nafainvest1@gmail.com)' },
    })
    if (!response.ok) throw new Error(`brvm.org a répondu ${response.status}.`)
    const parsed = parseBrvmHomepage(await response.text())

    if (dryRun) {
      await log(
        'test',
        `Test réussi : clôture du ${parsed.sessionDate} lue (${parsed.movers.length} titres).`,
        parsed.sessionDate,
      )
      return json({ status: 'test', parsed })
    }

    const today = new Date().toISOString().slice(0, 10)
    if (parsed.sessionDate !== today) {
      const message = `Données du ${parsed.sessionDate} : pas de séance aujourd’hui (jour férié ?) ou clôture pas encore publiée.`
      await log('ignore', message, parsed.sessionDate)
      return json({ status: 'ignore', message })
    }
    if (!parsed.marketClosed) {
      const message = 'La séance n’est pas encore close : nouvel essai au prochain passage.'
      await log('ignore', message, parsed.sessionDate)
      return json({ status: 'ignore', message })
    }

    // Une clôture saisie à la main par l'équipe n'est jamais écrasée.
    const { data: existing } = await admin
      .from('market_closings')
      .select('source')
      .eq('session_date', parsed.sessionDate)
      .maybeSingle()
    if (existing?.source === 'manuel') {
      const message = 'Clôture déjà saisie par l’équipe pour cette séance : conservée telle quelle.'
      await log('ignore', message, parsed.sessionDate)
      return json({ status: 'ignore', message })
    }

    const { error } = await admin.from('market_closings').upsert(
      {
        session_date: parsed.sessionDate,
        composite: parsed.composite,
        composite_change: parsed.compositeChange,
        brvm30: parsed.brvm30,
        brvm30_change: parsed.brvm30Change,
        brvm_pres: parsed.brvmPres,
        brvm_pres_change: parsed.brvmPresChange,
        movers: parsed.movers,
        source: 'auto',
        created_by: null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'session_date' },
    )
    if (error) throw new Error(error.message)

    const message = `Clôture du ${parsed.sessionDate} publiée automatiquement (${parsed.movers.length} titres).`
    await log('publie', message, parsed.sessionDate)
    return json({ status: 'publie', message })
  } catch (caughtError) {
    const message = caughtError instanceof Error ? caughtError.message : String(caughtError)
    await log('erreur', message)
    return json({ status: 'erreur', message }, 500)
  }
})
