import { AlertTriangle } from 'lucide-react'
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

export function PortfoliosPage() {
  const { profile } = useAuth()
  const plan = profile?.subscription_plan ?? 'free'
  const premium = usePremiumContentGroup<unknown>('portfolio-')

  return (
    <>
      <PageHero
        eyebrow="Portefeuilles modèles"
        title="Des allocations indicatives pour comparer les profils, horizons et risques."
        description="Huit portefeuilles pédagogiques pour comprendre comment une allocation se construit selon le profil, l’horizon et le risque. Ce ne sont pas des recommandations d’achat ou de vente."
      />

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
            title="Huit portefeuilles, du plus prudent au plus dynamique."
            description="Chaque portefeuille indique son objectif, son horizon et son niveau de risque. Le détail (allocation, produits, zones de vigilance) est réservé aux membres abonnés."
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
