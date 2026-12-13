import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  getCurrentProfile,
  registerWithEmail,
  sendPasswordReset,
  signInWithEmail,
  signOutUser,
  updateMockSubscriptionPlan,
  updatePassword,
  type RegisterResult,
} from '../lib/auth'
import {
  clearPendingDiagnostic,
  readPendingDiagnostic,
  storePendingDiagnostic,
  type DiagnosticAnswers,
} from '../lib/diagnostic'
import { getLatestAnswers, saveDiagnostic } from '../lib/diagnosticStore'
import { isSupabaseConfigured, supabase, type SubscriptionPlan, type UserProfile } from '../lib/supabase'

type SignInPayload = {
  email: string
  password: string
}

type RegisterPayload = SignInPayload & {
  fullName: string
  phone?: string
  country?: string
}

type AuthContextValue = {
  profile: UserProfile | null
  loading: boolean
  isAuthenticated: boolean
  isDemoMode: boolean
  signIn: (payload: SignInPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<RegisterResult>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  changePassword: (password: string) => Promise<void>
  refreshProfile: () => Promise<void>
  /** Dernier diagnostic enregistré : undefined tant qu'il se charge, null s'il n'y en a pas. */
  latestDiagnostic: DiagnosticAnswers | null | undefined
  hasDiagnostic: boolean
  refreshDiagnostic: () => Promise<void>
  setDemoPlan: (plan: SubscriptionPlan) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [latestDiagnostic, setLatestDiagnostic] = useState<DiagnosticAnswers | null | undefined>(undefined)

  const refreshProfile = useCallback(async () => {
    setLoading(true)
    try {
      setProfile(await getCurrentProfile())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refreshProfile()
  }, [refreshProfile])

  // Connexion par le lien de confirmation d'e-mail, déconnexion dans un autre onglet…
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
        void getCurrentProfile().then(setProfile)
      }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const profileId = profile?.id

  const refreshDiagnostic = useCallback(async () => {
    if (!profileId) {
      setLatestDiagnostic(null)
      return
    }
    try {
      setLatestDiagnostic(await getLatestAnswers(profileId))
    } catch {
      setLatestDiagnostic(null)
    }
  }, [profileId])

  // Dernier diagnostic du membre (pour ne plus lui proposer d'en faire un).
  useEffect(() => {
    if (loading) return
    void refreshDiagnostic()
  }, [loading, refreshDiagnostic])

  // Diagnostic fait avant l'inscription : on l'enregistre dès que le membre est connecté.
  useEffect(() => {
    if (!profileId) return
    const pending = readPendingDiagnostic()
    if (!pending) return
    clearPendingDiagnostic()
    saveDiagnostic(profileId, pending)
      .then(() => {
        setLatestDiagnostic(pending)
        return getCurrentProfile()
      })
      .then((updated) => {
        if (updated) setProfile(updated)
      })
      .catch(() => {
        // Échec (réseau…) : on garde les réponses pour réessayer à la prochaine connexion.
        storePendingDiagnostic(pending)
      })
  }, [profileId])

  const signIn = useCallback(async (payload: SignInPayload) => {
    setProfile(await signInWithEmail(payload))
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const result = await registerWithEmail(payload)
    if (result.profile) {
      setProfile(result.profile)
    }
    return result
  }, [])

  const signOut = useCallback(async () => {
    await signOutUser()
    setProfile(null)
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordReset(email)
  }, [])

  const changePassword = useCallback(async (password: string) => {
    await updatePassword(password)
  }, [])

  const setDemoPlan = useCallback(async (plan: SubscriptionPlan) => {
    const updatedProfile = await updateMockSubscriptionPlan(plan)
    if (updatedProfile) {
      setProfile(updatedProfile)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      profile,
      loading,
      isAuthenticated: Boolean(profile),
      isDemoMode: !isSupabaseConfigured,
      signIn,
      register,
      signOut,
      resetPassword,
      changePassword,
      refreshProfile,
      latestDiagnostic,
      hasDiagnostic: Boolean(profile && latestDiagnostic),
      refreshDiagnostic,
      setDemoPlan,
    }),
    [
      changePassword,
      latestDiagnostic,
      loading,
      profile,
      refreshDiagnostic,
      refreshProfile,
      register,
      resetPassword,
      setDemoPlan,
      signIn,
      signOut,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth doit être utilisé dans AuthProvider.')
  }

  return context
}
