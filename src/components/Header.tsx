import { ChevronDown, ClipboardCheck, Menu, ShieldCheck, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { label: 'Accueil', href: '/' },
  { label: 'Académie', href: '/academie' },
  { label: 'Marchés', href: '/marches' },
  { label: 'Analyses', href: '/analyses' },
  { label: 'Portefeuilles', href: '/portefeuilles' },
  { label: 'Club', href: '/club' },
  { label: 'Tarifs', href: '/abonnements' },
  { label: 'Contact', href: '/contact' },
]

const resourceItems = [
  { label: 'NAFA Elite', href: '/elite' },
  { label: 'Assistant IA', href: '/assistant-ia' },
  { label: 'Private Equity Academy', href: '/private-equity-academy' },
  { label: 'Crédit Lombard Academy', href: '/credit-lombard-academy' },
  { label: 'Cas pédagogiques', href: '/cas-pedagogiques' },
  { label: 'Conférences', href: '/conferences' },
  { label: 'Médias', href: '/medias' },
  { label: 'Méthodologie', href: '/methodologie' },
  { label: 'Sécurité & conformité', href: '/securite-conformite' },
  { label: 'À propos', href: '/a-propos' },
]

const navClass = ({ isActive }: { isActive: boolean }) =>
  [
    'focus-ring rounded-md px-2.5 py-2 text-sm font-medium transition',
    isActive ? 'bg-gold text-ink' : 'text-graphite hover:bg-cloud hover:text-ink',
  ].join(' ')

