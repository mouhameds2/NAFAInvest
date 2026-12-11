// Lecture de la page d'accueil de brvm.org : date de mise à jour, statut de la
// séance, indices (tableau « Activités du marché ») et Top 5 / Flop 5.
// Toute anomalie lève une erreur : on ne publie jamais une clôture douteuse.

export type ParsedMover = { symbol: string; price: number; change: number }

export type ParsedClosing = {
  sessionDate: string // AAAA-MM-JJ, date de la « Dernière mise à jour »
  marketClosed: boolean
  composite: number
  compositeChange: number
  brvm30: number | null
  brvm30Change: number | null
  brvmPres: number | null
  brvmPresChange: number | null
  movers: ParsedMover[]
}

const MONTHS: Record<string, number> = {
  janvier: 1,
  fevrier: 2,
  mars: 3,
  avril: 4,
  mai: 5,
  juin: 6,
  juillet: 7,
  aout: 8,
  septembre: 9,
  octobre: 10,
  novembre: 11,
  decembre: 12,
}

const stripAccents = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

/** « 11 195 », « 483,73 », « -0,52 » → nombre. */
export function toNumber(raw: string): number {
  const clean = raw.replace(/&nbsp;|\u00a0|\u202f|\s/g, '').replace(',', '.')
  const value = Number(clean)
  if (!clean || Number.isNaN(value)) throw new Error(`Nombre illisible : « ${raw} »`)
  return value
}

function tableHtml(html: string, className: string): string {
  const match = html.match(
    new RegExp(`<table[^>]*class="[^"]*\\b${className}\\b[^"]*"[\\s\\S]*?</table>`, 'i'),
  )
  if (!match)
    throw new Error(`Tableau « ${className} » introuvable : la structure de brvm.org a peut-être changé.`)
  return match[0]
}

/** Lignes « libellé | valeur | variation % » d'un tableau. */
function rows(table: string): { label: string; value: number; change: number }[] {
  const pattern =
    /<tr[^>]*>\s*<td[^>]*>\s*([^<]+?)\s*<\/td>\s*<td[^>]*>\s*([^<]+?)\s*<\/td>\s*<td[^>]*>\s*([-+]?[\d\s,.]+?)\s*%/gi
  const result: { label: string; value: number; change: number }[] = []
  for (const match of table.matchAll(pattern)) {
    result.push({ label: match[1].trim(), value: toNumber(match[2]), change: toNumber(match[3]) })
  }
  return result
}

export function parseBrvmHomepage(html: string): ParsedClosing {
  const majMatch = stripAccents(html).match(
    /Derniere mise a jour\s*:\s*[a-z]+,?\s*(\d{1,2})\s+([a-z]+),?\s*(\d{4})/i,
  )
  if (!majMatch) throw new Error('Date de « Dernière mise à jour » introuvable.')
  const month = MONTHS[majMatch[2].toLowerCase()]
  if (!month) throw new Error(`Mois inconnu : « ${majMatch[2]} »`)
  const sessionDate = `${majMatch[3]}-${String(month).padStart(2, '0')}-${majMatch[1].padStart(2, '0')}`

  const marketClosed = /class="seance-fermee"/i.test(html) || /S[ée]ance ferm[ée]e/i.test(html)

  const indices = rows(tableHtml(html, 'activity'))
  const composite = indices.find((row) => row.label.toUpperCase() === 'BRVM-C')
  const brvm30 = indices.find((row) => row.label.toUpperCase() === 'BRVM-30')
  const brvmPres = indices.find((row) => row.label.toUpperCase() === 'BRVM-PRES')
  if (!composite) throw new Error('Indice BRVM-C introuvable.')

  const movers = [...rows(tableHtml(html, 'top-five')), ...rows(tableHtml(html, 'flop-five'))].map((row) => ({
    symbol: row.label.toUpperCase(),
    price: row.value,
    change: row.change,
  }))

  // Garde-fous : valeurs plausibles, sinon on refuse de publier.
  const plausible = (value: number, min: number, max: number) => value >= min && value <= max
  if (!plausible(composite.value, 50, 5000) || !plausible(composite.change, -30, 30)) {
    throw new Error(`Valeur BRVM-C anormale (${composite.value} ; ${composite.change} %).`)
  }
  if (brvm30 && (!plausible(brvm30.value, 20, 5000) || !plausible(brvm30.change, -30, 30))) {
    throw new Error(`Valeur BRVM-30 anormale (${brvm30.value} ; ${brvm30.change} %).`)
  }
  if (brvmPres && (!plausible(brvmPres.value, 20, 5000) || !plausible(brvmPres.change, -30, 30))) {
    throw new Error(`Valeur BRVM-PRES anormale (${brvmPres.value} ; ${brvmPres.change} %).`)
  }
  for (const mover of movers) {
    if (!/^[A-Z0-9 ]{2,12}$/.test(mover.symbol) || !plausible(mover.change, -30, 30) || mover.price <= 0) {
      throw new Error(`Ligne de titre anormale : ${JSON.stringify(mover)}`)
    }
  }

  return {
    sessionDate,
    marketClosed,
    composite: composite.value,
    compositeChange: composite.change,
    brvm30: brvm30?.value ?? null,
    brvm30Change: brvm30?.change ?? null,
    brvmPres: brvmPres?.value ?? null,
    brvmPresChange: brvmPres?.change ?? null,
    movers,
  }
}
