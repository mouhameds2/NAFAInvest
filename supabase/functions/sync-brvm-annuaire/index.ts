// Fonction serveur : met à jour l'annuaire du marché (sociétés cotées,
// obligations, OPCVM/FCP, SGI) depuis les pages publiques de brvm.org.
// Données de référence uniquement (pas de cours).
//
// Appels acceptés : tâche planifiée (en-tête x-sync-secret) ou administrateur
// connecté. { "dryRun": true } lit tout sans rien écrire.

import { createClient } from 'npm:@supabase/supabase-js@2'
import {
  parseBonds,
  parseBrokers,
  parseCompanies,
  parseFunds,
  parseSectorSymbols,
  type Broker,
} from './parse.ts'

const BASE = 'https://www.brvm.org/fr'
const SECTORS: Record<string, string> = {
  '194': 'Consommation de base',
  '195': 'Consommation discrétionnaire',
  '196': 'Énergie',
  '197': 'Industriels',
  '198': 'Services financiers',
  '199': 'Services publics',
  '200': 'Télécommunications',
}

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

async function authorize(req: Request): Promise<boolean> {
  const secret = req.headers.get('x-sync-secret')
  if (secret) {
    const { data } = await admin.rpc('check_sync_secret', { candidate: secret })
    return data === true
  }
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return false
  const { data: userData } = await admin.auth.getUser(token)
  if (!userData.user) return false
  const { data: role } = await admin
    .from('user_roles')
    .select('role')
    .eq('user_id', userData.user.id)
    .eq('role', 'admin')
    .maybeSingle()
  return Boolean(role)
}

async function page(path: string): Promise<string> {
  const response = await fetch(`${BASE}${path}`, {
    headers: { 'User-Agent': 'NAFA-Invest/1.0 (annuaire ; contact : nafainvest1@gmail.com)' },
  })
  if (!response.ok) throw new Error(`brvm.org a répondu ${response.status} pour ${path}.`)
  return response.text()
}

async function log(status: string, message: string) {
  await admin.from('sync_runs').insert({ job: 'annuaire', status, message })
}

/** Remplace le contenu d'une table par la liste lue (garde-fou : liste non vide). */
async function replaceAll<T extends Record<string, unknown>>(
  table: string,
  rows: T[],
  key: string,
  minimum: number,
) {
  if (rows.length < minimum) {
    throw new Error(
      `${table} : seulement ${rows.length} lignes lues (minimum ${minimum}), rien n'a été modifié.`,
    )
  }
  const now = new Date().toISOString()
  const { error } = await admin.from(table).upsert(
    rows.map((row) => ({ ...row, updated_at: now })),
    { onConflict: key },
  )
  if (error) throw new Error(`${table} : ${error.message}`)
  // Retire ce qui n'est plus publié (lignes non mises à jour à l'instant).
  const { error: deleteError } = await admin.from(table).delete().lt('updated_at', now)
  if (deleteError) throw new Error(`${table} : ${deleteError.message}`)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée.' }, 405)
  if (!(await authorize(req))) return json({ error: 'Accès refusé.' }, 401)
  const body = (await req.json().catch(() => ({}))) as { dryRun?: boolean }

  try {
    // Sociétés cotées et secteurs
    const companies = parseCompanies(await page('/cours-actions/0'))
    for (const [id, sector] of Object.entries(SECTORS)) {
      const symbols = new Set(parseSectorSymbols(await page(`/cours-actions/${id}`)))
      for (const company of companies) if (symbols.has(company.symbol)) company.sector = sector
    }

    const bonds = parseBonds(await page('/cours-obligations/0'))
    const funds = parseFunds(await page('/valeurs-liquidative'))

    // SGI : annuaire paginé, doublons retirés (même nom ou même adresse e-mail).
    const brokers: Broker[] = []
    for (let index = 0; index < 20; index++) {
      const found = parseBrokers(await page(`/intervenants/sgi/tous?page=${index}`))
      if (!found.length) break
      for (const broker of found) {
        const duplicate = brokers.some(
          (other) =>
            other.name.toUpperCase() === broker.name.toUpperCase() ||
            (broker.email && other.email?.toLowerCase() === broker.email.toLowerCase()),
        )
        if (!duplicate) brokers.push(broker)
      }
    }

    const summary = `${companies.length} sociétés, ${bonds.length} obligations, ${funds.length} OPCVM, ${brokers.length} SGI`
    if (body.dryRun) {
      return json({
        status: 'test',
        summary,
        sample: {
          companies: companies.slice(0, 3),
          withoutSector: companies.filter((company) => !company.sector).map((company) => company.symbol),
          bonds: bonds.slice(0, 3),
          funds: funds.slice(0, 3),
          brokers: brokers.slice(0, 3),
        },
      })
    }

    await replaceAll('listed_companies', companies, 'symbol', 30)
    await replaceAll('listed_bonds', bonds, 'code', 50)
    await replaceAll('investment_funds', funds, 'name,manager', 30)
    await replaceAll('brokers', brokers, 'name', 15)

    await log('publie', `Annuaire mis à jour : ${summary}.`)
    return json({ status: 'publie', summary })
  } catch (caughtError) {
    const message = caughtError instanceof Error ? caughtError.message : String(caughtError)
    await log('erreur', `Annuaire : ${message}`)
    return json({ status: 'erreur', message }, 500)
  }
})
