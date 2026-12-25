// Lecture du Bulletin officiel de la cote (BOC) de la BRVM, une fois le PDF
// converti en texte : PER et rendement net des actions, valeur liquidative
// des OPCVM.

export type StockRatios = {
  symbol: string
  per: number | null
  net_yield: number | null
  last_dividend: number | null
  /** Variation depuis le début de l'année, en %. */
  ytd: number | null
}

export type FundNav = { name: string; nav: number; nav_date: string }

const SECTORS = '(?:CB|CD|ENE|FIN|IND|SPU|TEL)'
const DATE = /(\d{1,2})-([a-zéûô]+)\.?-(\d{2})/i

const num = (value: string | undefined): number | null => {
  if (!value) return null
  const cleaned = value.replace(/\s/g, '').replace(',', '.')
  const parsed = Number(cleaned.startsWith('.') ? `0${cleaned}` : cleaned)
  return Number.isFinite(parsed) ? parsed : null
}

/** Date du bulletin (« vendredi 18 décembre 2026 »). */
export function parseBocDate(text: string): string | null {
  const months: Record<string, string> = {
    janvier: '01',
    fevrier: '02',
    mars: '03',
    avril: '04',
    mai: '05',
    juin: '06',
    juillet: '07',
    aout: '08',
    septembre: '09',
    octobre: '10',
    novembre: '11',
    decembre: '12',
  }
  const plain = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  const match = plain.match(/(?:lundi|mardi|mercredi|jeudi|vendredi)\s+(\d{1,2})\s+([a-z]+)\s+(\d{4})/)
  const month = match ? months[match[2]] : undefined
  return match && month ? `${match[3]}-${month}-${match[1].padStart(2, '0')}` : null
}

/**
 * Lignes du marché des actions : « FIN BOAB BANK OF AFRICA BN 8 450 … 585 26-mai-26 7,13 % 16,54 ».
 * Fin de ligne : dernier dividende net, date de paiement, rendement net (%), PER.
 */
export function parseBocStocks(text: string, symbols: string[]): StockRatios[] {
  const flat = text.replace(/\s+/g, ' ')
  const starts: { symbol: string; index: number }[] = []
  for (const symbol of symbols) {
    const match = new RegExp(`\\b${SECTORS} ${symbol} `).exec(flat)
    if (match) starts.push({ symbol, index: match.index })
  }
  starts.sort((a, b) => a.index - b.index)

  return starts.map(({ symbol, index }, position) => {
    const nextStart = starts[position + 1]?.index ?? flat.length
    let segment = flat.slice(index, nextStart)
    // Coupe aux titres de section qui peuvent suivre la dernière ligne d'un tableau.
    const stop = segment.search(/ (TOTAL|COMPARTIMENT|Code Sect|Symbole Titre) /)
    if (stop > 0) segment = segment.slice(0, stop)

    let per: number | null = null
    let netYield: number | null = null
    let dividend: number | null = null

    const date = DATE.exec(segment)
    // Variation annuelle : 2e pourcentage de la ligne, avant la date du dividende.
    const beforeDividend = date ? segment.slice(0, date.index) : segment
    const percents = [...beforeDividend.matchAll(/(-?\d+,\d+)\s*%/g)]
    const ytd = percents.length >= 2 ? num(percents[1][1]) : null
    if (date) {
      const before = segment.slice(0, date.index).trim().split(' ')
      dividend = num(before[before.length - 1])
      const after = segment.slice(date.index + date[0].length).trim()
      const withYield = after.match(/^(\d+,\d+)\s*%\s*(\d+,\d+)?/)
      if (withYield) {
        netYield = num(withYield[1])
        per = num(withYield[2])
      } else {
        const perOnly = after.match(/^(\d+,\d+)$/)
        per = perOnly ? num(perOnly[1]) : null
      }
    } else {
      // Pas de dividende : le PER est le dernier nombre décimal après la dernière variation.
      const lastPercent = segment.lastIndexOf('%')
      const tail = segment
        .slice(lastPercent + 1)
        .trim()
        .split(' ')
      const last = tail[tail.length - 1]
      if (/^\d+,\d{2}$/.test(last) && tail.length > 3) per = num(last)
    }
    if (per !== null && (per <= 0 || per > 5000)) per = null
    return { symbol, per, net_yield: netYield, last_dividend: dividend, ytd }
  })
}

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .trim()

