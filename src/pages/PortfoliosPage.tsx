import { AlertTriangle, ClipboardCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { PortfolioCard } from '../components/PortfolioCard'
import { SectionHeader } from '../components/SectionHeader'
import { useAuth } from '../context/AuthContext'
import { GLOBAL_EDUCATIONAL_DISCLAIMER, REGULATORY_NOTICE } from '../lib/disclaimers'
import { usePortfolioModels } from '../lib/usePortfolioModels'

export function PortfoliosPage() {
  const { hasDiagnostic } = useAuth()
  const models = usePortfolioModels()
  // Le modèle proche du profil passe en tête.
  const ordered = [
    ...models.filter((model) => model.highlighted === 'principal'),
    ...models.filter((model) => model.highlighted === 'secondaire'),
    ...models.filter((model) => !model.highlighted),
  ]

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
            description="Chaque modèle montre comment on répartit son argent entre actions, obligations, OPCVM et liquidités selon son profil. Le détail explique le rôle de chaque famille de produits et ce qu’il faut surveiller."
          />

          {!hasDiagnostic ? (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-mist bg-white p-5">
              <p className="text-sm text-ink">
                Fais le diagnostic investisseur pour voir quel modèle est le plus proche de ton profil.
              </p>
              <Link
                to="/diagnostic-investisseur"
                className="focus-ring inline-flex h-10 items-center gap-2 rounded-md bg-gold px-4 text-sm font-semibold text-ink hover:bg-gold-deep hover:text-white"
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                Faire le diagnostic
              </Link>
            </div>
          ) : null}

          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {ordered.map((model) => (
              <PortfolioCard key={model.portfolio.slug} {...model} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
