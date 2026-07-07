import { MediaCard } from '../components/MediaCard'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'
import { mediaItems } from '../data/media'

export function MediaPage() {
  return (
    <>
      <PageHero
        eyebrow="Podcasts et vidéos"
        title="Des formats courts pour apprendre et suivre le marché avec régularité."
        description="La médiathèque prépare les vidéos pédagogiques, analyses hebdomadaires, interviews, podcasts courts et capsules pour débutants."
      />

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Médias"
            title="Miniatures, catégories, durées et actions."
            description="La structure est prête pour connecter plus tard un CMS, une chaîne vidéo ou un flux podcast."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {mediaItems.map((item) => (
              <MediaCard key={item.title} item={item} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
