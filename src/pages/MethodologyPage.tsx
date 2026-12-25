import {
  AlertTriangle,
  BarChart3,
  Clock,
  Droplets,
  Landmark,
  Scale,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'

const analysisCriteria = [
  {
    title: 'Rendement',
    text: 'Évaluer le revenu attendu, la régularité des coupons ou dividendes et le rendement net après frais.',
    icon: TrendingUp,
  },
  {
    title: 'Risque',
    text: 'Identifier les risques de marché, de crédit, de concentration, de liquidité et de perte en capital.',
    icon: AlertTriangle,
  },
  {
    title: 'Liquidité',
    text: 'Mesurer la facilité de transaction, les volumes échangés et les délais réalistes d’exécution.',
    icon: Droplets,
  },
  {
    title: 'Horizon',
    text: 'Aligner chaque produit avec une durée de détention cohérente et les besoins de trésorerie de l’investisseur.',
    icon: Clock,
  },
  {
    title: 'Valorisation',
    text: 'Comparer les multiples, la croissance, la rentabilité et le prix payé par rapport aux fondamentaux.',
    icon: Scale,
  },
  {
    title: 'Dividendes',
    text: 'Analyser le rendement, le taux de distribution, l’historique et la capacité réelle à maintenir le dividende.',
    icon: BarChart3,
  },
  {
    title: 'Qualité financière',
    text: 'Observer marge, dette, flux de trésorerie, solvabilité, rentabilité et résilience opérationnelle.',
    icon: ShieldCheck,
  },
  {
    title: 'Gouvernance',
    text: 'Examiner la transparence, la qualité du reporting, les décisions de gestion et les intérêts des actionnaires.',
    icon: Landmark,
  },
]

const zones = [
  {
    title: 'Notion clé',
    text: 'Le principe à comprendre avant tout : comment le produit rapporte, ce qui fait varier son prix, pourquoi il a sa place dans l’allocation.',
    className: 'border-gold bg-gold/10 text-gold-deep',
  },
  {
    title: 'À surveiller',
    text: 'Les indicateurs à suivre dans le temps : résultats, dividendes, taux, liquidité, poids dans le portefeuille.',
    className: 'border-mist bg-paper text-ink',
  },
  {
    title: 'Signal de risque',
    text: 'Une dégradation qui mérite attention : baisse des résultats, dette en hausse, dividende réduit, liquidité insuffisante.',
    className: 'border-orange-300 bg-orange-50 text-orange-700',
  },
  {
    title: 'Quand réexaminer',
    text: 'Les situations où l’allocation doit être revue : changement d’horizon, de projet ou de tolérance au risque.',
    className: 'border-mist bg-paper text-ink',
  },
]

export function MethodologyPage() {
  return (
    <>
      <PageHero
        eyebrow="Méthodologie"
        title="Un cadre d’analyse clair pour lire les produits financiers avec discipline."
        description="NAFA Invest structure ses contenus autour de critères simples : rendement, risque, liquidité, horizon, valorisation, dividendes, qualité financière, gouvernance et contexte macroéconomique UEMOA."
      />

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Cadre d’analyse"
            title="Comparer les produits avec la même grille de lecture."
            description="L’objectif est d’aider les investisseurs à distinguer une opportunité, un simple rendement apparent et un risque mal rémunéré."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {analysisCriteria.map((criterion) => {
              const Icon = criterion.icon
              return (
                <article key={criterion.title} className="rounded-lg border border-mist bg-paper p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-5 text-xl font-semibold text-ink">{criterion.title}</h2>
                  <p className="mt-3 text-sm leading-6 text-graphite">{criterion.text}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <SectionHeader
            eyebrow="Contexte UEMOA"
            title="Le produit ne suffit pas : le contexte compte."
            description="Les analyses NAFA Invest intègrent le niveau des taux, l’inflation, la politique monétaire, les émissions souveraines, la liquidité du marché et les dynamiques sectorielles régionales."
          />
          <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-ink">
              Quatre points d’attention pour suivre un placement.
            </h2>
            <p className="mt-3 text-sm leading-6 text-graphite">
              Ils aident à comprendre et à suivre un placement dans la durée. Ce ne sont pas des signaux
              d’achat ou de vente : la décision reste personnelle, avec l’aide d’une SGI agréée si besoin.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {zones.map((zone) => (
                <article key={zone.title} className={['rounded-lg border p-4', zone.className].join(' ')}>
                  <h3 className="font-semibold">{zone.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-graphite">{zone.text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
