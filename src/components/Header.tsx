import { ChevronDown, ClipboardCheck, Menu, ShieldCheck, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { label: 'Accueil', href: '/' },
  { label: 'Académie', href: '/academie' },
  { label: 'Marchés', href: '/marches' },
  { label: 'Analyses', href: '/analyses' },
  { label: 'Portefeuilles modèles', href: '/portefeuilles' },
  { label: 'Portefeuilles virtuels', href: '/dashboard/portefeuilles-virtuels' },
  { label: 'Club', href: '/club' },
  { label: 'Tarifs', href: '/abonnements' },
  { label: 'Contact', href: '/contact' },
]

const forumItem = { label: 'Entraide', href: '/dashboard/entraide' }

// Sur téléphone, « Entraide » est directement dans la liste, après « Club ».
// Sur ordinateur, la barre est pleine : il est dans le menu « Ressources ».
const mobileNavItems = navItems.flatMap((item) => (item.href === '/club' ? [item, forumItem] : [item]))

// Menu « Ressources », rangé par thème.
const resourceGroups = [
  {
    title: 'Se former',
    items: [
      { label: 'Guide BRVM', href: '/guide' },
      { label: 'Private Equity Academy', href: '/private-equity-academy' },
      { label: 'Crédit Lombard Academy', href: '/credit-lombard-academy' },
      { label: 'Cas pédagogiques', href: '/cas-pedagogiques' },
    ],
  },
  {
    title: 'Outils et événements',
    items: [
      forumItem,
      { label: 'Assistant IA', href: '/assistant-ia' },
      { label: 'Conférences', href: '/conferences' },
      { label: 'Podcasts et vidéos', href: '/medias' },
      { label: 'NAFA Elite', href: '/elite' },
    ],
  },
  {
    title: 'NAFA Invest',
    items: [
      { label: 'Méthodologie', href: '/methodologie' },
      { label: 'Sécurité & conformité', href: '/securite-conformite' },
      { label: 'À propos', href: '/a-propos' },
    ],
  },
]

const menuItemClass = ({ isActive }: { isActive: boolean }) =>
  [
    'focus-ring block whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition',
    isActive ? 'bg-gold text-ink' : 'text-graphite hover:bg-cloud hover:text-ink',
  ].join(' ')

const navClass = ({ isActive }: { isActive: boolean }) =>
  [
    'focus-ring whitespace-nowrap rounded-md px-1.5 py-2 text-[13px] font-medium transition min-[1700px]:px-2.5 min-[1700px]:text-sm',
    isActive ? 'bg-gold text-ink' : 'text-graphite hover:bg-cloud hover:text-ink',
  ].join(' ')

