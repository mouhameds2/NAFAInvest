// Simulateur pédagogique de crédit Lombard (prêt garanti par des titres).
// Les taux d'avance sont des hypothèses d'école : chaque banque fixe les siens.

export type CollateralKind = 'action' | 'obligation' | 'opcvm'

export type Liquidity = 'élevée' | 'moyenne' | 'faible' | 'très faible'

/** Liquidité d'une action selon la valeur moyenne échangée par séance (FCFA). */
export function stockLiquidity(avgDailyValue: number | null, prestige: boolean): Liquidity {
  if (avgDailyValue === null) return prestige ? 'moyenne' : 'faible'
  if (avgDailyValue >= 50_000_000 || (prestige && avgDailyValue >= 10_000_000)) return 'élevée'
  if (avgDailyValue >= 10_000_000) return 'moyenne'
  if (avgDailyValue >= 2_000_000) return 'faible'
  return 'très faible'
}

/** Taux d'avance d'école selon le type de garantie et sa liquidité. */
export function schoolLtv(kind: CollateralKind, liquidity?: Liquidity): number {
  if (kind === 'obligation') return 60
  if (kind === 'opcvm') return 70
  switch (liquidity) {
    case 'élevée':
      return 50
    case 'moyenne':
      return 35
    case 'faible':
      return 20
    default:
      return 0
  }
}

export const USURY_RATE = 14

export type LombardInput = {
  collateral: number
  /** Taux d'avance accordé, en %. */
  ltv: number
  loan: number
  /** Taux d'intérêt annuel, en %. */
  rate: number
  months: number
  /** Ratio prêt / garantie qui déclenche l'appel de marge (par défaut : taux d'avance + 10 points). */
  callRatio?: number
  /** Ratio qui déclenche la vente forcée (par défaut : taux d'avance + 20 points). */
  saleRatio?: number
  /** Frais de nantissement, en % de la valeur nantie, avec un minimum. */
  pledgeFeeRate?: number
  pledgeFeeMin?: number
}

export type LombardResult = {
  maxLoan: number
  loanRatio: number
  /** Baisse de la garantie (en %) qui déclenche l'appel de marge. */
  marginCallDrop: number
  /** Baisse de la garantie (en %) qui déclenche la vente forcée. */
  forcedSaleDrop: number
  callRatio: number
  saleRatio: number
  interest: number
  fees: number
  totalCost: number
  /** Coût annuel rapporté au montant emprunté, en %. */
  annualCostRate: number
}

export function simulateLombard(input: LombardInput): LombardResult {
  const { collateral, ltv, loan, rate, months } = input
  const feeRate = input.pledgeFeeRate ?? 0.25
  const feeMin = input.pledgeFeeMin ?? 10_000
  const maxLoan = Math.max(0, (collateral * ltv) / 100)
  const loanRatio = collateral > 0 ? (loan / collateral) * 100 : 0
  const callRatio = input.callRatio ?? Math.min(100, ltv + 10)
  const saleRatio = input.saleRatio ?? Math.min(100, ltv + 20)
  // Le ratio prêt / valeur dépasse un seuil quand la valeur tombe sous prêt / seuil.
  const dropTo = (ratio: number) =>
    collateral > 0 && loan > 0 && ratio > 0 ? Math.max(0, (1 - loan / (ratio / 100) / collateral) * 100) : 100
  const marginCallDrop = dropTo(callRatio)
  const forcedSaleDrop = dropTo(saleRatio)
  // Intérêts simples sur la durée (remboursement à l'échéance).
  const interest = (loan * rate * months) / 1200
  // Nantissement + mainlevée.
  const fees = loan > 0 ? 2 * Math.max((collateral * feeRate) / 100, feeMin) : 0
  const totalCost = interest + fees
  const annualCostRate = loan > 0 && months > 0 ? ((totalCost / loan) * 1200) / months : 0
  return {
    maxLoan,
    loanRatio,
    marginCallDrop,
    forcedSaleDrop,
    callRatio,
    saleRatio,
    interest,
    fees,
    totalCost,
    annualCostRate,
  }
}

/** Jours de séance pour revendre la garantie en ne pesant que 20 % des échanges quotidiens. */
export function daysToSell(collateral: number, avgDailyValue: number | null): number | null {
  if (!avgDailyValue || avgDailyValue <= 0) return null
  return Math.ceil(collateral / (0.2 * avgDailyValue))
}
