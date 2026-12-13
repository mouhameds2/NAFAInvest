import { ArrowRight, BarChart3, BookOpen, ClipboardCheck, Landmark, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const indicators = [
  { label: 'BRVM', value: 'Sociétés cotées', href: '/marches?onglet=actions' },
  { label: 'UEMOA', value: 'Obligations et taux', href: '/marches?onglet=obligations' },
  { label: 'OPCVM', value: 'Fonds FCP et SICAV', href: '/marches?onglet=opcvm' },
  { label: 'SGI', value: 'Courtiers agréés', href: '/marches?onglet=sgi' },
]

export function Hero() {
  const { hasDiagnostic } = useAuth()
  return (
    <section className="bg-white">
      <div className="mx-auto grid min-h-[calc(100vh-76px)] max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <div className="max-w-3xl">
          <p className="mb-4 inline-flex items-center gap-2 rounded-md border border-gold/40 bg-gold/10 px-3 py-2 text-sm font-semibold text-gold-deep">
            <Landmark className="h-4 w-4" aria-hidden="true" />
            Plateforme d’éducation financière · Afrique de l’Ouest
          </p>
          <h1 className="text-5xl font-semibold leading-tight text-ink md:text-7xl">NAFA Invest</h1>
          <p className="mt-5 text-2xl font-semibold text-midnight md:text-3xl">
            Comprendre. Investir. Grandir.
          </p>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-graphite">
            Apprenez les marchés financiers de l’UEMOA, suivez la BRVM chaque semaine et comprenez comment se
            construit un portefeuille, à votre rythme et avec méthode.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/diagnostic-investisseur"
              className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-md bg-ink px-6 font-semibold text-white transition hover:bg-midnight"
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              {hasDiagnostic ? 'Voir mon profil investisseur' : 'Faire mon diagnostic investisseur'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/academie"
              className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-md border border-mist bg-white px-6 font-semibold text-ink transition hover:border-gold"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Découvrir l’académie
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {indicators.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                className="focus-ring group rounded-lg border border-mist bg-paper p-4 transition hover:border-gold hover:bg-white"
              >
                <p className="flex items-center justify-between text-sm font-bold text-gold-deep">
                  {item.label}
                  <ArrowRight
                    className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </p>
                <p className="mt-1 text-sm text-graphite">{item.value}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-mist bg-paper p-4 shadow-soft">
          <div className="rounded-lg border border-mist bg-white p-5">
            <img
              src="/logo-nafa-invest-768.webp"
              srcSet="/logo-nafa-invest-256.webp 256w, /logo-nafa-invest-768.webp 768w"
              sizes="(min-width: 640px) 384px, 90vw"
              width={384}
              height={384}
              decoding="async"
              alt="Identité visuelle NAFA Invest"
              className="mx-auto aspect-square w-full max-w-sm rounded-md object-contain"
            />
          </div>
          <div className="mt-4 grid gap-3">
            <div className="flex items-center justify-between rounded-lg border border-mist bg-white p-4">
              <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                <BarChart3 className="h-4 w-4 text-sage" aria-hidden="true" />
                Veille marché
              </span>
              <span className="text-sm text-graphite">Hebdomadaire</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-mist bg-white p-4">
              <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                <ShieldCheck className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                Cadre pédagogique
              </span>
              <span className="text-sm text-graphite">Du débutant à l’expert</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