export function Header() {
  const [open, setOpen] = useState(false)
  const [resourcesOpen, setResourcesOpen] = useState(false)
  const location = useLocation()
  const { profile, signOut, loading, hasDiagnostic } = useAuth()

  const resourcesRef = useRef<HTMLDivElement>(null)
  const mobileResourcesRef = useRef<HTMLDivElement>(null)
  // Referme les menus après un clic sur un lien, même vers la page en cours.
  const closeMenus = () => {
    setOpen(false)
    setResourcesOpen(false)
  }

  useEffect(() => {
    setOpen(false)
    setResourcesOpen(false)
  }, [location.pathname])

  // Ferme le menu « Ressources » au clic à l'extérieur ou avec Échap.
  useEffect(() => {
    if (!resourcesOpen) return
    const onClick = (event: MouseEvent) => {
      // Le menu « Ressources » existe en deux versions (barre et menu mobile) :
      // un clic dans l'une ou l'autre ne doit pas le refermer avant la navigation.
      const target = event.target as Node
      if (!resourcesRef.current?.contains(target) && !mobileResourcesRef.current?.contains(target)) {
        setResourcesOpen(false)
      }
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setResourcesOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [resourcesOpen])

  return (
    <header className="sticky top-0 z-50 border-b border-mist bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6 lg:px-8">
        <Link to="/" className="focus-ring flex min-w-0 shrink-0 items-center gap-3 rounded-md">
          <BrandLogo size="md" />
          <span className="min-w-0">
            <span className="block whitespace-nowrap text-lg font-bold text-ink">NAFA Invest</span>
            <span className="hidden whitespace-nowrap text-xs font-medium text-graphite min-[400px]:block 2xl:hidden min-[1850px]:block">
              Marchés financiers UEMOA
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-0.5 2xl:flex min-[1700px]:gap-1"
          aria-label="Navigation principale"
        >
          {navItems.map((item) => (
            <NavLink key={item.href} to={item.href} className={navClass} end={item.href === '/'}>
              {item.label}
            </NavLink>
          ))}
          <div className="relative" ref={resourcesRef}>
            <button
              type="button"
              onClick={() => setResourcesOpen((value) => !value)}
              className="focus-ring inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-2 text-[13px] font-medium text-graphite transition hover:bg-cloud hover:text-ink min-[1700px]:px-2.5 min-[1700px]:text-sm"
              aria-expanded={resourcesOpen}
              aria-haspopup="menu"
            >
              Ressources
              <ChevronDown
                className={['h-4 w-4 transition', resourcesOpen ? 'rotate-180' : ''].join(' ')}
                aria-hidden="true"
              />
            </button>
            {resourcesOpen ? (
              <div
                className="absolute left-1/2 top-12 z-50 grid w-[620px] -translate-x-1/2 grid-cols-3 gap-4 rounded-lg border border-mist bg-white p-4 shadow-soft"
                role="menu"
              >
                {resourceGroups.map((group) => (
                  <div key={group.title}>
                    <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-gold-deep">
                      {group.title}
                    </p>
                    {group.items.map((item) => (
                      <NavLink
                        key={item.href}
                        to={item.href}
                        className={menuItemClass}
                        role="menuitem"
                        onClick={closeMenus}
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            to="/diagnostic-investisseur"
            className="focus-ring inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-md bg-gold px-4 text-sm 2xl:px-3 min-[1700px]:px-4 font-semibold text-ink transition hover:bg-gold-deep hover:text-white"
          >
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            {/* Avec le menu complet (écrans larges), libellé court pour tenir sur une ligne. */}
            <span className="hidden 2xl:inline">{hasDiagnostic ? 'Mon profil' : 'Mon diagnostic'}</span>
            <span className="2xl:hidden">
              {hasDiagnostic ? 'Mon profil investisseur' : 'Faire mon diagnostic investisseur'}
            </span>
          </Link>
          {/* Pendant la vérification de la session, on réserve la place sans afficher
              « Connexion » à un membre déjà connecté. */}
          <div
            className={['flex items-center gap-2', loading ? 'invisible' : ''].join(' ')}
            aria-hidden={loading}
          >
            <Link
              to={profile ? '/dashboard' : '/login'}
              className="focus-ring inline-flex h-10 items-center gap-2 rounded-md border border-mist px-4 text-sm 2xl:px-3 min-[1700px]:px-4 font-semibold text-ink transition hover:border-gold"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {profile ? 'Dashboard' : 'Connexion'}
            </Link>
            {profile ? (
              <button
                type="button"
                onClick={() => void signOut()}
                className="focus-ring inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm 2xl:px-3 min-[1700px]:px-4 font-semibold text-white transition hover:bg-midnight"
              >
                Déconnexion
              </button>
            ) : (
              <Link
                to="/register"
                className="focus-ring inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm 2xl:px-3 min-[1700px]:px-4 font-semibold text-white transition hover:bg-midnight"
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
              {hasDiagnostic ? 'Mon profil investisseur' : 'Faire mon diagnostic investisseur'}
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
            {mobileNavItems.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                className={navClass}
                end={item.href === '/'}
                onClick={closeMenus}
              >
                {item.label}
              </NavLink>
            ))}
            <div
              ref={mobileResourcesRef}
              className="rounded-lg border border-mist bg-paper p-2 sm:col-span-2"
            >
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
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  {resourceGroups.map((group) => (
                    <div key={group.title}>
                      <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-graphite">
                        {group.title}
                      </p>
                      {group.items
                        .filter((item) => item !== forumItem)
                        .map((item) => (
                          <NavLink
                            key={item.href}
                            to={item.href}
                            className={menuItemClass}
                            onClick={closeMenus}
                          >
                            {item.label}
                          </NavLink>
                        ))}
                    </div>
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
