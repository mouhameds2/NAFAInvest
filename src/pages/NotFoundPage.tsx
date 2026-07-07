import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="bg-white">
      <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="text-sm font-semibold text-gold-deep">404</p>
        <h1 className="mt-3 text-4xl font-semibold text-ink">Page introuvable</h1>
        <p className="mt-4 text-graphite">La page demandée n’existe pas encore dans la V1 de NAFA Invest.</p>
        <Link
          to="/"
          className="focus-ring mt-8 inline-flex h-11 items-center justify-center rounded-md bg-ink px-5 text-sm font-semibold text-white"
        >
          Retour à l’accueil
        </Link>
      </div>
    </section>
  )
}