export function Header() {
  const [open, setOpen] = useState(false)
  const [resourcesOpen, setResourcesOpen] = useState(false)
  const location = useLocation()
  const { profile, signOut, loading } = useAuth()

  useEffect(() => {
    setOpen(false)
    setResourcesOpen(false)
  }, [location.pathname])

  return (
    <header className="sticky top-0 z-50 border-b border-mist bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6 lg:px-8">
        <Link to="/" className="focus-ring flex min-w-0 shrink-0 items-center gap-3 rounded-md">
          <BrandLogo size="md" />
          <span className="min-w-0">
            <span className="block whitespace-nowrap text-lg font-bold text-ink">NAFA Invest</span>
            <span className="hidden whitespace-nowrap text-xs font-medium text-graphite min-[400px]:block">
              Marchés financiers UEMOA
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 2xl:flex" aria-label="Navigation principale">
          {navItems.map((item) => (
            <NavLink key={item.href} to={item.href} className={navClass} end={item.href === '/'}>
              {item.label}
            </NavLink>
          ))}
          <div className="relative">
            <button
              type="button"
              onClick={() => setResourcesOpen((value) => !value)}
              className="focus-ring inline-flex items-center gap-1 rounded-md px-2.5 py-2 text-sm font-medium text-graphite transition hover:bg-cloud hover:text-ink"
              aria-expanded={resourcesOpen}
              aria-haspopup="menu"
            >
              Ressources
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </button>
            {resourcesOpen ? (
              <div
                className="absolute right-0 top-11 w-72 rounded-lg border border-mist bg-white p-2 shadow-soft"
                role="menu"
              >
                {resourceItems.map((item) => (
                  <NavLink key={item.href} to={item.href} className={navClass} role="menuitem">
                    {item.label}
                  </NavLink>
                ))}
              </div>
            ) : null}
          </div>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            to="/diagnostic-investisseur"
            className="focus-ring inline-flex h-10 items-center gap-2 rounded-md bg-gold px-4 text-sm font-semibold text-ink transition hover:bg-gold-deep hover:text-white"
          >
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            Faire mon diagnostic investisseur
          </Link>
          {/* Pendant la vérification de la session, on réserve la place sans afficher
              « Connexion » à un membre déjà connecté. */}
          <div
            className={['flex items-center gap-3', loading ? 'invisible' : ''].join(' ')}
            aria-hidden={loading}
          >
            <Link
              to={profile ? '/dashboard' : '/login'}
              className="focus-ring inline-flex h-10 items-center gap-2 rounded-md border border-mist px-4 text-sm font-semibold text-ink transition hover:border-gold"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {profile ? 'Dashboard' : 'Connexion'}
            </Link>
            {profile ? (
              <button
                type="button"
                onClick={() => void signOut()}
                className="focus-ring inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-midnight"
              >
                Déconnexion
              </button>
            ) : (
              <Link
                to="/register"
                className="focus-ring inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-midnight"
              >
                Inscription
              </Link>
            )}
          </div>
        </div>

        {/* Mobile : accès au compte toujours visible à côté du menu. */}
        <div className="ml-auto flex items-center gap-2 md:hidden">
          <Link
            to={profile ? '/dashboard' : '/login'}
            className={[
              'focus-ring inline-flex h-10 items-center gap-1.5 rounded-md bg-ink px-3 text-sm font-semibold text-white',
              loading ? 'invisible' : '',
            ].join(' ')}
            aria-hidden={loading}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {/* Très petits écrans (< 380 px) : icône seule, le libellé reste lu par les lecteurs d'écran. */}
            <span className="max-[379px]:sr-only whitespace-nowrap">
              {profile ? 'Mon espace' : 'Connexion'}
            </span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-md border border-mist text-ink 2xl:hidden"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={open}
        >
          {open ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {open ? (
        <div className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-mist bg-white px-4 py-4 shadow-soft 2xl:hidden">
          {/* Compte et inscription en tête du menu, avant la navigation. */}
          <div className="mx-auto grid max-w-7xl gap-2 sm:grid-cols-2 md:hidden">
            {profile ? (
              <>
                <Link
                  to="/dashboard"
                  className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Mon espace
                </Link>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="focus-ring inline-flex h-11 items-center justify-center rounded-md border border-mist px-4 text-sm font-semibold text-ink"
                >
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="focus-ring inline-flex h-11 items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-white"
                >
                  Créer mon compte gratuit
                </Link>
                <Link
                  to="/login"
                  className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md border border-mist px-4 text-sm font-semibold text-ink"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  J’ai déjà un compte : connexion
                </Link>
              </>
            )}
            <Link
              to="/diagnostic-investisseur"
              className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md bg-gold px-4 text-sm font-semibold text-ink"
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              Faire mon diagnostic investisseur
            </Link>
            <Link
              to="/abonnements"
              className="focus-ring inline-flex h-11 items-center justify-center rounded-md border border-gold/60 bg-gold/10 px-4 text-sm font-semibold text-ink"
            >
              Voir les abonnements
            </Link>
          </div>

          <nav
            className="mx-auto mt-4 grid max-w-7xl gap-1 border-t border-mist pt-3 sm:grid-cols-2 md:mt-0 md:border-t-0 md:pt-0"
            aria-label="Navigation mobile"
          >
            {navItems.map((item) => (
              <NavLink key={item.href} to={item.href} className={navClass} end={item.href === '/'}>
                {item.label}
              </NavLink>
            ))}
            <div className="rounded-lg border border-mist bg-paper p-2 sm:col-span-2">
              <button
                type="button"
                onClick={() => setResourcesOpen((value) => !value)}
                className="focus-ring flex w-full items-center justify-between rounded-md px-2 py-1 text-xs font-semibold uppercase text-gold-deep"
                aria-expanded={resourcesOpen}
              >
                Ressources
                <ChevronDown
                  className={['h-4 w-4 transition', resourcesOpen ? 'rotate-180' : ''].join(' ')}
                  aria-hidden="true"
                />
              </button>
              {resourcesOpen ? (
                <div className="mt-1 grid gap-1 sm:grid-cols-2">
                  {resourceItems.map((item) => (
                    <NavLink key={item.href} to={item.href} className={navClass}>
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              ) : null}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
