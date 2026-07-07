import { Menu, ShieldCheck, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

const navItems = [
  { label: 'Accueil', href: '/' },
  { label: 'Académie', href: '/academie' },
  { label: 'Club', href: '/club' },
  { label: 'Analyses', href: '/analyses' },
  { label: 'Portefeuilles', href: '/portefeuilles' },
  { label: 'Assistant IA', href: '/assistant-ia' },
  { label: 'Abonnements', href: '/abonnements' },
  { label: 'Conférences', href: '/conferences' },
  { label: 'Médias', href: '/medias' },
  { label: 'À propos', href: '/a-propos' },
  { label: 'Contact', href: '/contact' },
]

const navClass = ({ isActive }: { isActive: boolean }) =>
  [
    'focus-ring rounded-md px-2.5 py-2 text-sm font-medium transition',
    isActive ? 'bg-gold text-ink' : 'text-graphite hover:bg-cloud hover:text-ink',
  ].join(' ')

export function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  return (
    <header className="sticky top-0 z-50 border-b border-mist bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="focus-ring flex min-w-0 shrink-0 items-center gap-3 rounded-md">
          <img
            src="/nafa-logo.png"
            alt="Logo NAFA Invest"
            className="h-11 w-11 rounded-md border border-mist bg-white object-contain"
          />
          <span className="min-w-0">
            <span className="block whitespace-nowrap text-lg font-bold text-ink">NAFA Invest</span>
            <span className="block whitespace-nowrap text-xs font-medium text-graphite">Marchés financiers UEMOA</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 2xl:flex" aria-label="Navigation principale">
          {navItems.map((item) => (
            <NavLink key={item.href} to={item.href} className={navClass} end={item.href === '/'}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            to="/espace-membre"
            className="focus-ring inline-flex h-10 items-center gap-2 rounded-md border border-mist px-4 text-sm font-semibold text-ink transition hover:border-gold"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Connexion
          </Link>
          <Link
            to="/contact"
            className="focus-ring inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-midnight"
          >
            Inscription
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-md border border-mist text-ink 2xl:hidden"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-mist bg-white px-4 py-4 shadow-soft 2xl:hidden">
          <nav className="mx-auto grid max-w-7xl gap-1 sm:grid-cols-2" aria-label="Navigation mobile">
            {navItems.map((item) => (
              <NavLink key={item.href} to={item.href} className={navClass} end={item.href === '/'}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mx-auto mt-4 grid max-w-7xl gap-2 sm:grid-cols-2 md:hidden">
            <Link
              to="/espace-membre"
              className="focus-ring inline-flex h-11 items-center justify-center rounded-md border border-mist px-4 text-sm font-semibold text-ink"
            >
              Connexion
            </Link>
            <Link
              to="/contact"
              className="focus-ring inline-flex h-11 items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-white"
            >
              Inscription
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  )
}
