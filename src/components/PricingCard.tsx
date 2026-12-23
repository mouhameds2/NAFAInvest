import { ArrowRight, Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { PricingPlan } from '../data/pricing'

type PricingCardProps = {
  plan: PricingPlan
}

export function PricingCard({ plan }: PricingCardProps) {
  return (
    <article
      className={[
        'flex h-full flex-col rounded-lg border p-6 shadow-sm',
        plan.highlighted ? 'border-gold bg-ink text-white' : 'border-mist bg-white text-ink',
      ].join(' ')}
    >
      <div>
        <p
          className={
            plan.highlighted ? 'text-sm font-semibold text-gold' : 'text-sm font-semibold text-gold-deep'
          }
        >
          {plan.name}
        </p>
        <h3 className="mt-3 text-3xl font-semibold">{plan.price}</h3>
        <p className={['mt-4 text-sm leading-6', plan.highlighted ? 'text-mist' : 'text-graphite'].join(' ')}>
          {plan.description}
        </p>
      </div>

      <ul className="mt-6 flex-1 space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-3 text-sm">
            <Check
              className={['mt-0.5 h-4 w-4 flex-none', plan.highlighted ? 'text-gold' : 'text-sage'].join(' ')}
              aria-hidden="true"
            />
            <span className={plan.highlighted ? 'text-white' : 'text-graphite'}>{feature}</span>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-2">
        <Link
          to="/diagnostic-investisseur"
          className={[
            'focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition',
            plan.highlighted
              ? 'bg-gold text-ink hover:bg-white'
              : 'border border-mist bg-white text-ink hover:border-gold',
          ].join(' ')}
        >
          Commencer
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          to="/contact"
          className={[
            'focus-ring inline-flex h-11 items-center justify-center rounded-md px-4 text-sm font-semibold transition',
            plan.highlighted
              ? 'border border-white/25 text-white hover:border-gold'
              : 'bg-ink text-white hover:bg-midnight',
          ].join(' ')}
        >
          Rejoindre la liste d’attente
        </Link>
      </div>
    </article>
  )
}
