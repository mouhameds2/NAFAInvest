import { ArrowRight, Lock, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { AllocationLine, AssetKind, Portfolio, ProductRole } from '../data/portfolios'
import type { PortfolioContent } from '../lib/portfolioContent'
import { PremiumContentStatus } from './PremiumContentStatus'

export const riskClass = {
  Faible: 'bg-sage/10 text-sage',
  Modéré: 'bg-gold/15 text-gold-deep',
  Élevé: 'bg-red-50 text-red-700',
}

export const kindColor: Record<AssetKind, string> = {
  actions: 'bg-midnight',
  obligations: 'bg-gold',
  opcvm: 'bg-sage',
  liquidites: 'bg-mist',
}

export const roleClass: Record<ProductRole, string> = {
  Socle: 'bg-cloud text-ink',
  Rendement: 'bg-gold/15 text-gold-deep',
  Croissance: 'bg-midnight/10 text-midnight',
  Diversification: 'bg-sage/10 text-sage',
  Liquidité: 'bg-paper text-graphite',
}

/** Barre de répartition et légende d'une allocation. */
export function AllocationBar({ allocation }: { allocation: AllocationLine[] }) {
  return (
    <div>
      <div
        className="flex h-3 overflow-hidden rounded-full bg-cloud"
        role="img"
        aria-label={allocation.map((line) => `${line.weight} % ${line.label}`).join(', ')}
      >
        {allocation.map((line) => (
          <span key={line.label} className={kindColor[line.kind]} style={{ width: `${line.weight}%` }} />
        ))}
      </div>
      <ul className="mt-3 grid gap-1.5 text-sm">
        {allocation.map((line) => (
          <li key={line.label} className="flex items-center gap-2 text-graphite">
            <span className={['h-2.5 w-2.5 flex-none rounded-full', kindColor[line.kind]].join(' ')} />
            <span className="font-semibold tabular-nums text-ink">{line.weight} %</span>
            {line.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

type PortfolioCardProps = PortfolioContent & {
  portfolio: Portfolio
  /** Le détail n'est pas inclus dans le plan : on affiche la carte publique et un accès. */
  locked?: { label: string }
  /** Modèle le plus proche du diagnostic. */
  highlighted?: 'principal' | 'secondaire'
}

/** Carte courte d'un portefeuille modèle, pour comparer les profils d'un coup d'œil. */
export function PortfolioCard({ portfolio, details, contentState, locked, highlighted }: PortfolioCardProps) {
  return (
    <article
      className={[
        'flex h-full flex-col rounded-lg border bg-white p-5 shadow-sm',
        highlighted ? 'border-gold ring-2 ring-gold/40' : 'border-mist',
      ].join(' ')}
    >
      {highlighted ? (
        <p className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold text-ink">
          <Sparkles className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
          {highlighted === 'principal' ? 'Le plus proche de ton profil' : 'À étudier aussi pour ton profil'}
        </p>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-ink">{portfolio.name}</h3>
          <p className="mt-1 text-sm font-semibold text-gold-deep">{portfolio.subtitle}</p>
        </div>
        <span className={['rounded-md px-3 py-1 text-xs font-semibold', riskClass[portfolio.risk]].join(' ')}>
          Risque {portfolio.risk.toLowerCase()}
        </span>
      </div>

      <p className="mt-3 text-sm leading-6 text-graphite">{portfolio.objective}</p>
      <p className="mt-3 text-sm text-graphite">
        Horizon : <strong className="text-ink">{portfolio.horizon}</strong>
      </p>

      <div className="mt-4 flex-1">
        {details ? (
          <AllocationBar allocation={details.allocation} />
        ) : locked ? (
          <p className="flex items-start gap-2 rounded-md bg-paper p-3 text-sm text-graphite">
            <Lock className="mt-0.5 h-4 w-4 flex-none text-gold-deep" aria-hidden="true" />
            Allocation, produits et points d’attention réservés au plan {locked.label}.
          </p>
        ) : contentState ? (
          <PremiumContentStatus state={contentState} />
        ) : null}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          to={`/portefeuilles/${portfolio.slug}`}
          className="focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-md border border-mist bg-white px-4 text-sm font-semibold text-ink transition hover:border-gold"
        >
          Voir le détail
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        {locked ? (
          <Link
            to="/dashboard/abonnement"
            className="focus-ring inline-flex h-10 items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-midnight"
          >
            Voir les accès {locked.label}
          </Link>
        ) : null}
      </div>
    </article>
  )
}
