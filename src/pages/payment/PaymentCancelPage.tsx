import { XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

export function PaymentCancelPage() {
  return (
    <section className="bg-paper">
      <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-md bg-red-50 text-red-700">
          <XCircle className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-6 text-4xl font-semibold text-ink">Paiement annulé</h1>
        <p className="mt-4 text-sm leading-6 text-graphite">
          Aucun abonnement n’a été activé. Vous pouvez revenir aux offres et choisir un autre plan.
        </p>
        <Link
          to="/dashboard/abonnement"
          className="focus-ring mx-auto mt-8 inline-flex h-11 items-center justify-center rounded-md bg-ink px-5 text-sm font-semibold text-white"
        >
          Retour aux offres
        </Link>
      </div>
    </section>
  )
}
