import { AlertTriangle } from 'lucide-react'
import { PremiumGate } from '../../components/PremiumGate'
import { PortfolioCard } from '../../components/PortfolioCard'
import { useAuth } from '../../context/AuthContext'
import { portfolios } from '../../data/portfolios'
import { getPortfolioContent } from '../../lib/portfolioContent'
import { usePremiumContentGroup } from '../../lib/premiumContent'
import { canAccessPortfolio, canSeePortfolioZones } from '../../lib/subscription'

export function PortfolioDashboardPage() {
  const { profile } = useAuth()
  const plan = profile?.subscription_plan ?? 'free'
  const premium = usePremiumContentGroup<unknown>('portfolio-')

  return (
    <div>
      <div className="rounded-lg border border-gold/40 bg-gold/10 p-5">
        <p className="flex gap-3 text-sm leading-6 text-ink">
          <AlertTriangle className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
          <span>
            Les portefeuilles modèles sont des exemples pédagogiques construits selon une méthodologie
            interne. Ils doivent être adaptés à la situation personnelle de chaque investisseur.
          </span>
        </p>
      </div>

      <div className="mt-6 rounded-lg border border-mist bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase text-gold-deep">Portefeuilles modèles premium</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">Accès selon votre plan membre.</h1>
        <p className="mt-4 text-sm leading-6 text-graphite">
          Gratuit et Starter affichent un accès limité. Investisseur et Premium débloquent les zones d’entrée,
          vigilance, critique et sortie.
        </p>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        {portfolios.map((portfolio, index) =>
          canAccessPortfolio(plan, index) ? (
            <PortfolioCard
              key={portfolio.name}
              portfolio={portfolio}
              {...getPortfolioContent(premium, index)}
              showZones={canSeePortfolioZones(plan)}
            />
          ) : (
            <PremiumGate
              key={portfolio.name}
              requiredPlan={index === 0 ? 'starter' : 'investor'}
              title={
                index === 0
                  ? `${portfolio.name} est réservé au plan Starter`
                  : `${portfolio.name} est réservé aux plans Investisseur et Premium`
              }
              description={
                index === 0
                  ? 'Passez Starter pour accéder au premier portefeuille modèle. Les zones détaillées restent réservées au plan Investisseur.'
                  : 'Passez à un plan supérieur pour accéder à tous les portefeuilles modèles et à leurs zones détaillées.'
              }
            >
              <PortfolioCard portfolio={portfolio} />
            </PremiumGate>
          ),
        )}
      </div>
    </div>
  )
}
