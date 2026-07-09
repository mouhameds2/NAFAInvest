import { ClipboardCheck } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

export function GlobalDiagnosticCta() {
  const location = useLocation()
  const hiddenOnPrivateArea =
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/register')

  if (hiddenOnPrivateArea) {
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
