import { CalendarDays, Crown, ShieldCheck } from 'lucide-react'
import { PremiumGate } from '../../components/PremiumGate'
import {
  circleEvents,
  circleWebinars,
  communityFeatures,
  eliteDashboardCards,
  eliteStatuses,
} from '../../data/elite'
import { ELITE_COMPLIANCE_DISCLAIMER } from '../../lib/disclaimers'

export function EliteDashboardPage() {
  return (
    <PremiumGate
      requiredPlan="elite"
      title="Dashboard NAFA Elite réservé aux membres Elite"
      description="NAFA Elite est accessible sur candidature ou invitation. Le dashboard regroupe événements, invitations, communauté, annuaire et contenus exclusifs."
    >
      <div>
        <section className="rounded-lg border border-gold/40 bg-[#05070d] p-6 text-white shadow-soft">
          <span className="inline-flex items-center gap-2 rounded-md bg-gold px-3 py-1 text-sm font-semibold text-ink">
            <Crown className="h-4 w-4" aria-hidden="true" />
            NAFA Elite
          </span>
          <h1 className="mt-5 text-3xl font-semibold md:text-4xl">Dashboard Elite.</h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-mist">
            Un espace dédié aux événements à venir, invitations, webinaires réservés, communauté, annuaire,
            contenus exclusifs et profil membre.
          </p>
        </section>

        <section className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {eliteDashboardCards.map((card) => {
            const Icon = card.icon
            return (
              <article key={card.title} className="rounded-lg border border-mist bg-white p-5 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-xl font-semibold text-ink">{card.title}</h2>
                <p className="mt-3 text-sm leading-6 text-graphite">{card.text}</p>
              </article>
            )
          })}
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <CalendarDays className="h-5 w-5 text-gold-deep" aria-hidden="true" />
              <h2 className="text-2xl font-semibold text-ink">Événements à venir</h2>
            </div>
            <div className="mt-5 grid gap-3">
              {circleEvents.slice(0, 4).map((event) => (
                <article key={event.title} className="rounded-lg border border-mist bg-paper p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-ink">{event.title}</h3>
                      <p className="mt-1 text-sm text-graphite">
                        {event.date} · {event.place}
                      </p>
                    </div>
                    <span className="rounded-md bg-gold/15 px-3 py-1 text-xs font-semibold text-gold-deep">
                      {event.access}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-ink">Profil membre</h2>
            <div className="mt-5 grid gap-3">
              {eliteStatuses.map((status) => (
                <div key={status.label} className="rounded-lg border border-mist bg-paper p-4">
                  <p className="font-semibold text-ink">{status.label}</p>
                  <p className="mt-1 text-sm leading-6 text-graphite">{status.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-2">
          <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-ink">Webinaires réservés</h2>
            <div className="mt-5 grid gap-3">
              {circleWebinars.slice(0, 4).map((webinar) => (
                <article key={webinar.title} className="rounded-lg bg-paper p-4">
                  <h3 className="font-semibold text-ink">{webinar.title}</h3>
                  <p className="mt-1 text-sm text-graphite">
                    {webinar.duration} · {webinar.speaker} · {webinar.level}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-ink">Communauté</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {communityFeatures.map((feature) => {
                const Icon = feature.icon
                return (
                  <article key={feature.title} className="rounded-lg bg-paper p-4">
                    <Icon className="h-5 w-5 text-gold-deep" aria-hidden="true" />
                    <h3 className="mt-4 font-semibold text-ink">{feature.title}</h3>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-lg border border-gold/40 bg-gold/10 p-5">
          <p className="flex gap-3 text-sm leading-6 text-ink">
            <ShieldCheck className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
            <span>{ELITE_COMPLIANCE_DISCLAIMER}</span>
          </p>
        </section>
      </div>
    </PremiumGate>
  )
}
