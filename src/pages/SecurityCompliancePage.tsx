import { Database, FileText, LockKeyhole, Scale, ShieldAlert, ShieldCheck } from 'lucide-react'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'

const complianceItems = [
  {
    title: 'Contenus éducatifs',
    text: 'NAFA Invest publie des contenus pédagogiques pour aider à comprendre les produits financiers, les risques et les méthodes d’analyse.',
    icon: FileText,
  },
  {
    title: 'Pas de conseil personnalisé réglementé',
    text: 'Les informations affichées ne remplacent pas une analyse personnalisée réalisée par un professionnel habilité.',
    icon: Scale,
  },
  {
    title: 'Risques de perte en capital',
    text: 'Tout investissement peut entraîner une perte partielle ou totale du capital, y compris sur des produits cotés ou obligataires.',
    icon: ShieldAlert,
  },
  {
    title: 'Méthodologie transparente',
    text: 'Les portefeuilles modèles et analyses reposent sur des critères explicites : rendement, risque, liquidité, horizon, valorisation et gouvernance.',
    icon: ShieldCheck,
  },
  {
    title: 'Données utilisateur protégées',
    text: 'L’architecture prépare Supabase Auth, des policies RLS et une séparation claire entre données publiques et données membre.',
    icon: LockKeyhole,
  },
  {
    title: 'Production Supabase préparée',
    text: 'Les tables, variables d’environnement et règles d’accès sont documentées pour passer du mode démo à un environnement production.',
    icon: Database,
  },
]

export function SecurityCompliancePage() {
  return (
    <>
      <PageHero
        eyebrow="Sécurité & conformité"
        title="Un cadre clair pour apprendre sans confondre pédagogie et conseil personnalisé."
        description="NAFA Invest prépare une plateforme membre avec données protégées, disclaimers explicites, méthodologie transparente et accès premium contrôlés."
      />

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Principes"
            title="La confiance commence par des limites lisibles."
            description="Cette page précise ce que NAFA Invest fait, ce que la plateforme ne fait pas, et comment les données membre sont préparées pour la production."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {complianceItems.map((item) => {
              const Icon = item.icon
              return (
                <article key={item.title} className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-5 text-xl font-semibold text-ink">{item.title}</h2>
                  <p className="mt-3 text-sm leading-6 text-graphite">{item.text}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-gold/40 bg-gold/10 p-6">
            <h2 className="text-2xl font-semibold text-ink">Disclaimer permanent</h2>
            <p className="mt-4 text-sm leading-6 text-graphite">
              NAFA Invest fournit des contenus éducatifs et informatifs. Les informations publiées ne
              constituent pas une recommandation personnalisée, ni une sollicitation à acheter ou vendre un
              produit financier. Tout investissement comporte des risques de perte en capital.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
