import { Headphones, Play } from 'lucide-react'
import type { MediaItem } from '../data/media'

const accentClass = {
  ink: 'bg-ink text-gold',
  gold: 'bg-gold text-ink',
  sage: 'bg-sage text-white',
  graphite: 'bg-graphite text-white',
}

type MediaCardProps = {
  item: MediaItem
}

export function MediaCard({ item }: MediaCardProps) {
  const Icon = item.type === 'Podcast' ? Headphones : Play
  const action = item.type === 'Podcast' ? 'Écouter' : 'Regarder'

  return (
    <article className="overflow-hidden rounded-lg border border-mist bg-white shadow-sm">
      <div className={['flex aspect-video items-center justify-center', accentClass[item.accent]].join(' ')}>
        <div className="flex h-16 w-16 items-center justify-center rounded-md bg-white/15">
          <Icon className="h-8 w-8" aria-hidden="true" />
        </div>
      </div>
      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-cloud px-3 py-1 text-xs font-semibold text-ink">
            {item.category}
          </span>
          <span className="rounded-md bg-gold/15 px-3 py-1 text-xs font-semibold text-gold-deep">
            {item.duration}
          </span>
        </div>
        <h3 className="mt-4 text-xl font-semibold text-ink">{item.title}</h3>
        <button
          type="button"
          className="focus-ring mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-md border border-mist bg-white px-4 text-sm font-semibold text-ink transition hover:border-gold"
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {action}
        </button>
      </div>
    </article>
  )
}
