// Fonction serveur : met à jour l'annuaire du marché (sociétés cotées,
// obligations, OPCVM/FCP, SGI, rapports des sociétés) depuis les pages
// publiques de brvm.org.
//
// Appels acceptés : tâche planifiée (en-tête x-sync-secret) ou administrateur
// connecté. { "dryRun": true } lit tout sans rien écrire.
// { "mode": "cours" } : derniers cours, historique, dernières annonces (chaque soir) ;
// mode complet (par défaut) : tout l'annuaire + rapports, annonces et dividendes.
// Les cours ne sont enregistrés que si brvm_auto_sync est activé.

import { createClient } from 'npm:@supabase/supabase-js@2'
import {
  parseBonds,
  parseBrokers,
  parseCompanies,
  parseAnnouncements,
  parseDividends,
  parseFunds,
  mergeDividends,
  parseReports,
  parseSectorSymbols,
  parseUpdateDate,
  type Announcement,
  type Broker,
  type Report,
} from './parse.ts'

// Rubriques « Annonces émetteurs » de brvm.org.
const ANNOUNCEMENT_TYPES: Record<string, string> = {
  communiques: 'Communiqué',
  'convocations-assemblees-generales': 'Assemblée générale',
  'projets-de-resolution': 'Assemblée générale',
  'changements-de-dirigeants': 'Dirigeants',
  'notations-financieres': 'Notation',
  'franchissements-de-seuil': 'Actionnariat',
}

/** Avis de paiement de dividendes (les plus récents d'abord). */
async function dividends(pages: number) {
  const rows = []
  for (let index = 0; index < pages; index++) {
    try {
      const found = parseDividends(await page(`/esv/paiement-de-dividendes?page=${index}`))
      if (!found.length) break
      rows.push(...found)
    } catch {
      break
    }
  }
  return mergeDividends(rows)
}

async function announcements(pages: number): Promise<Announcement[]> {
  const found: Announcement[] = []
  for (const [slug, category] of Object.entries(ANNOUNCEMENT_TYPES)) {
    for (let index = 0; index < pages; index++) {
      try {
        const items = parseAnnouncements(
          await page(`/emetteurs/type-annonces/${slug}?page=${index}`),
          category,
        )
        found.push(...items)
      } catch {
        break
      }
    }
  }
  return [...new Map(found.map((item) => [item.url, item])).values()]
}

// Page « rapports » de brvm.org pour chaque société cotée.
const REPORT_PAGES: Record<string, string[]> = {
  ABJC: ['servair-abidjan-ci'],
  BBGC: ['bbgci'],
  BICB: ['biic'],
  BICC: ['bici-ci'],
  BNBC: ['bernabe-ci'],
  BOAB: ['bank-africa-bn'],
  BOABF: ['bank-africa-bf'],
  BOAC: ['bank-africa-ci'],
  BOAM: ['bank-africa-ml'],
  BOAN: ['bank-africa-ng'],
  BOAS: ['bank-africa-sn'],
  CABC: ['sicable'],
  CBIBF: ['coris-bank-international'],
  CFAC: ['cfao-motors-ci'],
  CIEC: ['cie-ci'],
  ECOC: ['ecobank-ci'],
  ETIT: ['ecobank-tg'],
  FTSC: ['filtisac-ci'],
  LNBB: ['lnb'],
  NEIC: ['nei-ceda-ci'],
  NSBC: ['nsbc'],
  NTLC: ['nestle-ci'],
  ONTBF: ['onatel-bf'],
  ORAC: ['orange-ci'],
  ORGT: ['oragroup'],
  PALC: ['palm-ci'],
  PRSC: ['tractafric-ci'],
  SAFC: ['safca-ci'],
  SCRC: ['sucrivoire'],
  SDCC: ['sodeci'],
  SDSC: ['bollore-transport-logistics'],
  SEMC: ['crown-siem-ci'],
  SGBC: ['sgb-ci', 'sgci'],
  SHEC: ['vivo-energy-ci'],
  SIBC: ['sib'],
  SICC: ['sicor'],
  SIVC: ['air-liquide-ci'],
  SLBC: ['solibra'],
  SMBC: ['smb'],
  SNTS: ['sonatel'],
  SOGC: ['sogb'],
  SPHC: ['saph-ci'],
  STAC: ['setao-ci'],
  STBC: ['sitab'],
  TTLC: ['total'],
  TTLS: ['totalenergies-marketing-sn', 'total-senegal-sa'],
  UNLC: ['unilever-ci'],
  UNXC: ['uniwax-ci'],
}

const REPORTS_PER_COMPANY = 8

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

