import { Check, CreditCard } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getPlanDefinition, getStripeCheckoutStatus, subscriptionPlans } from '../../lib/subscription'
import type { SubscriptionPlan } from '../../lib/supabase'

export function SubscriptionPage() {
  const { profile, setDemoPlan, isDemoMode } = useAuth()
  const currentPlan = profile?.subscription_plan ?? 'free'
  const currentDefinition = getPlanDefinition(currentPlan)

  const handlePlanClick = async (plan: SubscriptionPlan) => {
    if (isDemoMode) {
      await setDemoPlan(plan)
    }
  }

  return (
    <div>
      <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-md bg-ink text-gold">
          <CreditCard className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-5 text-sm font-semibold uppercase text-gold-deep">Abonnement</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">
          Votre plan actuel : {currentDefinition.label}
        </h1>
        <p className="mt-4 text-sm leading-6 text-graphite">
          Statut : actif. Date de début fictive : 7 juillet 2026. Stripe est préparé via variables
          d’environnement, Wave et Orange Money pourront être ajoutés plus tard.
        </p>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {subscriptionPlans.map((plan) => {
          const checkout = getStripeCheckoutStatus(plan.id)
          const isCurrent = plan.id === currentPlan

          return (
            <article
              key={plan.id}
              className={[
                'flex h-full flex-col rounded-lg border p-5 shadow-sm',
                isCurrent ? 'border-gold bg-gold/10' : 'border-mist bg-white',
              ].join(' ')}
            >
              <p className="text-sm font-semibold text-gold-deep">{plan.label}</p>
              <h2 className="mt-3 text-2xl font-semibold text-ink">{plan.price}</h2>
              <p className="mt-3 text-sm leading-6 text-graphite">{plan.description}</p>
              <ul className="mt-5 flex-1 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature.label} className="flex gap-2 text-sm text-graphite">
                    <Check
                      className={[
                        'mt-0.5 h-4 w-4 flex-none',
                        feature.included ? 'text-sage' : 'text-mist',
                      ].join(' ')}
                      aria-hidden="true"
                    />
                    {feature.label}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs leading-5 text-graphite">{checkout.message}</p>
              <button
                type="button"
                onClick={() => void handlePlanClick(plan.id)}
                disabled={isCurrent}
                className="focus-ring mt-5 inline-flex h-11 items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-midnight disabled:bg-mist disabled:text-graphite"
              >
                {isCurrent ? 'Plan actuel' : isDemoMode ? 'Activer en démo' : 'S’abonner'}
              </button>
            </article>
          )
        })}
      </div>

      <div className="mt-6 rounded-lg border border-mist bg-white p-5 text-sm leading-6 text-graphite">
        Pages Stripe préparées :{' '}
        <Link className="font-semibold text-gold-deep" to="/payment/success">
          success
        </Link>{' '}
        et{' '}
        <Link className="font-semibold text-gold-deep" to="/payment/cancel">
          cancel
        </Link>
        . Les clés secrètes Stripe doivent rester côté serveur.
      </div>
    </div>
  )
}
