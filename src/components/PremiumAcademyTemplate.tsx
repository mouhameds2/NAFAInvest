import {
  AlertTriangle,
  BookOpen,
  BriefcaseBusiness,
  FileText,
  ListChecks,
  PlayCircle,
  Sparkles,
} from 'lucide-react'
import { PageHero } from './PageHero'
import { PremiumGate } from './PremiumGate'
import { SectionHeader } from './SectionHeader'
import type { PremiumAcademy } from '../data/premiumAcademies'
import { GLOBAL_EDUCATIONAL_DISCLAIMER } from '../lib/disclaimers'

type PremiumAcademyTemplateProps = {
  academy: PremiumAcademy
}

const formatIcons = [FileText, BriefcaseBusiness, PlayCircle, ListChecks, BookOpen]

export function PremiumAcademyTemplate({ academy }: PremiumAcademyTemplateProps) {
  return (
    <>
      <PageHero eyebrow={academy.eyebrow} title={academy.title} description={academy.description}>
        <div className="flex flex-wrap gap-3">
          <span className="inline-flex items-center gap-2 rounded-md bg-gold px-3 py-2 text-sm font-semibold text-ink">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Module {academy.requiredPlanLabel}
          </span>
          <span className="inline-flex items-center gap-2 rounded-md border border-white/20 px-3 py-2 text-sm font-semibold text-white">
            3 niveaux : débutant, intermédiaire, expert
          </span>
        </div>
      </PageHero>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <PremiumGate
            requiredPlan="premium"
            title={`${academy.eyebrow} est réservé au plan Premium`}
            description="Ce parcours donne accès aux fiches pédagogiques, études de cas, vidéos, quiz et ressources avancées."
          >
            <div className="rounded-lg border border-gold/40 bg-gold/10 p-5">
              <p className="flex gap-3 text-sm leading-6 text-ink">
                <AlertTriangle className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
                <span>
                  {academy.disclaimer} {GLOBAL_EDUCATIONAL_DISCLAIMER}
                </span>
              </p>
            </div>

            <div className="mt-12">
              <SectionHeader
                eyebrow="Programme"
                title="Un parcours progressif, du vocabulaire aux mécanismes avancés."
                description="Chaque niveau rassemble les notions à comprendre avant de passer à des cas pédagogiques plus structurés."
              />
              <div className="mt-10 grid gap-5 lg:grid-cols-3">
                {academy.levels.map((level) => (
                  <article key={level.level} className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                    <p className="text-sm font-semibold uppercase text-gold-deep">Niveau {level.level}</p>
                    <h2 className="mt-3 text-2xl font-semibold text-ink">{level.level}</h2>
                    <p className="mt-3 text-sm leading-6 text-graphite">{level.summary}</p>
                    <ul className="mt-5 space-y-2">
                      {level.topics.map((topic) => (
                        <li
                          key={topic}
                          className="rounded-md bg-paper px-3 py-2 text-sm font-semibold text-ink"
                        >
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>

            <div className="mt-16">
              <SectionHeader
                eyebrow="Formats"
                title="Des supports premium pour apprendre sans ambiguïté commerciale."
              />
              <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
                {academy.formats.map((format, index) => {
                  const Icon = formatIcons[index] ?? BookOpen
                  return (
                    <article
                      key={format.title}
                      className="rounded-lg border border-mist bg-white p-5 shadow-sm"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-5 text-lg font-semibold text-ink">{format.title}</h3>
                      <p className="mt-3 text-sm leading-6 text-graphite">{format.description}</p>
                    </article>
                  )
                })}
              </div>
            </div>

            {academy.simulations ? (
              <div className="mt-16">
                <SectionHeader
                  eyebrow="Simulations éducatives"
                  title="Des scénarios fixes pour comprendre le mécanisme."
                  description="Ces exemples ne collectent aucune donnée personnelle et ne produisent pas de conclusion individualisée."
                />
                <div className="mt-10 grid gap-5 md:grid-cols-3">
                  {academy.simulations.map((simulation) => (
                    <article
                      key={simulation.title}
                      className="rounded-lg border border-mist bg-white p-6 shadow-sm"
                    >
                      <h3 className="text-xl font-semibold text-ink">{simulation.title}</h3>
                      <p className="mt-3 text-sm leading-6 text-graphite">{simulation.description}</p>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-16">
              <SectionHeader
                eyebrow="Cas pédagogiques"
                title="Des entreprises africaines fictives pour apprendre à lire les mécanismes."
              />
              <div className="mt-10 grid gap-5 lg:grid-cols-3">
                {academy.caseStudies.map((caseStudy) => (
                  <article
                    key={caseStudy.title}
                    className="rounded-lg border border-mist bg-white p-6 shadow-sm"
                  >
                    <span className="rounded-md bg-gold/15 px-3 py-1 text-xs font-semibold text-gold-deep">
                      {caseStudy.label}
                    </span>
                    <h3 className="mt-5 text-xl font-semibold text-ink">{caseStudy.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-graphite">{caseStudy.context}</p>
                    <ul className="mt-5 space-y-2">
                      {caseStudy.learningPoints.map((point) => (
                        <li key={point} className="rounded-md bg-paper px-3 py-2 text-sm text-ink">
                          {point}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>

            {academy.glossary ? (
              <div className="mt-16">
                <SectionHeader eyebrow="Glossaire" title="Les termes clés à maîtriser." />
                <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                  {academy.glossary.map((item) => (
                    <article key={item.term} className="rounded-lg border border-mist bg-white p-5 shadow-sm">
                      <h3 className="text-lg font-semibold text-ink">{item.term}</h3>
                      <p className="mt-3 text-sm leading-6 text-graphite">{item.definition}</p>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}
          </PremiumGate>
        </div>
      </section>
    </>
  )
}
