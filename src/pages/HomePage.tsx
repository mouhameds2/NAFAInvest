import {
  Activity,
  Bot,
  BriefcaseBusiness,
  CreditCard,
  GraduationCap,
  Mic2,
  PieChart,
  Users,
  Video,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Hero } from '../components/Hero'
import { ModuleCard } from '../components/ModuleCard'
import { SectionHeader } from '../components/SectionHeader'
import { platformModules } from '../data/modules'

const moduleIcons = [GraduationCap, Users, Activity, PieChart, Bot, CreditCard, BriefcaseBusiness, Video]

const reasons = [
  {
    title: 'Un marché régional structuré',
    text: 'La BRVM, les obligations UEMOA et les OPCVM créent un univers d’investissement de plus en plus lisible.',
  },
  {
    title: 'Des besoins de pédagogie élevés',
    text: 'Beaucoup d’épargnants veulent investir mais manquent de repères, de méthode et de suivi.',
  },
  {
    title: 'Une ambition africaine durable',
    text: 'Le financement des entreprises et des États de la région appelle des investisseurs mieux formés.',
  },
]

const audiences = ['Débutants', 'Investisseurs intermédiaires', 'Experts', 'Diaspora africaine']

export function HomePage() {
  return (
    <>
      <Hero />

      <section className="border-y border-mist bg-paper">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <SectionHeader
            eyebrow="Présentation"
            title="Une plateforme pour apprendre, décider et progresser avec méthode."
            description="NAFA Invest aide les particuliers à comprendre les produits financiers d’Afrique de l’Ouest, à construire une culture d’investisseur et à suivre des analyses structurées."
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-mist bg-white p-5">
              <p className="text-3xl font-semibold text-ink">8</p>
              <p className="mt-2 text-sm text-graphite">modules pensés comme une plateforme évolutive</p>
            </div>
            <div className="rounded-lg border border-mist bg-white p-5">
              <p className="text-3xl font-semibold text-ink">3</p>
              <p className="mt-2 text-sm text-graphite">niveaux pédagogiques pour avancer sans brûler les étapes</p>
            </div>
            <div className="rounded-lg border border-mist bg-white p-5">
              <p className="text-3xl font-semibold text-ink">V1</p>
              <p className="mt-2 text-sm text-graphite">base prête pour abonnement, IA, dashboard et espace membre</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Pourquoi investir"
            title="L’Afrique de l’Ouest combine besoin de capital, croissance et opportunités de long terme."
            description="La bonne approche commence par la compréhension des instruments, des risques, de la liquidité et de l’horizon d’investissement."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {reasons.map((reason) => (
              <article key={reason.title} className="rounded-lg border border-mist bg-paper p-6">
                <h3 className="text-xl font-semibold text-ink">{reason.title}</h3>
                <p className="mt-3 text-sm leading-6 text-graphite">{reason.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Modules"
            title="Les huit piliers de la plateforme NAFA Invest."
            description="Chaque module est pensé pour devenir une brique indépendante : contenu, communauté, analyse, outils, événements et médias."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {platformModules.map((module, index) => {
              const Icon = moduleIcons[index] ?? Mic2
              return (
                <ModuleCard
                  key={module.title}
                  title={module.title}
                  description={module.description}
                  href={module.href}
                  icon={<Icon className="h-5 w-5" aria-hidden="true" />}
                />
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Pour qui"
            title="Une même plateforme, plusieurs niveaux de maturité."
            description="La V1 couvre les profils qui veulent apprendre, structurer leurs décisions ou suivre l’évolution du marché financier régional."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {audiences.map((audience) => (
              <article key={audience} className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                <h3 className="text-xl font-semibold text-ink">{audience}</h3>
                <p className="mt-3 text-sm leading-6 text-graphite">
                  Un parcours clair pour avancer avec le bon vocabulaire, les bons outils et une gestion du risque explicite.
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="text-sm font-semibold text-gold">Liste d’attente</p>
            <h2 className="mt-3 text-3xl font-semibold">Construisons une communauté d’investisseurs mieux préparés.</h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/contact"
              className="focus-ring inline-flex h-12 items-center justify-center rounded-md bg-gold px-6 font-semibold text-ink transition hover:bg-white"
            >
              Rejoindre la liste d’attente
            </Link>
            <Link
              to="/academie"
              className="focus-ring inline-flex h-12 items-center justify-center rounded-md border border-white/25 px-6 font-semibold text-white transition hover:border-gold"
            >
              Découvrir l’académie
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
