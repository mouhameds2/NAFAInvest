import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { PricingCard } from '../components/PricingCard'
import { SectionHeader } from '../components/SectionHeader'
import { pricingPlans } from '../data/pricing'

export function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Abonnements premium"
        title="Des offres progressives pour apprendre et suivre le marché."
        description="Des contenus gratuits pour commencer, puis des analyses, le club, des modules avancés et l’assistant IA."
      />

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Tarifs"
            title="Quatre niveaux d’accès."
            description="Le paiement en ligne (Wave, Orange Money, carte) arrive bientôt. En attendant, inscrivez-vous sur la liste d’attente pour être prévenu de l’ouverture."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {pricingPlans.map((plan) => (
              <PricingCard key={plan.name} plan={plan} />
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-5 rounded-lg border border-mist bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold text-gold-deep">NAFA Elite · sur candidature</p>
              <h3 className="mt-2 text-xl font-semibold text-ink">
                La rencontre annuelle entre projets et investisseurs, à Dakar.
              </h3>
              <p className="mt-2 text-sm leading-6 text-graphite">
                Ce n’est pas un abonnement. Les conditions de participation seront communiquées avec la date.
              </p>
            </div>
            <Link
              to="/elite"
              className="focus-ring inline-flex h-11 flex-none items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-midnight"
            >
              Découvrir la rencontre
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
