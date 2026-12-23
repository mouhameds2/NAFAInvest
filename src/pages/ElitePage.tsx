import { ArrowRight, CalendarDays, Check, Crown, ShieldCheck, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SectionHeader } from '../components/SectionHeader'
import {
  ELITE_INVESTOR_HREF,
  ELITE_PROJECT_HREF,
  eliteAudiences,
  eliteDoes,
  eliteDoesNot,
  eliteEditionLabel,
  eliteSteps,
} from '../data/elite'
import { ELITE_COMPLIANCE_DISCLAIMER } from '../lib/disclaimers'

export function ElitePage() {
  return (
    <>
      <section className="bg-[#05070d] text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <span className="inline-flex items-center gap-2 rounded-md border border-gold/40 bg-gold/10 px-3 py-2 text-sm font-semibold text-gold">
            <Crown className="h-4 w-4" aria-hidden="true" />
            NAFA Elite · sur candidature
          </span>
          <h1 className="mt-8 max-w-4xl text-4xl font-semibold leading-tight md:text-6xl">
            La rencontre annuelle entre projets et investisseurs, à Dakar.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-mist">
            Une masterclass, des porteurs de projets qui présentent leur activité, et des investisseurs qui
            disent si le projet les intéresse et comment ils envisagent un partenariat.
          </p>
          <p className="mt-6 flex items-start gap-3 text-sm font-semibold leading-6 text-white">
            <CalendarDays className="mt-0.5 h-5 w-5 flex-none text-gold" aria-hidden="true" />
            {eliteEditionLabel}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to={ELITE_PROJECT_HREF}
              className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-md bg-gold px-6 font-semibold text-ink transition hover:bg-white"
            >
              Proposer mon projet
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={ELITE_INVESTOR_HREF}
              className="focus-ring inline-flex h-12 items-center justify-center rounded-md border border-white/25 px-6 font-semibold text-white transition hover:border-gold hover:text-gold"
            >
              Participer comme investisseur
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Pour qui"
            title="Deux profils, une même salle."
            description="Le groupe reste volontairement petit, pour que chacun puisse vraiment échanger."
          />
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {eliteAudiences.map((audience) => {
              const Icon = audience.icon
              return (
                <article
                  key={audience.title}
                  className="flex h-full flex-col rounded-lg border border-mist bg-paper p-6 shadow-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-2xl font-semibold text-ink">{audience.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-graphite">{audience.text}</p>
                  <ul className="mt-5 flex-1 space-y-3">
                    {audience.points.map((point) => (
                      <li key={point} className="flex gap-3 text-sm leading-6 text-graphite">
                        <Check className="mt-1 h-4 w-4 flex-none text-sage" aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={audience.href}
                    className="focus-ring mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-midnight sm:w-fit"
                  >
                    {audience.cta}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Déroulement"
            title="De la candidature au partenariat."
            description="Le même parcours pour tous les projets, avant, pendant et après la rencontre."
          />
          <ol className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
            {eliteSteps.map((step, index) => {
              const Icon = step.icon
              return (
                <li key={step.title} className="rounded-lg border border-mist bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <Icon className="h-5 w-5 text-gold-deep" aria-hidden="true" />
                    <span className="text-sm font-semibold text-graphite">Étape {index + 1}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-ink">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-graphite">{step.text}</p>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      <section className="bg-[#07101d] text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase text-gold">Notre rôle</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold md:text-4xl">
            Nous mettons en relation. Les décisions vous appartiennent.
          </h2>
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {[
              { title: 'Ce que nous faisons', items: eliteDoes, icon: Check, color: 'text-emerald-300' },
              { title: 'Ce que nous ne faisons pas', items: eliteDoesNot, icon: X, color: 'text-red-300' },
            ].map(({ title, items, icon: Icon, color }) => (
              <article key={title} className="rounded-lg border border-white/10 bg-white/[0.04] p-6">
                <h3 className="text-xl font-semibold">{title}</h3>
                <ul className="mt-5 space-y-3">
                  {items.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-6 text-mist">
                      <Icon className={`mt-1 h-4 w-4 flex-none ${color}`} aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="mt-8 flex gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-5 text-sm leading-6 text-mist">
            <ShieldCheck className="mt-0.5 h-5 w-5 flex-none text-gold" aria-hidden="true" />
            <span>
              Investir dans un projet comporte un risque de perte, y compris totale.{' '}
              {ELITE_COMPLIANCE_DISCLAIMER}
            </span>
          </p>
        </div>
      </section>
    </>
  )
}