async function pricesEnabled(): Promise<boolean> {
  const { data } = await admin.from('app_settings').select('value').eq('key', 'brvm_auto_sync').maybeSingle()
  return (data?.value as { enabled?: boolean } | null)?.enabled === true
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

/** Ajoute ou met à jour des lignes sans rien supprimer (historique, annonces). */
async function upsertAll(table: string, rows: Record<string, unknown>[], key: string) {
  if (!rows.length) return
  const { error } = await admin.from(table).upsert(rows, { onConflict: key })
  if (error) throw new Error(`${table} : ${error.message}`)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée.' }, 405)
  if (!(await authorize(req))) return json({ error: 'Accès refusé.' }, 401)
  const body = (await req.json().catch(() => ({}))) as { dryRun?: boolean; mode?: string }
  const quick = body.mode === 'cours'

  try {
    // Sociétés cotées (et derniers cours, seulement si la récupération est autorisée)
    const pricesPage = await page('/cours-actions/0')
    const withPrices = await pricesEnabled()
    const priceDate = withPrices ? parseUpdateDate(pricesPage) : null
    const companies = parseCompanies(pricesPage).map((company) =>
      withPrices
        ? { ...company, price_date: priceDate }
        : {
            ...company,
            last_price: null,
            previous_price: null,
            open_price: null,
            change: null,
            volume: null,
            price_date: null,
          },
    )

    const bonds = parseBonds(await page('/cours-obligations/0')).map((bond) =>
      withPrices ? bond : { ...bond, price: null, accrued_coupon: null },
    )
    const history =
      withPrices && priceDate
        ? companies
            .filter((company) => company.last_price !== null)
            .map((company) => ({
              symbol: company.symbol,
              session_date: priceDate,
              close: company.last_price,
              volume: company.volume,
            }))
        : []

    if (quick) {
      const news = await announcements(1)
      const payouts = await dividends(1)
      const summary = `cours ${withPrices ? `du ${priceDate}` : 'non publiés (récupération désactivée)'}, ${news.length} annonces, ${payouts.length} dividendes`
      if (body.dryRun)
        return json({
          status: 'test',
          summary,
          sample: { companies: companies.slice(0, 3) },
        })
      const { error } = await admin.from('listed_companies').upsert(
        companies.map(
          ({
            symbol,
            name,
            country,
            last_price,
            previous_price,
            open_price,
            change,
            volume,
            price_date,
          }) => ({
            symbol,
            name,
            country,
            last_price,
            previous_price,
            open_price,
            change,
            volume,
            price_date,
          }),
        ),
        { onConflict: 'symbol' },
      )
      if (error) throw new Error(`listed_companies : ${error.message}`)
      await upsertAll('listed_bonds', bonds, 'code')
      await upsertAll('company_prices', history, 'symbol,session_date')
      await upsertAll('company_announcements', news, 'url')
      await upsertAll('company_dividends', payouts, 'symbol,fiscal_year')
      await log('publie', `Annuaire (cours) : ${summary}.`)
      return json({ status: 'publie', summary })
    }

    for (const [id, sector] of Object.entries(SECTORS)) {
      const symbols = new Set(parseSectorSymbols(await page(`/cours-actions/${id}`)))
      for (const company of companies) if (symbols.has(company.symbol)) company.sector = sector
    }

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

    // Rapports récents de chaque société (les plus récents d'abord).
    const reports: Report[] = []
    for (const company of companies) {
      const found: Report[] = []
      for (const slug of REPORT_PAGES[company.symbol] ?? []) {
        try {
          found.push(...parseReports(await page(`/rapports-societe-cotes/${slug}`), company.symbol))
        } catch {
          // Page absente : on passe à la suivante.
        }
      }
      const unique = [...new Map(found.map((report) => [report.url, report])).values()]
      unique.sort((a, b) => (b.published_on ?? '').localeCompare(a.published_on ?? ''))
      reports.push(...unique.slice(0, REPORTS_PER_COMPANY))
    }

    const news = await announcements(3)
    const payouts = await dividends(50)
    const summary = `${companies.length} sociétés, ${bonds.length} obligations, ${funds.length} OPCVM, ${brokers.length} SGI, ${reports.length} rapports, ${news.length} annonces, ${payouts.length} dividendes`
    if (body.dryRun) {
      return json({
        status: 'test',
        summary,
        sample: {
          companies: companies.slice(0, 2),
          withoutSector: companies.filter((company) => !company.sector).map((company) => company.symbol),
          withoutReports: companies
            .filter((company) => !reports.some((report) => report.symbol === company.symbol))
            .map((company) => company.symbol),
          reports: reports.slice(0, 2),
        },
      })
    }

    await replaceAll('listed_companies', companies, 'symbol', 30)
    await replaceAll('listed_bonds', bonds, 'code', 50)
    await replaceAll('investment_funds', funds, 'name,manager', 30)
    await replaceAll('brokers', brokers, 'name', 15)
    await replaceAll('company_reports', reports, 'url', 20)
    await upsertAll('company_prices', history, 'symbol,session_date')
    await upsertAll('company_announcements', news, 'url')
    await upsertAll('company_dividends', payouts, 'symbol,fiscal_year')

    await log('publie', `Annuaire mis à jour : ${summary}.`)
    return json({ status: 'publie', summary })
  } catch (caughtError) {
    const message = caughtError instanceof Error ? caughtError.message : String(caughtError)
    await log('erreur', `Annuaire : ${message}`)
    return json({ status: 'erreur', message }, 500)
  }
})
