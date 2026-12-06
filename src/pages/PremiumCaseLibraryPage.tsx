import { AlertTriangle, BookOpenCheck, Library, Lock, Tags } from 'lucide-react'
import { PageHero } from '../components/PageHero'
import { PremiumGate } from '../components/PremiumGate'
import { SectionHeader } from '../components/SectionHeader'
import { PremiumContentStatus } from '../components/PremiumContentStatus'
import { PREMIUM_CASE_LIBRARY_SLUG, type CaseLibraryItem } from '../data/premiumAcademies'
import { GLOBAL_EDUCATIONAL_DISCLAIMER } from '../lib/disclaimers'
import { usePremiumContent } from '../lib/premiumContent'

const wordingRules = [
  'Exemple pédagogique',
  'Illustration pédagogique',
  'Étude de cas',
  'Simulation éducative',
]

export function PremiumCaseLibraryPage() {
  return (
    <>
      <PageHero
        eyebrow="Bibliothèque Premium"
        title="Des cas pédagogiques pour comprendre les mécanismes financiers sans confusion."
        description="Une bibliothèque structurée autour de portefeuilles, Private Equity, Crédit Lombard et construction multi-actifs, avec un vocabulaire strictement éducatif."
      >
        <div className="flex flex-wrap gap-3">
          <span className="inline-flex items-center gap-2 rounded-md bg-gold px-3 py-2 text-sm font-semibold text-ink">
            <Lock className="h-4 w-4" aria-hidden="true" />
            Réservé Premium
          </span>
          <span className="inline-flex items-center gap-2 rounded-md border border-white/20 px-3 py-2 text-sm font-semibold text-white">
            <Library className="h-4 w-4 text-gold" aria-hidden="true" />5 cas structurés
          </span>
        </div>
      </PageHero>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <PremiumGate
            requiredPlan="premium"
            title="Bibliothèque de cas réservée au plan Premium"
            description="Les cas détaillés, simulations éducatives et illustrations avancées sont inclus dans le plan Premium."
          >
            <div className="rounded-lg border border-gold/40 bg-gold/10 p-5">
              <p className="flex gap-3 text-sm leading-6 text-ink">
                <AlertTriangle className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
                <span>{GLOBAL_EDUCATIONAL_DISCLAIMER}</span>
              </p>
            </div>

            <div className="mt-12 grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <SectionHeader
                  eyebrow="Cadre rédactionnel"
                  title="Un vocabulaire volontairement pédagogique."
                  description="Chaque contenu emploie des formulations de cas, d’illustration ou de simulation pour éviter toute ambiguïté."
                />
                <div className="mt-8 grid gap-3">
                  {wordingRules.map((rule) => (
                    <div
                      key={rule}
                      className="flex items-center gap-3 rounded-lg border border-mist bg-white p-4 text-sm font-semibold text-ink shadow-sm"
                    >
                      <Tags className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                      {rule}
                    </div>
                  ))}
                </div>
              </div>

              <CaseLibraryList />
            </div>
          </PremiumGate>
        </div>
      </section>
    </>
  )
}

function CaseLibraryList() {
  const state = usePremiumContent<CaseLibraryItem[]>(PREMIUM_CASE_LIBRARY_SLUG)

  if (state.status !== 'ready') {
    return <PremiumContentStatus state={state} />
  }

  return (
    <div className="grid gap-5">
      {state.data.map((item) => (
        <article key={item.title} className="rounded-lg border border-mist bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-2 rounded-md bg-gold/15 px-3 py-1 text-xs font-semibold text-gold-deep">
            <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {item.formulation}
          </span>
          <h2 className="mt-5 text-2xl font-semibold text-ink">{item.title}</h2>
          <p className="mt-3 text-sm leading-6 text-graphite">{item.objective}</p>
          <ul className="mt-5 grid gap-2 md:grid-cols-3">
            {item.mechanics.map((mechanic) => (
              <li key={mechanic} className="rounded-md bg-paper px-3 py-2 text-sm text-ink">
                {mechanic}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  )
}