const toIso = (value: string) => {
  const [day, month, year] = value.split('/')
  return `${year}-${month}-${day}`
}

/** « 13 359,52 » (jetons) → 13359.52. */
const joinNumber = (tokens: string[]) => num(tokens.join(''))

/**
 * Valeurs liquidatives : « FCP VALORIS A 5 000 21 885,14 16/12/2026 21 750,19 17/12/2026 … ».
 * Après le nom : catégorie, valeur d'origine, VL précédente et sa date, puis
 * VL du jour et sa date (ou « ND ND »). On retient la plus récente.
 */
export function parseBocFunds(text: string, fundNames: string[]): FundNav[] {
  const names = [...new Set(fundNames)]
    .map((name) => ({ name, key: normalize(name) }))
    .filter((item) => item.key.length >= 6)
    .sort((a, b) => b.key.length - a.key.length)
  const isDate = (token: string) => /^\d{2}\/\d{2}\/\d{4}$/.test(token)
  const found = new Map<string, FundNav>()

  for (const line of text.split('\n')) {
    const normalized = ` ${normalize(line)} `
    const fund = names.find((item) => normalized.includes(` ${item.key} `))
    if (!fund || found.has(fund.name)) continue
    // Repère le nom dans la ligne d'origine (accents et ponctuation tolérés).
    const pattern = fund.key
      .split(' ')
      .map((word) => word.replace(/[A-Z]/g, (c) => `[${c}${c.toLowerCase()}]`))
      .join('[^A-Za-z0-9]+')
    const plainLine = line.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    const match = new RegExp(pattern).exec(plainLine)
    if (!match) continue
    const tokens = plainLine
      .slice(match.index + match[0].length)
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
    // Catégorie (A, D, OMLT, OCT, OATC, O…), puis les nombres.
    const start = tokens.findIndex((token) => /^[A-Z]{1,5}$/.test(token))
    if (start < 0) continue
    const rest = tokens.slice(start + 1)
    const d1 = rest.findIndex(isDate)
    if (d1 < 1) continue
    // Valeur d'origine : un jeton de 4 chiffres ou plus, ou un groupe suivi de « 000 ».
    let originEnd = 1
    if (rest[0].length <= 3) while (rest[originEnd] === '000') originEnd++
    const nav1 = joinNumber(rest.slice(originEnd, d1))
    let nav = nav1
    let date = rest[d1]
    const d2 = rest.findIndex((token, index) => index > d1 && isDate(token))
    if (d2 > d1 + 1 && rest[d1 + 1] !== 'ND') {
      const nav2 = joinNumber(rest.slice(d1 + 1, d2))
      if (nav2) {
        nav = nav2
        date = rest[d2]
      }
    }
    if (!nav || nav <= 0) continue
    found.set(fund.name, { name: fund.name, nav, nav_date: toIso(date) })
  }
  return [...found.values()]
}

/** Cellules texte des lignes d'un tableau HTML. */
function htmlRows(html: string): string[][] {
  return [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((row) =>
    [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((cell) =>
      cell[1]
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;|&#160;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    ),
  )
}

/** Page « Capitalisations » de brvm.org : nombre de titres par société. */
export function parseShares(html: string, symbols: string[]): Map<string, number> {
  const known = new Set(symbols)
  const shares = new Map<string, number>()
  for (const cells of htmlRows(html)) {
    if (cells.length < 4 || !known.has(cells[0])) continue
    const count = Number(cells[2].replace(/[^\d]/g, ''))
    if (Number.isFinite(count) && count > 0) shares.set(cells[0], count)
  }
  return shares
}

/** Page « Liste des sociétés » du BRVM Prestige : symboles du tableau. */
export function parsePrestige(html: string, symbols: string[]): string[] {
  const known = new Set(symbols)
  const found = new Set<string>()
  for (const cells of htmlRows(html)) {
    // Le tableau de la liste a 7 colonnes (symbole, émetteur, cours, var, YTD, PER, capitalisation) ;
    // les petits tableaux Top 5 / Flop 5 en ont 3.
    if (cells.length >= 6 && known.has(cells[0])) found.add(cells[0])
  }
  return [...found]
}
