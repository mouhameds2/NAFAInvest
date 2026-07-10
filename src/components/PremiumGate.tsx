import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getPlanDefinition, hasPlanAccess } from '../lib/subscription'
import type { SubscriptionPlan } from '../lib/supabase'

type PremiumGateProps = {
  requiredPlan: SubscriptionPlan
  children: ReactNode
  title?: string
  description?: string
}

export function PremiumGate({ requiredPlan, children, title, description }: PremiumGateProps) {
  const { profile } = useAuth()
  const currentPlan = profile?.subscription_plan ?? 'free'

  if (hasPlanAccess(currentPlan, requiredPlan)) {
    return <>{children}</>
  }

  const plan = getPlanDefinition(requiredPlan)

  return (
    <div className="rounded-lg border border-gold/50 bg-gold/10 p-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
        <Lock className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-5 text-xl font-semibold text-ink">{title ?? `Réservé au plan ${plan.label}`}</h3>
      <p className="mt-3 text-sm leading-6 text-graphite">
        {description ??
          `Ce contenu est disponible à partir du plan ${plan.label}. Votre plan actuel ne permet pas d’y accéder.`}
      </p>
      <Link
        to="/dashboard/abonnement"
        className="focus-ring mt-5 inline-flex h-11 items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-midnight"
      >
        Voir les accès {plan.label}
      </Link>
    </div>
  )
}
