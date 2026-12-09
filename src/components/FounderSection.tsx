import { CheckCircle2, Instagram } from 'lucide-react'
import { founder } from '../data/founder'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../data/weeklySnapshot'

/** Section « Qui est derrière NAFA Invest » de l'accueil. */
export function FounderSection() {
  return (
    <section className="bg-paper">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-8">
        <div className="flex flex-col items-center rounded-lg border border-mist bg-white p-8 text-center shadow-sm">
          {founder.photo ? (
            <img
              src={founder.photo}
              alt={`${founder.name}, ${founder.role.toLowerCase()}`}
              className="h-40 w-40 rounded-full object-cover"
              loading="lazy"
            />
          ) : (
            <div
              className="flex h-40 w-40 items-center justify-center rounded-full bg-ink text-6xl font-semibold text-gold"
              aria-hidden="true"
            >
              {founder.name.charAt(0)}
            </div>
          )}
          <p className="mt-6 text-2xl font-semibold text-ink">{founder.name}</p>
          <p className="mt-1 text-sm font-semibold text-gold-deep">{founder.role}</p>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring mt-5 inline-flex items-center gap-2 rounded-md text-sm font-semibold text-ink hover:text-gold-deep"
          >
            <Instagram className="h-4 w-4" aria-hidden="true" />
            {INSTAGRAM_HANDLE}
          </a>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase text-gold-deep">Qui est derrière NAFA Invest</p>
          <h2 className="mt-3 text-3xl font-semibold text-ink md:text-4xl">
            Un projet indépendant, né d’un besoin de pédagogie.
          </h2>
          {founder.bio.map((paragraph) => (
            <p key={paragraph} className="mt-4 text-base leading-7 text-graphite">
              {paragraph}
            </p>
          ))}
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {founder.commitments.map((commitment) => (
              <li key={commitment} className="flex items-center gap-3 text-sm font-semibold text-ink">
                <CheckCircle2 className="h-5 w-5 flex-none text-sage" aria-hidden="true" />
                {commitment}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
