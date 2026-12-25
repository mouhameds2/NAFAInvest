import { useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import { portfolios, type Portfolio } from '../data/portfolios'
import { computeDiagnostic } from './diagnostic'
import { getPortfolioContent, type PortfolioContent } from './portfolioContent'
import { usePremiumContentGroup } from './premiumContent'
import { canAccessPortfolio, canSeePortfolioZones, getPlanDefinition } from './subscription'

export type PortfolioModel = PortfolioContent & {
  portfolio: Portfolio
  index: number
  /** Plan requis quand le détail n'est pas inclus. */
  locked?: { label: string }
  /** Points d'attention visibles (plan Investisseur et plus). */
  showWatch: boolean
  highlighted?: 'principal' | 'secondaire'
}

/** Portefeuilles modèles avec leur contenu réservé, selon le plan et le diagnostic. */
export function usePortfolioModels(): PortfolioModel[] {
  const { profile, latestDiagnostic } = useAuth()
  const plan = profile?.subscription_plan ?? 'free'
  const premium = usePremiumContentGroup<unknown>('model-')

  return useMemo(() => {
    const result = latestDiagnostic ? computeDiagnostic(latestDiagnostic) : null
    return portfolios.map((portfolio, index) => {
      const allowed = canAccessPortfolio(plan, index)
      const highlighted =
        result?.portfolio === portfolio.name
          ? 'principal'
          : result?.secondaryPortfolio === portfolio.name
            ? 'secondaire'
            : undefined
      return {
        portfolio,
        index,
        ...(allowed ? getPortfolioContent(premium, index) : {}),
        locked: allowed
          ? undefined
          : { label: getPlanDefinition(index === 0 ? 'starter' : 'investor').label },
        showWatch: canSeePortfolioZones(plan),
        highlighted,
      }
    })
  }, [latestDiagnostic, plan, premium])
}
