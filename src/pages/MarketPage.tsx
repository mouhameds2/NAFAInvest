import { AlertTriangle } from 'lucide-react'
import { MarketAnalysisCard } from '../components/MarketAnalysisCard'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'
import { marketAnalyses } from '../data/marketAnalyses'

const disclaimer =
  "NAFA Invest fournit des contenus éducatifs et informatifs. Les informations publiées ne constituent pas une recommandation personnalisée, ni une sollicitation à acheter ou vendre un produit financier. Tout investissement comporte des risques de perte en capital."

export function MarketPage() {
  return (
    <>
      <PageHero
        eyebrow="Analyse de marché"
        title="Une veille structurée sur la BRVM, les taux et les événements financiers."
        description="La page prépare une future base dynamique avec cartes d’analyse, catégories, dates, niveau de risque et résumés exploitables."
      />

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 rounded-lg border border-gold/40 bg-gold/10 p-5">
            <p className="flex gap-3 text-sm leading-6 text-ink">
              <AlertTriangle className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
              <span>{disclaimer}</span>
            </p>
          </div>

          <SectionHeader
            eyebrow="Veille"
            title="Cartes d’analyse pour la V1."
            description="Les contenus ci-dessous sont des exemples de structure : résumé hebdomadaire, tendances BRVM, taux obligataires, valeurs à surveiller, dividendes, émissions, IPO et actualités."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {marketAnalyses.map((analysis) => (
              <MarketAnalysisCard key={analysis.title} analysis={analysis} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
