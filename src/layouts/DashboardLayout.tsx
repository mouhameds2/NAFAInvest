import {
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  BriefcaseBusiness,
  ChevronDown,
  CreditCard,
  Crown,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  PieChart,
  Settings,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ELITE_COMPLIANCE_DISCLAIMER, GLOBAL_EDUCATIONAL_DISCLAIMER } from '../lib/disclaimers'
import { getPlanDefinition } from '../lib/subscription'

const sidebarItems = [
  { label: 'Tableau de bord', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Guide BRVM', href: '/dashboard/guide', icon: BookOpen },
  { label: 'Entraide', href: '/dashboard/entraide', icon: MessageCircle },
  { label: 'Diagnostic investisseur', href: '/dashboard/diagnostic', icon: ShieldCheck },
  { label: 'Académie', href: '/academie', icon: BookOpen },
  { label: 'Private Equity Academy', href: '/private-equity-academy', icon: BriefcaseBusiness },
  { label: 'Crédit Lombard Academy', href: '/credit-lombard-academy', icon: CreditCard },
  { label: 'Cas pédagogiques', href: '/cas-pedagogiques', icon: BookOpen },
  { label: 'Mes portefeuilles virtuels', href: '/dashboard/portefeuilles-virtuels', icon: Wallet },
  { label: 'Portefeuilles modèles', href: '/dashboard/portefeuilles', icon: PieChart },
  { label: 'Analyses premium', href: '/analyses', icon: BarChart3 },
  { label: 'Assistant IA', href: '/dashboard/assistant-ia', icon: Bot },
  { label: 'NAFA Elite', href: '/dashboard/elite', icon: Crown },
  { label: 'Abonnement', href: '/dashboard/abonnement', icon: CreditCard },
  { label: 'Paramètres', href: '/dashboard', icon: Settings },
]

const linkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'focus-ring flex items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold transition',
    isActive ? 'bg-gold text-ink' : 'text-mist hover:bg-white/10 hover:text-white',
  ].join(' ')

export function DashboardLayout() {
  const { profile, signOut, isDemoMode } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  // Sur téléphone, le menu est replié pour laisser voir le contenu tout de suite.
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => setMenuOpen(false), [pathname])
  const current =
    sidebarItems.find((item) => item.href !== '/dashboard' && `${pathname}/`.startsWith(`${item.href}/`)) ??
    sidebarItems[0]
  const plan = getPlanDefinition(profile?.subscription_plan ?? 'free')

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <section className="bg-paper">
      <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8">
        <aside className="rounded-lg bg-ink p-4 text-white shadow-soft">
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-controls="menu-membre"
            className="focus-ring flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-2 text-left lg:hidden"
          >
            <span>
              <span className="block text-xs font-semibold text-gold">Espace membre</span>
              <span className="block font-semibold">{current.label}</span>
            </span>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-mist">
              Menu
              <ChevronDown
                className={['h-5 w-5 transition', menuOpen ? 'rotate-180' : ''].join(' ')}
                aria-hidden="true"
              />
            </span>
          </button>
          <div id="menu-membre" className={menuOpen ? 'mt-4 lg:mt-0' : 'hidden lg:block'}>
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <p className="text-sm font-semibold text-gold">Espace membre</p>
              <h2 className="mt-2 text-xl font-semibold">{profile?.full_name ?? 'Membre NAFA'}</h2>
              <p className="mt-1 break-all text-sm text-mist">{profile?.email}</p>
              <p className="mt-3 inline-flex rounded-md bg-gold px-3 py-1 text-xs font-semibold text-ink">
                Plan {plan.label}
              </p>
              {isDemoMode ? (
                <p className="mt-3 text-xs leading-5 text-mist">Mode démo local sans Supabase.</p>
              ) : null}
            </div>

            <nav className="mt-5 grid gap-1" aria-label="Navigation espace membre">
              {sidebarItems.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    end={item.href === '/dashboard'}
                    className={linkClass}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {item.label}
                  </NavLink>
                )
              })}
            </nav>

            <button
              type="button"
              onClick={handleSignOut}
              className="focus-ring mt-5 flex w-full items-center gap-3 rounded-md border border-white/15 px-3 py-2 text-sm font-semibold text-white transition hover:border-gold"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Déconnexion
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-6">
          <div className="order-last rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm leading-6 text-ink lg:order-none">
            <div className="flex items-start gap-3">
              <Bell className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
              <p>
                {GLOBAL_EDUCATIONAL_DISCLAIMER} {ELITE_COMPLIANCE_DISCLAIMER}
              </p>
            </div>
          </div>
          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </section>
  )
}
