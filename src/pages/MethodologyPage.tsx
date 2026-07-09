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
    text: 'Mesurer la facilité d’achat ou de vente, les volumes échangés et les délais réalistes d’exécution.',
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
    title: 'Zone d’entrée',
    text: 'Prix, rendement ou contexte jugé suffisamment attractif pour construire progressivement une position.',
    className: 'border-sage bg-sage/10 text-sage',
  },
  {
    title: 'Zone de vigilance',
    text: 'Signal qui demande un suivi plus rapproché : valorisation élevée, résultats mitigés ou liquidité plus faible.',
    className: 'border-gold bg-gold/15 text-gold-deep',
  },
  {
    title: 'Zone critique',
    text: 'Dégradation importante de la thèse, du risque, de la gouvernance ou de la qualité financière.',
    className: 'border-orange-300 bg-orange-50 text-orange-700',
  },
  {
    title: 'Zone de sortie',
    text: 'Point où la position n’est plus justifiée au regard du risque, de l’objectif ou de l’horizon.',
    className: 'border-red-200 bg-red-50 text-red-700',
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
            <h2 className="text-2xl font-semibold text-ink">Une décision se prépare en quatre zones.</h2>
            <p className="mt-3 text-sm leading-6 text-graphite">
              Chaque zone sert à clarifier la discipline d’investissement : entrer, surveiller, renforcer la
              prudence ou sortir d’une thèse devenue défavorable.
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
