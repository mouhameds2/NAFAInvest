import { PageHero } from '../components/PageHero'
import { PricingCard } from '../components/PricingCard'
import { SectionHeader } from '../components/SectionHeader'
import { pricingPlans } from '../data/pricing'

export function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Abonnements premium"
        title="Des offres progressives, de l’apprentissage au cercle privé."
        description="La grille tarifaire prépare le modèle d’abonnement : contenus gratuits, analyses premium, modules avancés, assistant IA et NAFA Elite sur candidature."
      />

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Pricing"
            title="Six niveaux d’accès pour une plateforme devenue écosystème."
            description="Les boutons sont prêts pour la future intégration paiement Orange Money, Wave, Stripe ou gestion d’attente."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {pricingPlans.map((plan) => (
              <PricingCard key={plan.name} plan={plan} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
