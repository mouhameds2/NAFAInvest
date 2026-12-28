// Simulateur pédagogique de dilution : un petit investisseur entre au premier
// tour, puis la société lève à nouveau sans qu'il remette d'argent.

export type Round = { label: string; preMoney: number; raised: number }

export type RoundResult = {
  label: string
  postMoney: number
  /** Part (en %) des nouveaux investisseurs du tour. */
  newInvestors: number
  founders: number
  you: number
  /** Valeur théorique de votre part au prix du tour. */
  yourValue: number
  /** Prix par rapport au tour précédent (< 1 : levée en baisse). */
  priceChange: number | null
}

/**
 * Les fondateurs détiennent 100 % au départ. Au premier tour, vous apportez
 * `yourInvestment`, compris dans le montant levé.
 */
export function simulateDilution(rounds: Round[], yourInvestment: number): RoundResult[] {
  let founders = 100
  let you = 0
  let previousPost: number | null = null
  return rounds.map((round, index) => {
    const postMoney = round.preMoney + round.raised
    const newShare = postMoney > 0 ? (round.raised / postMoney) * 100 : 0
    const keep = 1 - newShare / 100
    founders *= keep
    you *= keep
    if (index === 0) you += postMoney > 0 ? (Math.min(yourInvestment, round.raised) / postMoney) * 100 : 0
    const priceChange = previousPost ? round.preMoney / previousPost : null
    previousPost = postMoney
    return {
      label: round.label,
      postMoney,
      newInvestors: newShare,
      founders,
      you,
      yourValue: (postMoney * you) / 100,
      priceChange,
    }
  })
}
