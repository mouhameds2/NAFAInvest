import {
  Bell,
  BookOpen,
  Bot,
  BriefcaseBusiness,
  CalendarDays,
  CreditCard,
  Crown,
  PieChart,
  ShieldCheck,
  TrendingUp,
  Wallet,
  MessageCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { isStaff } from '../../lib/roles'
import { getPlanDefinition } from '../../lib/subscription'

const dashboardCards = [
  {
    title: 'Mon profil investisseur',
    text: 'Niveau, pays, risque et dernier diagnostic.',
    href: '/dashboard/diagnostic',
    icon: ShieldCheck,
  },
  {
    title: 'Mon abonnement',
    text: 'Plan actuel, avantages et changement d’offre.',
    href: '/dashboard/abonnement',
    icon: CreditCard,
  },
  {
    title: 'Mes portefeuilles virtuels',
    text: 'Vos positions réelles, valorisées et analysées.',
    href: '/dashboard/portefeuilles-virtuels',
    icon: Wallet,
  },
  {
    title: 'Mon portefeuille recommandé',
    text: 'Allocation modèle adaptée au profil.',
    href: '/dashboard/portefeuilles',
    icon: PieChart,
  },
  {
    title: 'Mes modules de formation',
    text: 'Parcours prioritaire selon votre niveau.',
    href: '/academie',
    icon: BookOpen,
  },
  {
    title: 'Private equity (UEMOA)',
    text: 'Fonds agréés, arnaques à repérer et simulateur de dilution.',
    href: '/private-equity-academy',
    icon: BriefcaseBusiness,
  },
  {
    title: 'Crédit Lombard (UEMOA)',
    text: 'Emprunter contre ses titres, coût réel et simulateur d’appel de marge.',
    href: '/credit-lombard-academy',
    icon: CreditCard,
  },
  {
    title: 'Cas pédagogiques Premium',
    text: 'Études de cas, illustrations et simulations éducatives.',
    href: '/cas-pedagogiques',
    icon: BookOpen,
  },
  {
    title: 'Mes analyses premium',
    text: 'Synthèses et points de vigilance.',
    href: '/analyses',
    icon: TrendingUp,
  },
  {
    title: 'Mon assistant IA',
    text: 'Questions pédagogiques sur BRVM, obligations et OPCVM.',
    href: '/dashboard/assistant-ia',
    icon: Bot,
  },
  {
    title: 'Entraide',
    text: 'Vos questions, et les réponses des membres et de l’équipe.',
    href: '/dashboard/entraide',
    icon: MessageCircle,
  },
  {
    title: 'NAFA Elite',
    text: 'La rencontre annuelle projets et investisseurs à Dakar.',
    href: '/dashboard/elite',
    icon: Crown,
  },
  {
    title: 'Mes alertes',
    text: 'Alertes premium et rappels de suivi.',
    href: '/dashboard/abonnement',
    icon: Bell,
  },
  {
    title: 'Mes prochains événements',
    text: 'Webinaires, masterclass et rencontre de Dakar.',
    href: '/conferences',
    icon: CalendarDays,
  },
]

export function DashboardPage() {
  const { profile } = useAuth()
  const plan = getPlanDefinition(profile?.subscription_plan ?? 'free')

  return (
    <div>
      <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase text-gold-deep">Tableau de bord</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink md:text-4xl">
          Bonjour {profile?.full_name ?? 'Membre NAFA'}.
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-6 text-graphite">
          Votre espace regroupe le diagnostic, les contenus premium, les portefeuilles modèles, l’assistant IA
          et les prochaines briques d’abonnement.
        </p>
        {isStaff(profile) ? (
          <Link
            to="/admin"
            className="focus-ring mt-5 inline-flex h-11 items-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-gold transition hover:bg-midnight"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Ouvrir l’espace équipe
          </Link>
        ) : null}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-paper p-4">
            <p className="text-sm font-semibold text-ink">Plan actuel</p>
            <p className="mt-2 text-2xl font-semibold text-gold-deep">{plan.label}</p>
          </div>
          <div className="rounded-lg bg-paper p-4">
            <p className="text-sm font-semibold text-ink">Profil risque</p>
            {profile?.risk_profile ? (
              <p className="mt-2 text-2xl font-semibold text-ink">{profile.risk_profile}</p>
            ) : (
              <Link
                to="/dashboard/diagnostic"
                className="focus-ring mt-2 inline-block rounded text-base font-semibold text-gold-deep hover:text-ink"
              >
                Faire mon diagnostic →
              </Link>
            )}
          </div>
          <div className="rounded-lg bg-paper p-4">
            <p className="text-sm font-semibold text-ink">Pays</p>
            <p className="mt-2 text-2xl font-semibold text-ink">{profile?.country ?? 'Non renseigné'}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {dashboardCards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.title}
              to={card.href}
              className="focus-ring group rounded-lg border border-mist bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-gold hover:shadow-soft"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-xl font-semibold text-ink">{card.title}</h2>
              <p className="mt-3 text-sm leading-6 text-graphite">{card.text}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
