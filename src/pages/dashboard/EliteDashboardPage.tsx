import { CalendarDays, Crown, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { eliteAudiences, eliteEditionLabel } from '../../data/elite'
import { ELITE_COMPLIANCE_DISCLAIMER } from '../../lib/disclaimers'

export function EliteDashboardPage() {
  return (
    <div>
      <section className="rounded-lg border border-gold/40 bg-[#05070d] p-6 text-white shadow-soft">
        <span className="inline-flex items-center gap-2 rounded-md bg-gold px-3 py-1 text-sm font-semibold text-ink">
          <Crown className="h-4 w-4" aria-hidden="true" />
          NAFA Elite
        </span>
        <h1 className="mt-5 text-3xl font-semibold md:text-4xl">La rencontre annuelle de Dakar.</h1>
        <p className="mt-4 flex items-start gap-3 text-sm leading-6 text-mist">
          <CalendarDays className="mt-0.5 h-5 w-5 flex-none text-gold" aria-hidden="true" />
          {eliteEditionLabel}
        </p>
        <Link to="/elite" className="focus-ring mt-5 inline-block text-sm font-semibold text-gold underline">
          Comment se déroule la rencontre
        </Link>
      </section>

      <section className="mt-6 grid gap-5 md:grid-cols-2">
        {eliteAudiences.map((audience) => (
          <article
            key={audience.title}
            className="flex flex-col rounded-lg border border-mist bg-white p-6 shadow-sm"
          >
            <h2 className="text-xl font-semibold text-ink">{audience.title}</h2>
            <p className="mt-3 flex-1 text-sm leading-6 text-graphite">{audience.text}</p>
            <Link
              to={audience.href}
              className="focus-ring mt-5 inline-flex h-11 items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-midnight"
            >
              {audience.cta}
            </Link>
          </article>
        ))}
      </section>

      <p className="mt-6 flex gap-3 rounded-lg border border-gold/40 bg-gold/10 p-5 text-sm leading-6 text-ink">
        <ShieldCheck className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
        <span>{ELITE_COMPLIANCE_DISCLAIMER}</span>
      </p>
    </div>
  )
}
