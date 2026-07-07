import { EventCard } from '../components/EventCard'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'
import { events } from '../data/events'

export function EventsPage() {
  return (
    <>
      <PageHero
        eyebrow="Conférences"
        title="Webinaires, masterclass et événements pour apprendre avec un cadre clair."
        description="La page rassemble les événements en ligne, les rendez-vous à Dakar, les formations pour entreprises et les ateliers d’investissement."
      />

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Calendrier"
            title="Événements à venir."
            description="Chaque événement affiche le titre, la date, le lieu, le format, le prix et un bouton d’inscription."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.title} event={event} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
