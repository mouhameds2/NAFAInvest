import { ArrowRight, CalendarDays } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EventCard } from '../components/EventCard'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'
import { eliteEditionLabel } from '../data/elite'
import { events } from '../data/events'

export function EventsPage() {
  return (
    <>
      <PageHero
        eyebrow="Conférences"
        title="Masterclass, webinaires et rencontre annuelle à Dakar."
        description="Retrouvez ici les prochains rendez-vous NAFA Invest, dès que leur date est confirmée."
      />

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Calendrier"
            title="Événements à venir."
            description="Seuls les événements confirmés sont affichés."
          />
          {events.length ? (
            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.title} event={event} />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-lg border border-mist bg-paper p-6">
              <p className="font-semibold text-ink">Aucune date n’est ouverte pour le moment.</p>
              <p className="mt-2 text-sm leading-6 text-graphite">
                Laissez vos coordonnées pour être prévenu des prochains webinaires et masterclass.
              </p>
              <Link
                to="/contact"
                className="focus-ring mt-5 inline-flex h-11 items-center justify-center rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-midnight"
              >
                Être prévenu
              </Link>
            </div>
          )}

          <article className="mt-8 rounded-lg bg-ink p-6 text-white md:p-8">
            <p className="text-sm font-semibold uppercase text-gold">NAFA Elite · sur candidature</p>
            <h2 className="mt-3 text-2xl font-semibold md:text-3xl">
              La rencontre annuelle entre projets et investisseurs.
            </h2>
            <p className="mt-4 flex items-start gap-3 text-sm leading-6 text-mist">
              <CalendarDays className="mt-0.5 h-5 w-5 flex-none text-gold" aria-hidden="true" />
              {eliteEditionLabel}
            </p>
            <Link
              to="/elite"
              className="focus-ring mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-gold px-5 text-sm font-semibold text-ink transition hover:bg-white"
            >
              Découvrir et candidater
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>
    </>
  )
}
