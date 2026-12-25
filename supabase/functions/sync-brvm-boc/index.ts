// Fonction serveur : lit le dernier Bulletin officiel de la cote (BOC) de la
// BRVM et publie le PER, le rendement net des actions (company_ratios) et les
// valeurs liquidatives des OPCVM (fund_navs).
//
// Appels acceptés : tâche planifiée (x-sync-secret) ou administrateur connecté.
// Rien n'est publié tant que le réglage brvm_auto_sync est désactivé.
// Corps optionnel : { dryRun?: boolean, url?: string } (url : un BOC précis sur brvm.org).

import { createClient } from 'npm:@supabase/supabase-js@2'
import { extractText, getDocumentProxy } from 'npm:unpdf@0.12.1'
import { parseBocDate, parseBocFunds, parseBocStocks, parsePrestige, parseShares } from './parse.ts'

const LISTING_URL = 'https://www.brvm.org/fr/bulletins-officiels-de-la-cote'
const FILES_PREFIX = 'https://www.brvm.org/sites/default/files/'
const SHARES_URL = 'https://www.brvm.org/fr/capitalisations/0'
const PRESTIGE_URL = 'https://www.brvm.org/fr/liste-des-societes-prestige'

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
  await admin.from('sync_runs').insert({ job: 'boc', status, message, session_date: sessionDate })
}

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

const fetchOptions = { headers: { 'User-Agent': 'Mozilla/5.0 (NAFA Invest)' } }

/** Adresse du BOC le plus récent publié sur brvm.org. */
async function latestBocUrl(): Promise<string | null> {
  const response = await fetch(LISTING_URL, fetchOptions)
  if (!response.ok) return null
  const html = await response.text()
  const links = [...html.matchAll(/boc_(\d{8})(_\d+)?\.pdf/gi)].map((match) => ({
    file: match[0],
    date: match[1],
    suffix: Number((match[2] ?? '_0').slice(1)),
  }))
  if (!links.length) return null
  links.sort((a, b) => b.date.localeCompare(a.date) || b.suffix - a.suffix)
  return FILES_PREFIX + links[0].file
}

/** Nombre de titres (page Capitalisations) et composition du BRVM Prestige. */
async function syncSharesAndPrestige(symbols: string[]): Promise<string> {
  const notes: string[] = []
  try {
    const response = await fetch(SHARES_URL, fetchOptions)
    const shares = response.ok ? parseShares(await response.text(), symbols) : new Map<string, number>()
    for (const [symbol, count] of shares) {
      await admin.from('listed_companies').update({ shares: count }).eq('symbol', symbol)
    }
    notes.push(`${shares.size} nombres de titres.`)
  } catch {
    notes.push('Nombres de titres non lus.')
  }
  try {
    const response = await fetch(PRESTIGE_URL, fetchOptions)
    const members = response.ok ? parsePrestige(await response.text(), symbols) : []
    // Garde-fou : on ne remplace la composition que si la liste paraît complète.
    if (members.length >= 10 && members.length <= 15) {
      await admin
        .from('index_members')
        .delete()
        .eq('index_code', 'prestige')
        .not('symbol', 'in', `(${members.join(',')})`)
      await admin
        .from('index_members')
        .upsert(
          members.map((symbol) => ({
            index_code: 'prestige',
            symbol,
            source: 'brvm',
            updated_at: new Date().toISOString(),
          })),
        )
      notes.push(`BRVM Prestige : ${members.length} valeurs.`)
    } else {
      notes.push(`BRVM Prestige non modifié (${members.length} valeurs lues).`)
    }
  } catch {
    notes.push('BRVM Prestige non lu.')
  }
  return notes.join(' ')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée.' }, 405)

  const caller = await authorize(req)
  if (!caller) return json({ error: 'Accès refusé.' }, 401)

  const body = (await req.json().catch(() => ({}))) as { dryRun?: boolean; url?: string }
  const dryRun = body.dryRun === true

  const { data: setting } = await admin
    .from('app_settings')
    .select('value')
    .eq('key', 'brvm_auto_sync')
    .maybeSingle()
  const enabled = (setting?.value as { enabled?: boolean } | null)?.enabled === true
  if (!enabled && !dryRun) {
    if (caller === 'cron') await log('desactive', 'Récupération automatique désactivée : BOC non lu.')
    return json({ status: 'desactive', message: 'La récupération automatique est désactivée.' })
  }

  try {
    const url =
      body.url && body.url.startsWith(FILES_PREFIX) && /boc_\d{8}(_\d+)?\.pdf$/i.test(body.url)
        ? body.url
        : await latestBocUrl()
    if (!url) {
      await log('erreur', 'Aucun BOC trouvé sur brvm.org.')
      return json({ status: 'erreur', message: 'Aucun BOC trouvé.' }, 502)
    }

    const response = await fetch(url, fetchOptions)
    if (!response.ok) throw new Error(`BOC inaccessible (${response.status}).`)
    const pdf = await getDocumentProxy(new Uint8Array(await response.arrayBuffer()))
    const { text } = await extractText(pdf, { mergePages: false })
    const content = Array.isArray(text) ? text.join('\n') : text

    const sessionDate = parseBocDate(content)
    if (!sessionDate) throw new Error('Date du BOC introuvable.')

    const [{ data: companies }, { data: funds }] = await Promise.all([
      admin.from('listed_companies').select('symbol'),
      admin.from('investment_funds').select('name'),
    ])
    const stocks = parseBocStocks(
      content,
      (companies ?? []).map((row) => row.symbol),
    )
    const navs = parseBocFunds(
      content,
      (funds ?? []).map((row) => row.name),
    )

    if (stocks.length < 20) throw new Error(`Lecture incomplète : ${stocks.length} actions reconnues.`)

    const summary = {
      sessionDate,
      url,
      stocks: stocks.length,
      withPer: stocks.filter((row) => row.per !== null).length,
      funds: navs.length,
    }
    if (dryRun)
      return json({ status: 'test', ...summary, sample: stocks.slice(0, 5), navs: navs.slice(0, 5) })

    const now = new Date().toISOString()
    const { error: ratiosError } = await admin
      .from('company_ratios')
      .upsert(stocks.map((row) => ({ ...row, session_date: sessionDate, source_url: url, updated_at: now })))
    if (ratiosError) throw new Error(ratiosError.message)
    if (navs.length) {
      const { error: navError } = await admin
        .from('fund_navs')
        .upsert(navs.map((row) => ({ ...row, session_date: sessionDate, updated_at: now })))
      if (navError) throw new Error(navError.message)
    }

    const extras = await syncSharesAndPrestige((companies ?? []).map((row) => row.symbol))

    const message = `BOC du ${sessionDate} : ${summary.stocks} actions (${summary.withPer} PER), ${summary.funds} OPCVM. ${extras}`
    await log('ok', message, sessionDate)
    return json({ status: 'ok', ...summary, extras })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur inconnue.'
    await log('erreur', `BOC : ${message}`)
    return json({ status: 'erreur', message }, 500)
  }
})
