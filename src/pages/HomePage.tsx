import {
  Activity,
  ArrowRight,
  Bot,
  BookOpenCheck,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardCheck,
  Crown,
  CreditCard,
  Eye,
  GraduationCap,
  Handshake,
  Mic2,
  PieChart,
  RefreshCw,
  Scale,
  ShieldCheck,
  TrendingUp,
  Users,
  Video,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { FounderSection } from '../components/FounderSection'
import { Hero } from '../components/Hero'
import { ModuleCard } from '../components/ModuleCard'
import { SectionHeader } from '../components/SectionHeader'
import { WeeklyMarketSnapshot } from '../components/WeeklyMarketSnapshot'
import { platformModules } from '../data/modules'
import { portfolios } from '../data/portfolios'
import { REGULATORY_NOTICE } from '../lib/disclaimers'

const moduleIcons = [
  GraduationCap,
  Users,
  Activity,
  PieChart,
  Bot,
  CreditCard,
  Crown,
  BriefcaseBusiness,
  Video,
]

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

const audiences = [
  {
    title: 'Débutants',
    text: 'Comprendre ce qu’est une action, une obligation ou un OPCVM, faire son diagnostic et découvrir comment on investit à la BRVM, pas à pas.',
    href: '/academie',
    linkLabel: 'Commencer par l’académie',
  },
  {
    title: 'Investisseurs intermédiaires',
    text: 'Lire les résultats des sociétés, comparer les dividendes, suivre l’analyse hebdomadaire et comprendre comment se construit un portefeuille.',
    href: '/analyses',
    linkLabel: 'Voir les analyses',
  },
  {
    title: 'Experts',
    text: 'Aller plus loin avec le Private Equity, le crédit Lombard, des études de cas détaillées et les échanges du cercle NAFA Circle.',
    href: '/elite',
    linkLabel: 'Découvrir NAFA Elite',
  },
  {
    title: 'Diaspora africaine',
    text: 'Comprendre comment investir sur la BRVM depuis l’étranger : passer par une SGI, gérer les transferts et le change, suivre ses placements à distance.',
    href: '/diagnostic-investisseur',
    linkLabel: 'Faire mon diagnostic',
  },
]

const quickStartSteps = [
  'Répondez au diagnostic investisseur',
  'Découvrez votre profil et vos modules prioritaires',
  'Créez un compte pour sauvegarder et accéder au dashboard',
]

const howItWorks = [
  {
    step: 'Étape 1',
    title: 'Diagnostic',
    text: 'Identifier le profil de départ, l’horizon, la tolérance au risque et les produits adaptés.',
    icon: ClipboardCheck,
  },
  {
    step: 'Étape 2',
    title: 'Formation',
    text: 'Suivre les modules prioritaires pour comprendre les actions, obligations, OPCVM et risques.',
    icon: BookOpenCheck,
  },
  {
    step: 'Étape 3',
    title: 'Portefeuille modèle',
    text: 'Comparer une allocation indicative selon le profil prudent, équilibré ou dynamique.',
    icon: PieChart,
  },
  {
    step: 'Étape 4',
    title: 'Suivi hebdomadaire',
    text: 'Lire l’analyse de la semaine et les points de vigilance du marché BRVM/UEMOA.',
    icon: RefreshCw,
  },
  {
    step: 'Étape 5',
    title: 'Progression',
    text: 'Avancer vers des contenus plus techniques et une meilleure discipline de décision.',
    icon: TrendingUp,
  },
]

const trustSignals = [
  {
    title: 'Pédagogie',
    text: 'Des explications progressives pour comprendre avant d’agir.',
    icon: GraduationCap,
  },
  {
    title: 'Transparence',
    text: 'Des limites, disclaimers et hypothèses explicitement affichés.',
    icon: Eye,
  },
  {
    title: 'Méthodologie',
    text: 'Un cadre d’analyse commun pour comparer rendement, risque et liquidité.',
    icon: Scale,
  },
  {
    title: 'Indépendance',
    text: 'Une approche orientée éducation financière, pas vente de produits.',
    icon: ShieldCheck,
  },
  {
    title: 'Focus Afrique de l’Ouest',
    text: 'Une lecture dédiée à la BRVM, à l’UEMOA et aux besoins de la diaspora.',
    icon: Handshake,
  },
]

export function HomePage() {
  return (
    <>
      <Hero />

      <section className="border-y border-gold/30 bg-ink text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase text-gold">Commencez en 3 minutes</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">
              Faites votre diagnostic, puis sauvegardez votre parcours dans l’espace membre.
            </h2>
            <p className="mt-4 text-sm leading-6 text-mist">
              Quelques questions sur votre situation, votre horizon et votre rapport au risque. Vous obtenez un
              profil et les contenus à lire en priorité.
            </p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-5">
            <ul className="grid gap-3">
              {quickStartSteps.map((step) => (
                <li key={step} className="flex items-center gap-3 text-sm font-semibold text-white">
                  <CheckCircle2 className="h-5 w-5 flex-none text-gold" aria-hidden="true" />
                  {step}
                </li>
              ))}
            </ul>
            <Link
              to="/diagnostic-investisseur"
              className="focus-ring mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-gold px-6 font-semibold text-ink transition hover:bg-white"
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              Faire mon diagnostic investisseur
            </Link>
          </div>
        </div>
      </section>

      <WeeklyMarketSnapshot />

      <section className="border-y border-mist bg-paper">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <SectionHeader
            eyebrow="Présentation"
            title="Une plateforme pour apprendre, décider et progresser avec méthode."
            description="NAFA Invest aide les particuliers à comprendre les produits financiers d’Afrique de l’Ouest, à construire une culture d’investisseur et à suivre des analyses structurées."
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-mist bg-white p-5">
              <p className="text-3xl font-semibold text-ink">{platformModules.length}</p>
              <p className="mt-2 text-sm text-graphite">modules, de l’académie aux analyses de marché</p>
            </div>
            <div className="rounded-lg border border-mist bg-white p-5">
              <p className="text-3xl font-semibold text-ink">3</p>
              <p className="mt-2 text-sm text-graphite">
                niveaux pédagogiques pour avancer sans brûler les étapes
              </p>
            </div>
            <div className="rounded-lg border border-mist bg-white p-5">
              <p className="text-3xl font-semibold text-ink">{portfolios.length}</p>
              <p className="mt-2 text-sm text-graphite">
                portefeuilles modèles pédagogiques, mis à jour chaque semaine
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Comment ça marche ?"
            title="Un parcours simple, de la découverte au suivi."
            description="Tout commence par le diagnostic : il vous oriente vers les contenus, les portefeuilles modèles et les analyses adaptés à votre profil."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
            {howItWorks.map((item) => {
              const Icon = item.icon
              return (
                <article key={item.title} className="rounded-lg border border-mist bg-paper p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-5 text-sm font-semibold text-gold-deep">{item.step}</p>
                  <h3 className="mt-2 text-xl font-semibold text-ink">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-graphite">{item.text}</p>
                </article>
              )
            })}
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
            title={`Les ${platformModules.length} modules de NAFA Invest.`}
            description="Apprendre, échanger, suivre le marché, s’outiller, se former en direct et réviser en vidéo : chaque module répond à un besoin précis."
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
            title="Une même plateforme, un parcours adapté à chaque profil."
            description="Que vous découvriez la Bourse ou que vous ayez déjà un portefeuille, vous savez par où commencer."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {audiences.map((audience) => (
              <article
                key={audience.title}
                className="flex flex-col rounded-lg border border-mist bg-white p-6 shadow-sm"
              >
                <h3 className="text-xl font-semibold text-ink">{audience.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-6 text-graphite">{audience.text}</p>
                <Link
                  to={audience.href}
                  className="focus-ring mt-5 inline-flex items-center gap-2 rounded-md text-sm font-semibold text-gold-deep hover:text-ink"
                >
                  {audience.linkLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Pourquoi faire confiance à NAFA Invest ?"
            title="Une plateforme pensée pour apprendre avec rigueur, pas pour promettre des rendements."
            description="La crédibilité de NAFA Invest repose sur la pédagogie, la transparence, une méthodologie explicite et un focus assumé sur l’Afrique de l’Ouest."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
            {trustSignals.map((signal) => {
              const Icon = signal.icon
              return (
                <article key={signal.title} className="rounded-lg border border-mist bg-paper p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-gold/15 text-gold-deep">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-ink">{signal.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-graphite">{signal.text}</p>
                </article>
              )
            })}
          </div>
          <p className="mt-8 flex gap-3 rounded-lg border border-gold/40 bg-gold/10 p-5 text-sm leading-6 text-ink">
            <ShieldCheck className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
            <span>{REGULATORY_NOTICE}</span>
          </p>
        </div>
      </section>

      <FounderSection />

      <section className="bg-ink text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="text-sm font-semibold text-gold">Diagnostic investisseur</p>
            <h2 className="mt-3 text-3xl font-semibold">
              Commencez par clarifier votre profil et votre parcours.
            </h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/diagnostic-investisseur"
              className="focus-ring inline-flex h-12 items-center justify-center rounded-md bg-gold px-6 font-semibold text-ink transition hover:bg-white"
            >
              Faire mon diagnostic investisseur
            </Link>
            <Link
              to="/contact"
              className="focus-ring inline-flex h-12 items-center justify-center rounded-md border border-white/25 px-6 font-semibold text-white transition hover:border-gold"
            >
              Rejoindre la liste d’attente
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
