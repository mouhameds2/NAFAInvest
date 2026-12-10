import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { hasAnyRole } from '../lib/roles'
import { hasPlanAccess } from '../lib/subscription'
import type { AppRole, SubscriptionPlan } from '../lib/supabase'

type ProtectedRouteProps = {
  children: ReactNode
  /** Rôle(s) de l'équipe autorisé(s) ; un administrateur passe toujours. */
  requiredRole?: AppRole | AppRole[]
  requiredPlan?: SubscriptionPlan
}

export function ProtectedRoute({ children, requiredRole, requiredPlan }: ProtectedRouteProps) {
  const { profile, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center bg-paper px-4">
        <div className="rounded-lg border border-mist bg-white p-6 text-center shadow-sm">
          <p className="text-sm font-semibold text-ink">Chargement de votre espace...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (requiredRole && !hasAnyRole(profile, Array.isArray(requiredRole) ? requiredRole : [requiredRole])) {
    return <Navigate to="/dashboard" replace />
  }

  if (requiredPlan && !hasPlanAccess(profile.subscription_plan, requiredPlan)) {
    return <Navigate to="/dashboard/abonnement" replace />
  }

  return children
}
