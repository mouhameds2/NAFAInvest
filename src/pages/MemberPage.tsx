import { Lock, PieChart, UserRoundCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'

const upcoming = [
  'Authentification et profils investisseurs',
  'Dashboard personnel',
  'Abonnements et accès premium',
  'Portefeuilles suivis',
  'Assistant IA connecté aux préférences',
]

export function MemberPage() {
  return (
    <>
      <PageHero
        eyebrow="Espace membre"
        title="La zone privée est prévue pour la prochaine étape."
        description="Cette page réserve l’emplacement de l’authentification, des abonnements, des contenus protégés et du futur dashboard investisseur."
      />

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div className="rounded-lg border border-mist bg-paper p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-ink text-gold">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-6 text-2xl font-semibold text-ink">Connexion bientôt disponible</h2>
            <p className="mt-4 text-sm leading-6 text-graphite">
              L’espace membre ouvre bientôt : compte personnel, abonnement, contenus premium et tableau de
              bord. Laissez-nous vos coordonnées pour être prévenu de l’ouverture.
            </p>
            <Link
              to="/contact"
              className="focus-ring mt-6 inline-flex h-11 items-center justify-center rounded-md bg-ink px-5 text-sm font-semibold text-white"
            >
              Rejoindre la liste d’attente
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {upcoming.map((item, index) => {
              const Icon = index % 2 === 0 ? UserRoundCheck : PieChart
              return (
                <article key={item} className="rounded-lg border border-mist bg-white p-5 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-gold/15 text-gold-deep">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-ink">{item}</h3>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
