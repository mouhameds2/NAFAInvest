import { ArrowRight, BookOpenCheck, BriefcaseBusiness, CreditCard } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CourseCard } from '../components/CourseCard'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'
import { courses, type CourseLevel } from '../data/courses'

const levels: CourseLevel[] = ['Débutant', 'Intermédiaire', 'Expert']

const premiumModules = [
  {
    title: 'Private equity (UEMOA)',
    description:
      'Investir dans des entreprises non cotées : fonds agréés AMF-UMOA, arnaques à repérer et simulateur de dilution.',
    href: '/private-equity-academy',
    icon: BriefcaseBusiness,
  },
  {
    title: 'Crédit Lombard (UEMOA)',
    description:
      'Emprunter contre ses titres : nantissement OHADA, coût réel, liquidité de la BRVM et simulateur d’appel de marge.',
    href: '/credit-lombard-academy',
    icon: CreditCard,
  },
  {
    title: 'Bibliothèque de cas pédagogiques',
    description: 'Études de cas, illustrations pédagogiques et simulations éducatives premium.',
    href: '/cas-pedagogiques',
    icon: BookOpenCheck,
  },
]

export function AcademyPage() {
  return (
    <>
      <PageHero
        eyebrow="Académie financière"
        title="Apprendre les marchés financiers d’Afrique de l’Ouest, niveau par niveau."
        description="Des cours courts, structurés et progressifs pour comprendre les actions BRVM, obligations, dividendes, ratios, allocation et gestion du risque."
      />

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Parcours"
            title="Trois niveaux pour construire une vraie culture d’investisseur."
            description="Chaque cours indique son niveau, sa durée et son accès (gratuit ou abonnés). Les premiers cours seront mis en ligne progressivement."
          />

          <div className="mt-12 space-y-14">
            {levels.map((level) => (
              <section key={level}>
                <div className="flex items-end justify-between gap-4 border-b border-mist pb-4">
                  <div>
                    <p className="text-sm font-semibold text-gold-deep">Niveau</p>
                    <h2 className="text-2xl font-semibold text-ink">{level}</h2>
                  </div>
                  <p className="text-sm text-graphite">
                    {courses.filter((course) => course.level === level).length} cours
                  </p>
                </div>
                <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {courses
                    .filter((course) => course.level === level)
                    .map((course) => (
                      <CourseCard key={course.title} course={course} />
                    ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-16 rounded-lg border border-gold/40 bg-gold/10 p-6">
            <SectionHeader
              eyebrow="Modules Premium"
              title="Private Equity, Crédit Lombard et cas pédagogiques avancés."
              description="Ces espaces complètent l’académie principale avec des mécanismes financiers plus spécialisés, toujours dans un cadre éducatif."
            />
            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              {premiumModules.map((module) => {
                const Icon = module.icon
                return (
                  <Link
                    key={module.title}
                    to={module.href}
                    className="focus-ring group rounded-lg border border-mist bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-gold hover:shadow-soft"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 text-xl font-semibold text-ink">{module.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-graphite">{module.description}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold-deep">
                      Découvrir le module
                      <ArrowRight
                        className="h-4 w-4 transition group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
