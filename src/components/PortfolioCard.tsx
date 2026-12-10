import { AlertTriangle, ArrowRight, Target } from 'lucide-react'
import type { Portfolio, PortfolioDetails, PortfolioZones, ProductStatus } from '../data/portfolios'
import type { PremiumContentState } from '../lib/premiumContent'
import { PremiumContentStatus } from './PremiumContentStatus'

const riskClass = {
  Faible: 'bg-sage/10 text-sage',
  Modéré: 'bg-gold/15 text-gold-deep',
  Élevé: 'bg-red-50 text-red-700',
}

const statusClass: Record<ProductStatus, string> = {
  "Zone d'entrée": 'bg-sage/10 text-sage',
  'Maintien éducatif': 'bg-cloud text-ink',
  Surveillance: 'bg-gold/15 text-gold-deep',
  'Réduction pédagogique': 'bg-orange-50 text-orange-700',
  'Sortie pédagogique': 'bg-red-50 text-red-700',
}

const zoneStyles = [
  {
    label: 'Zone d’entrée',
    key: 'entry',
    className: 'border-sage bg-sage/10',
    labelClass: 'text-sage',
  },
  {
    label: 'Zone de vigilance',
    key: 'vigilance',
    className: 'border-gold bg-gold/15',
    labelClass: 'text-gold-deep',
  },
  {
    label: 'Zone critique',
    key: 'critical',
    className: 'border-orange-300 bg-orange-50',
    labelClass: 'text-orange-700',
  },
  {
    label: 'Zone de sortie',
    key: 'exit',
    className: 'border-red-200 bg-red-50',
    labelClass: 'text-red-700',
  },
] as const

type PortfolioCardProps = {
  portfolio: Portfolio
  /** Détail chargé depuis la base ; absent tant qu'il n'est pas disponible. */
  details?: PortfolioDetails
  zones?: PortfolioZones
  showZones?: boolean
  /** État du chargement du contenu réservé, affiché quand le détail manque. */
  contentState?: Exclude<PremiumContentState<unknown>, { status: 'ready' }>
}

export function PortfolioCard({ portfolio, details, zones, showZones = false, contentState }: PortfolioCardProps) {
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
        {details ? (
          <div className="rounded-md bg-paper p-3">
            <p className="font-semibold text-ink">Performance cible</p>
            <p className="mt-1 text-graphite">{details.performanceTarget}</p>
          </div>
        ) : null}
      </div>

      {details ? (
        <>
          <div className="mt-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Target className="h-4 w-4 text-sage" aria-hidden="true" />
              Allocation type
            </p>
            <ul className="mt-3 grid gap-2">
              {details.allocation.map((item) => (
                <li key={item} className="rounded-md border border-mist px-3 py-2 text-sm text-graphite">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5">
            <p className="text-sm font-semibold text-ink">Produits inclus</p>
            <ul className="mt-3 space-y-2">
              {details.products.map((product) => (
                <li
                  key={product.name}
                  className="flex items-center justify-between gap-3 rounded-md bg-paper px-3 py-2 text-sm"
                >
                  <span className="text-graphite">{product.name}</span>
                  <span
                    className={['rounded-md px-2 py-1 text-xs font-semibold', statusClass[product.status]].join(
                      ' ',
                    )}
                  >
                    {product.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : contentState ? (
        <div className="mt-5">
          <PremiumContentStatus state={contentState} />
        </div>
      ) : null}

      {showZones && zones ? (
        <div className="mt-5 flex-1 rounded-lg border border-ink/10 bg-paper p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
            <AlertTriangle className="h-4 w-4 text-gold-deep" aria-hidden="true" />
            Zones de décision
          </p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            {zoneStyles.map((zone) => (
              <div key={zone.key} className={['rounded-lg border p-3', zone.className].join(' ')}>
                <dt className={['text-sm font-semibold', zone.labelClass].join(' ')}>{zone.label}</dt>
                <dd className="mt-2 text-sm leading-5 text-graphite">{zones[zone.key]}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : details && !showZones ? (
        <div className="mt-5 rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm leading-6 text-ink">
          Les zones détaillées sont réservées aux plans Investisseur et Premium.
        </div>
      ) : null}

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
