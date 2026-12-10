import { ClipboardCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

/**
 * Bouton flottant « Faire mon diagnostic » (mobile uniquement).
 * Sur l'accueil, il n'apparaît qu'une fois le bouton principal du haut de page
 * sorti de l'écran, pour ne jamais afficher deux fois le même appel à l'action.
 */
export function GlobalDiagnosticCta() {
  const location = useLocation()
  const isHome = location.pathname === '/'
  const [pastHero, setPastHero] = useState(false)

  useEffect(() => {
    if (!isHome) {
      return
    }

    const update = () => setPastHero(window.scrollY > window.innerHeight * 0.9)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [isHome])

  const hidden =
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/register') ||
    location.pathname.startsWith('/diagnostic-investisseur') ||
    (isHome && !pastHero)

  if (hidden) {
    return null
  }

  return (
    <Link
      to="/diagnostic-investisseur"
      className="focus-ring fixed inset-x-4 bottom-4 z-40 inline-flex h-12 items-center justify-center gap-2 rounded-md bg-gold px-4 text-sm font-semibold text-ink shadow-soft transition hover:bg-gold-deep hover:text-white md:hidden"
    >
      <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
      Faire mon diagnostic investisseur
    </Link>
  )
}
