// Filtre « finance islamique » simplifié, à titre pédagogique : il signale les
// activités généralement jugées non conformes (intérêt, tabac, alcool, porc,
// jeux de hasard). La conformité d'un titre se vérifie auprès d'un comité charia.

/** Sociétés cotées dont l'activité principale pose problème, avec la raison. */
const COMPANY_ISSUES: Record<string, string> = {
  STBC: 'SITAB fabrique et vend des cigarettes : le tabac est exclu de la finance islamique.',
  SLBC: 'Solibra produit et vend des boissons alcoolisées : l’alcool est exclu de la finance islamique.',
  LNBB: 'La Loterie Nationale du Bénin organise des jeux de hasard, exclus de la finance islamique.',
}

const INTEREST_SECTOR = 'Services financiers'

const ISLAMIC_NAME = /\b(BARAKA|SALAM|ISLAM\w*|CHARIA|SHARIA|SUKUK|IJARA|HALAL)\b/i
export const isIslamicName = (name: string) => ISLAMIC_NAME.test(name)

export type ScreenedInstrument =
  | { instrument: 'action'; symbol: string; sector?: string | null; name?: string }
  | { instrument: 'obligation'; name: string }
  | { instrument: 'opcvm'; name: string }

/** Raison pour laquelle un titre ne correspond pas à la finance islamique, ou null. */
export function islamicIssue(item: ScreenedInstrument): string | null {
  if (item.instrument === 'action') {
    const known = COMPANY_ISSUES[item.symbol]
    if (known) return known
    if (item.sector === INTEREST_SECTOR) {
      return `${item.name ?? item.symbol} est une banque, une assurance ou une société de crédit : son activité repose sur l’intérêt (riba), exclu de la finance islamique.`
    }
    return null
  }
  if (item.instrument === 'obligation') {
    return isIslamicName(item.name)
      ? null
      : 'Une obligation classique rapporte des intérêts (riba) : seuls les sukuk sont conçus pour la finance islamique.'
  }
  return isIslamicName(item.name)
    ? null
    : 'Ce fonds ne se présente pas comme conforme à la charia : il peut détenir des obligations ou des banques.'
}

/** La personne a choisi la finance islamique dans son diagnostic. */
export const wantsIslamicFinance = (diagnostic: { products: readonly string[] } | null | undefined) =>
  Boolean(diagnostic?.products.includes('Portefeuille islamique'))
