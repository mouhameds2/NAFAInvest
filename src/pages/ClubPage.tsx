import { Bell, MessageCircle, Presentation, Users } from 'lucide-react'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'

const benefits = [
  'Communauté privée d’investisseurs',
  'Analyses hebdomadaires',
  'Webinaires et sessions questions/réponses',
  'Discussions entre membres',
  'Accès aux alertes',
  'Accès aux portefeuilles modèles',
]

const weekly = [
  {
    title: 'Brief marché',
    text: 'Un résumé clair des mouvements BRVM, taux obligataires UEMOA et actualités importantes.',
    icon: Presentation,
  },
  {
    title: 'Alertes structurées',
    text: 'Des points de vigilance sur les valeurs suivies, avec niveau de risque et horizon.',
    icon: Bell,
  },
  {
    title: 'Échanges guidés',
    text: 'Des discussions encadrées pour comparer les raisonnements, pas des rumeurs de marché.',
    icon: MessageCircle,
  },
  {
    title: 'Communauté privée',
    text: 'Un espace réservé aux membres pour apprendre avec des investisseurs de différents niveaux.',
    icon: Users,
  },
]

export function ClubPage() {
  return (
    <>
      <PageHero
        eyebrow="Club privé"
        title="Un cercle d’apprentissage et de veille pour investisseurs sérieux."
        description="Le club NAFA Invest réunit analyses, webinaires, questions/réponses, alertes et discussions entre membres pour progresser avec régularité."
      />

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <SectionHeader
            eyebrow="Accès membre"
            title="Ce que le club apporte."
            description="La V1 présente le positionnement du club et prépare les futures zones protégées : groupe privé, alertes, analyses réservées et portefeuilles."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <div
                key={benefit}
                className="rounded-lg border border-mist bg-paper p-4 text-sm font-semibold text-ink"
              >
                {benefit}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Chaque semaine"
            title="Ce que les membres reçoivent."
            description="Un rythme simple : comprendre le marché, identifier les points de vigilance et poser de meilleures questions."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {weekly.map((item) => {
              const Icon = item.icon
              return (
                <article key={item.title} className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-ink">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-graphite">{item.text}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
