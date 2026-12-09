import { AlertTriangle, CalendarDays, RefreshCw } from 'lucide-react'
import { PremiumGate } from '../components/PremiumGate'
import { PageHero } from '../components/PageHero'
import { PortfolioCard } from '../components/PortfolioCard'
import { SectionHeader } from '../components/SectionHeader'
import { useAuth } from '../context/AuthContext'
import { portfolios } from '../data/portfolios'
import { GLOBAL_EDUCATIONAL_DISCLAIMER, REGULATORY_NOTICE } from '../lib/disclaimers'
import { getPortfolioContent } from '../lib/portfolioContent'
import { usePremiumContentGroup } from '../lib/premiumContent'
import { canAccessPortfolio, canSeePortfolioZones } from '../lib/subscription'

const lastUpdated = '7 juillet 2026'

export function PortfoliosPage() {
  const { profile } = useAuth()
  const plan = profile?.subscription_plan ?? 'free'
  const premium = usePremiumContentGroup<unknown>('portfolio-')

  return (
    <>
      <PageHero
        eyebrow="Portefeuilles modèles"
        title="Des allocations indicatives pour comparer les profils, horizons et risques."
        description="Huit portefeuilles pédagogiques, mis à jour chaque semaine, pour comprendre comment une allocation se construit selon le profil, l’horizon et le risque. Ce ne sont pas des recommandations d’achat ou de vente."
      >
        <div className="flex flex-wrap gap-3">
          <span className="inline-flex items-center gap-2 rounded-md bg-gold px-3 py-2 text-sm font-semibold text-ink">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Mise à jour hebdomadaire
          </span>
          <span className="inline-flex items-center gap-2 rounded-md border border-white/20 px-3 py-2 text-sm font-semibold text-white">
            <CalendarDays className="h-4 w-4 text-gold" aria-hidden="true" />
            Dernière mise à jour : {lastUpdated}
          </span>
        </div>
      </PageHero>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 rounded-lg border border-gold bg-gold/10 p-5 shadow-sm">
            <p className="flex gap-3 text-sm leading-6 text-ink">
              <AlertTriangle className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
              <span>
                {GLOBAL_EDUCATIONAL_DISCLAIMER} {REGULATORY_NOTICE}
              </span>
            </p>
          </div>

          <SectionHeader
            eyebrow="Modèles"
            title="Huit portefeuilles pour préparer les futurs profils investisseurs."
            description="Chaque carte peut ensuite être reliée à une base de données, à une grille d’éligibilité et à un tableau de suivi personnalisé."
          />
          <div className="mt-10 grid gap-5 xl:grid-cols-2">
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
                  title={`${portfolio.name} est un contenu premium`}
                  description={
                    index === 0
                      ? 'Le plan gratuit donne accès au diagnostic simple et à quelques cours. Passez Starter pour débloquer le premier portefeuille modèle.'
                      : 'Passez au plan Investisseur ou Premium pour débloquer tous les portefeuilles modèles et leurs zones détaillées.'
                  }
                >
                  <PortfolioCard portfolio={portfolio} />
                </PremiumGate>
              ),
            )}
          </div>
        </div>
      </section>
    </>
  )
}
