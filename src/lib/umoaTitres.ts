// Émissions de titres publics de l'UMOA (bons et obligations du Trésor),
// lues directement par le navigateur du visiteur sur l'interface publique
// d'umoatitres.org (le site refuse les requêtes venant de serveurs).

const COUNTRIES: Record<number, string> = {
  67: 'Bénin',
  354: 'Bénin',
  68: 'Burkina Faso',
  69: "Côte d'Ivoire",
  70: 'Guinée-Bissau',
  71: 'Mali',
  72: 'Niger',
  73: 'Sénégal',
  74: 'Togo',
  238: 'UMOA',
}

const STATUSES: Record<number, string> = { 271: 'Planifiée', 272: 'Reportée', 273: 'Annulée' }

export type SecuritiesIssue = {
  id: number
  title: string
  country: string | null
  status: string
  issue_type: string | null
  auction_date: string | null
  value_date: string | null
  amount: number | null
  instruments: { type: string; months: number | null; maturity: string | null; rate: number | null }[]
  results: { type: string; yield: number | null; coverage: number | null; retained: number | null }[]
  link: string | null
}

type Raw = {
  id: number
  link?: string
  title?: { rendered?: string }
  pays?: number[]
  statut?: number[]
  acf?: Record<string, unknown>
}

const decode = (value: string) =>
  value
    .replace(/&rsquo;|&#8217;/g, '’')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&amp;/g, '&')
    .trim()

const ymd = (value: unknown): string | null => {
  const text = String(value ?? '')
  return /^\d{8}$/.test(text) ? `${text.slice(0, 4)}-${text.slice(4, 6)}-${text.slice(6, 8)}` : null
}

const num = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number(String(value).replace(',', '.'))
  return Number.isFinite(parsed) ? parsed : null
}

function mapIssue(raw: Raw): SecuritiesIssue {
  const acf = raw.acf ?? {}
  const title = decode(raw.title?.rendered ?? '')
  const auction = title.match(/(\d{2})\.(\d{2})\.(\d{4})/)
  const statuses = (raw.statut ?? []).map((id) => STATUSES[id]).filter(Boolean)
  const status = statuses.includes('Annulée')
    ? 'Annulée'
    : statuses.includes('Reportée')
      ? 'Reportée'
      : 'Planifiée'

  const rawInstruments = [
    ...((acf.instruments_es as Record<string, unknown>[] | null) ?? []),
    ...((acf.instruments_os as Record<string, unknown>[] | null) ?? []),
  ]
  const instruments = rawInstruments.map((item) => ({
    type: String(item.instrument ?? '').trim() || 'Titre',
    months: num(item.duree),
    maturity: ymd(item.echeance),
    rate: num(item.valeur_du_taux_dinteret),
  }))
  if (!instruments.length && acf.duree) {
    instruments.push({
      type: String(acf.type_emission ?? 'Titre'),
      months: num(acf.duree),
      maturity: ymd(acf.echeance),
      rate: num(acf.taux_dinteret_valeur),
    })
  }

  const results = ((acf.resultats as Record<string, unknown>[] | null) ?? []).map((item) => ({
    type: String(item.instrument_concerne ?? '').trim() || 'Titre',
    yield: num(item.rendement_moyen_pondere),
    coverage: num(item.taux_de_couverture_du_montant_mis_en_adjudication),
    retained: num(item.soumissions_retenues),
  }))

  return {
    id: raw.id,
    title,
    country: COUNTRIES[(raw.pays ?? [])[0]] ?? null,
    status,
    issue_type: acf.type_emission ? String(acf.type_emission) : null,
    auction_date: auction ? `${auction[3]}-${auction[2]}-${auction[1]}` : null,
    value_date: ymd(acf.date),
    amount: num(acf.montant),
    instruments,
    results,
    link: raw.link ?? null,
  }
}

const API = 'https://umoatitres.org/wp-json/wp/v2/emission?per_page=100&_fields=id,link,title,pays,statut,acf'

/** Dernières émissions (à venir et réalisées), les plus récentes d'abord. */
export async function loadSecuritiesIssues(): Promise<SecuritiesIssue[]> {
  const response = await fetch(API)
  if (!response.ok) throw new Error(`UMOA-Titres a répondu ${response.status}.`)
  const issues = ((await response.json()) as Raw[]).map(mapIssue)
  return issues.sort((a, b) => (b.auction_date ?? '').localeCompare(a.auction_date ?? ''))
}
