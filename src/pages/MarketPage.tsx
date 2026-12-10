import { AlertTriangle } from 'lucide-react'
import { MarketAnalysisCard } from '../components/MarketAnalysisCard'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'
import { marketAnalyses } from '../data/marketAnalyses'
import { GLOBAL_EDUCATIONAL_DISCLAIMER } from '../lib/disclaimers'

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
              <span>{GLOBAL_EDUCATIONAL_DISCLAIMER}</span>
            </p>
          </div>

          <SectionHeader
            eyebrow="Veille"
            title="Le format de nos analyses."
            description="Les cartes ci-dessous illustrent les rubriques suivies : résumé hebdomadaire, tendances BRVM, taux obligataires, valeurs à surveiller, dividendes, émissions, introductions en Bourse et actualités."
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
