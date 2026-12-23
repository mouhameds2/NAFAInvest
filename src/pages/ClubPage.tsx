import { ArrowRight, Bell, MessageCircle, Presentation, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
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
        title="Apprendre et suivre le marché, ensemble, toute l’année."
        description="Le club NAFA Invest réunit analyses, webinaires, questions/réponses, alertes et discussions entre membres pour progresser avec régularité."
      >
        <Link
          to="/contact"
          className="focus-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-gold px-6 font-semibold text-ink transition hover:bg-white sm:w-fit"
        >
          Rejoindre la liste d’attente
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </PageHero>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <SectionHeader
            eyebrow="Accès membre"
            title="Ce que le club apporte."
            description="Un groupe privé, des alertes de marché, des analyses réservées et le suivi des portefeuilles modèles, dans un cadre pédagogique."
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

      <section className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <SectionHeader
            eyebrow="Entraide, ouverte à tous les inscrits"
            title="Une question ? La communauté répond."
            description="Posez vos questions sur la BRVM, lisez celles des autres et partagez votre expérience. Il suffit d’un compte gratuit et d’un pseudo."
          />
          <Link
            to="/dashboard/entraide"
            className="focus-ring inline-flex h-12 flex-none items-center justify-center gap-2 rounded-md bg-ink px-6 font-semibold text-white transition hover:bg-midnight"
          >
            Accéder à l’entraide
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase text-gold">Une fois par an : NAFA Elite</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">
              Des projets, des investisseurs, à Dakar.
            </h2>
            <p className="mt-4 text-base leading-7 text-mist">
              Le Club sert à apprendre toute l’année. NAFA Elite est la rencontre annuelle, sur candidature,
              où des porteurs de projets se présentent à des investisseurs.
            </p>
          </div>
          <Link
            to="/elite"
            className="focus-ring inline-flex h-12 flex-none items-center justify-center gap-2 rounded-md bg-gold px-6 font-semibold text-ink transition hover:bg-white"
          >
            Découvrir la rencontre
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  )
}
