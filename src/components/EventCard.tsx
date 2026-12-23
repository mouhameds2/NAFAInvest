import { CalendarDays, MapPin, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Event } from '../data/events'

type EventCardProps = {
  event: Event
}

export function EventCard({ event }: EventCardProps) {
  return (
    <article className="flex h-full flex-col rounded-lg border border-mist bg-white p-5 shadow-sm">
      <span className="w-fit rounded-md bg-gold/15 px-3 py-1 text-xs font-semibold text-gold-deep">
        {event.format}
      </span>
      <h3 className="mt-5 text-xl font-semibold text-ink">{event.title}</h3>
      <div className="mt-5 grid gap-3 text-sm text-graphite">
        <p className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-sage" aria-hidden="true" />
          {event.date}
        </p>
        <p className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-gold-deep" aria-hidden="true" />
          {event.location}
        </p>
        <p className="flex items-center gap-2">
          <Ticket className="h-4 w-4 text-ink" aria-hidden="true" />
          {event.price}
        </p>
      </div>
      <Link
        to="/contact"
        className="focus-ring mt-6 inline-flex h-11 items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-midnight"
      >
        Inscription
      </Link>
    </article>
  )
}
