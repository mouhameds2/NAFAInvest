import { CourseCard } from '../components/CourseCard'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'
import { courses, type CourseLevel } from '../data/courses'

const levels: CourseLevel[] = ['Débutant', 'Intermédiaire', 'Expert']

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
            description="Chaque carte de cours présente le niveau, la durée estimée, le statut d’accès et un bouton de démarrage prêt à connecter plus tard."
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
        </div>
      </section>
    </>
  )
}
