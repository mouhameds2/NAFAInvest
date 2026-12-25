import { AlertTriangle } from 'lucide-react'
import { PortfolioCard } from '../../components/PortfolioCard'
import { usePortfolioModels } from '../../lib/usePortfolioModels'

export function PortfolioDashboardPage() {
  const models = usePortfolioModels()
  const ordered = [
    ...models.filter((model) => model.highlighted === 'principal'),
    ...models.filter((model) => model.highlighted === 'secondaire'),
    ...models.filter((model) => !model.highlighted),
  ]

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
        <p className="text-sm font-semibold uppercase text-gold-deep">Portefeuilles modèles</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">Accès selon votre plan membre.</h1>
        <p className="mt-4 text-sm leading-6 text-graphite">
          Starter débloque le premier modèle. Investisseur et Premium débloquent les huit modèles et leurs
          points d’attention : notion clé, éléments à surveiller, signal de risque et moments pour réexaminer.
        </p>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {ordered.map((model) => (
          <PortfolioCard key={model.portfolio.slug} {...model} />
        ))}
      </div>
    </div>
  )
}
