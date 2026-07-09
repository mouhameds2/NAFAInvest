import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  getCurrentProfile,
  registerWithEmail,
  sendPasswordReset,
  signInWithEmail,
  signOutUser,
  updateMockSubscriptionPlan,
  updatePassword,
} from '../lib/auth'
import { isSupabaseConfigured, type SubscriptionPlan, type UserProfile } from '../lib/supabase'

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
  register: (payload: RegisterPayload) => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  changePassword: (password: string) => Promise<void>
  refreshProfile: () => Promise<void>
  setDemoPlan: (plan: SubscriptionPlan) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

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

  const signIn = useCallback(async (payload: SignInPayload) => {
    setProfile(await signInWithEmail(payload))
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    setProfile(await registerWithEmail(payload))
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
      setDemoPlan,
    }),
    [changePassword, loading, profile, refreshProfile, register, resetPassword, setDemoPlan, signIn, signOut],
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
