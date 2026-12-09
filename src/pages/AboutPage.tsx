import { Compass, Eye, MapPin, ShieldCheck } from 'lucide-react'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'

const principles = [
  {
    title: 'Pédagogie',
    text: 'Rendre les notions financières compréhensibles, sans simplifier les risques.',
    icon: Compass,
  },
  {
    title: 'Transparence',
    text: 'Séparer clairement information, analyse, hypothèse et décision personnelle.',
    icon: Eye,
  },
  {
    title: 'Indépendance',
    text: 'Construire une plateforme orientée apprentissage et rigueur, pas promotion de produits.',
    icon: ShieldCheck,
  },
  {
    title: 'Ancrage Dakar',
    text: 'Partir de Dakar pour adresser les investisseurs de la région et de la diaspora.',
    icon: MapPin,
  },
]

export function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="À propos"
        title="Rendre les marchés financiers d’Afrique de l’Ouest compréhensibles et structurés."
        description="NAFA Invest veut rendre les marchés financiers d’Afrique de l’Ouest compréhensibles, accessibles et structurés pour tous les investisseurs, du débutant à l’expert."
      />

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <SectionHeader
            eyebrow="Vision"
            title="Une finance moderne, rigoureuse et utile à l’économie régionale."
            description="L’Afrique de l’Ouest a besoin d’investisseurs mieux informés, capables de comprendre les instruments disponibles, de questionner les risques et d’investir avec horizon."
          />
          <div className="space-y-5 text-base leading-8 text-graphite">
            <p>
              NAFA Invest naît d’un constat simple : les marchés existent, les produits se développent, mais
              l’accès à une pédagogie claire reste trop limité pour beaucoup de particuliers.
            </p>
            <p>
              La mission est de créer une passerelle entre l’épargne, l’éducation financière, l’analyse de
              marché et la construction de portefeuilles raisonnés.
            </p>
            <p>
              Dakar est un point d’ancrage naturel pour parler aux investisseurs sénégalais, à la région UEMOA
              et à la diaspora qui cherche des repères fiables.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Principes"
            title="La confiance se construit par la méthode."
            description="Expliquer avant de proposer, afficher les risques, citer ses sources et ne jamais promettre de rendement : ce sont les règles qui guident chaque contenu NAFA Invest."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {principles.map((principle) => {
              const Icon = principle.icon
              return (
                <article
                  key={principle.title}
                  className="rounded-lg border border-mist bg-white p-6 shadow-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-ink">{principle.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-graphite">{principle.text}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
