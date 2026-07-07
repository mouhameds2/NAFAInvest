import { AlertTriangle } from 'lucide-react'
import { PageHero } from '../components/PageHero'
import { PortfolioCard } from '../components/PortfolioCard'
import { SectionHeader } from '../components/SectionHeader'
import { portfolios } from '../data/portfolios'

const portfolioDisclaimer =
  'Les informations présentées sont fournies à titre éducatif et informatif. Elles ne constituent pas un conseil en investissement personnalisé.'

export function PortfoliosPage() {
  return (
    <>
      <PageHero
        eyebrow="Portefeuilles modèles"
        title="Des allocations indicatives pour comparer les profils, horizons et risques."
        description="La V1 affiche une base de portefeuilles éducatifs avec objectif, horizon, risque, performance indicative, allocation, statuts et zones de décision."
      />

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 rounded-lg border border-gold/40 bg-white p-5">
            <p className="flex gap-3 text-sm leading-6 text-ink">
              <AlertTriangle className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
              <span>{portfolioDisclaimer}</span>
            </p>
          </div>

          <SectionHeader
            eyebrow="Modèles"
            title="Huit portefeuilles pour préparer les futurs profils investisseurs."
            description="Chaque carte peut ensuite être reliée à une base de données, à une grille d’éligibilité et à un tableau de suivi personnalisé."
          />
          <div className="mt-10 grid gap-5 xl:grid-cols-2">
            {portfolios.map((portfolio) => (
              <PortfolioCard key={portfolio.name} portfolio={portfolio} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
