import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'

export function PaymentSuccessPage() {
  return (
    <section className="bg-paper">
      <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-md bg-sage/10 text-sage">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-6 text-4xl font-semibold text-ink">Paiement confirmé</h1>
        <p className="mt-4 text-sm leading-6 text-graphite">
          La page success Stripe est prête. Le traitement final de l’abonnement devra être confirmé côté
          serveur via webhook Stripe.
        </p>
        <Link
          to="/dashboard/abonnement"
          className="focus-ring mx-auto mt-8 inline-flex h-11 items-center justify-center rounded-md bg-ink px-5 text-sm font-semibold text-white"
        >
          Voir mon abonnement
        </Link>
      </div>
    </section>
  )
}
