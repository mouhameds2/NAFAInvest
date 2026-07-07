import { AlertTriangle, ArrowRight, Target } from 'lucide-react'
import type { Portfolio, ProductStatus } from '../data/portfolios'

const riskClass = {
  Faible: 'bg-sage/10 text-sage',
  Modéré: 'bg-gold/15 text-gold-deep',
  Élevé: 'bg-red-50 text-red-700',
}

const statusClass: Record<ProductStatus, string> = {
  Acheter: 'bg-sage/10 text-sage',
  Conserver: 'bg-cloud text-ink',
  Surveiller: 'bg-gold/15 text-gold-deep',
  Alléger: 'bg-orange-50 text-orange-700',
  Sortir: 'bg-red-50 text-red-700',
}

type PortfolioCardProps = {
  portfolio: Portfolio
}

export function PortfolioCard({ portfolio }: PortfolioCardProps) {
  return (
    <article className="flex h-full flex-col rounded-lg border border-mist bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-ink">{portfolio.name}</h3>
          <p className="mt-1 text-sm font-semibold text-gold-deep">{portfolio.subtitle}</p>
        </div>
        <span className={['rounded-md px-3 py-1 text-xs font-semibold', riskClass[portfolio.risk]].join(' ')}>
          Risque {portfolio.risk.toLowerCase()}
        </span>
      </div>

      <p className="mt-4 text-sm leading-6 text-graphite">{portfolio.objective}</p>

      <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        <div className="rounded-md bg-paper p-3">
          <p className="font-semibold text-ink">Horizon recommandé</p>
          <p className="mt-1 text-graphite">{portfolio.horizon}</p>
        </div>
        <div className="rounded-md bg-paper p-3">
          <p className="font-semibold text-ink">Performance cible</p>
          <p className="mt-1 text-graphite">{portfolio.performanceTarget}</p>
        </div>
      </div>

      <div className="mt-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Target className="h-4 w-4 text-sage" aria-hidden="true" />
          Allocation type
        </p>
        <ul className="mt-3 grid gap-2">
          {portfolio.allocation.map((item) => (
            <li key={item} className="rounded-md border border-mist px-3 py-2 text-sm text-graphite">
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5">
        <p className="text-sm font-semibold text-ink">Produits inclus</p>
        <ul className="mt-3 space-y-2">
          {portfolio.products.map((product) => (
            <li key={product.name} className="flex items-center justify-between gap-3 rounded-md bg-paper px-3 py-2 text-sm">
              <span className="text-graphite">{product.name}</span>
              <span className={['rounded-md px-2 py-1 text-xs font-semibold', statusClass[product.status]].join(' ')}>
                {product.status}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 flex-1 rounded-md border border-gold/40 bg-gold/10 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <AlertTriangle className="h-4 w-4 text-gold-deep" aria-hidden="true" />
          Zones de décision
        </p>
        <dl className="mt-3 grid gap-2 text-sm">
          <div>
            <dt className="font-semibold text-ink">Zone d’entrée</dt>
            <dd className="text-graphite">{portfolio.zones.entry}</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">Zone de vigilance</dt>
            <dd className="text-graphite">{portfolio.zones.vigilance}</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">Zone critique</dt>
            <dd className="text-graphite">{portfolio.zones.critical}</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">Zone de sortie</dt>
            <dd className="text-graphite">{portfolio.zones.exit}</dd>
          </div>
        </dl>
      </div>

      <button
        type="button"
        className="focus-ring mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-md border border-mist bg-white px-4 text-sm font-semibold text-ink transition hover:border-gold"
      >
        Voir le détail
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </article>
  )
}
