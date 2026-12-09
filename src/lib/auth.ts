import { isSupabaseConfigured, supabase, type AppRole, type SubscriptionPlan, type UserProfile } from './supabase'

type AuthCredentials = {
  email: string
  password: string
}

type RegisterPayload = AuthCredentials & {
  fullName: string
  phone?: string
  country?: string
}

const mockProfileKey = 'nafa_mock_profile'

function createMockProfile(payload: RegisterPayload | { email: string }): UserProfile {
  return {
    id: crypto.randomUUID(),
    email: payload.email,
    full_name: 'fullName' in payload ? payload.fullName : 'Membre NAFA',
    phone: 'phone' in payload ? payload.phone : undefined,
    country: 'country' in payload ? payload.country : 'Sénégal',
    investor_level: 'Débutant',
    risk_profile: 'Prudent',
    subscription_plan: 'free',
    created_at: new Date().toISOString(),
  }
}

function readMockProfile(): UserProfile | null {
  try {
    const value = localStorage.getItem(mockProfileKey)
    if (!value) return null
    const profile = JSON.parse(value) as UserProfile
    // Mode démo : l'ancien plan « admin » donne le rôle admin.
    return { ...profile, roles: profile.subscription_plan === 'admin' ? ['admin'] : [] }
  } catch {
    return null
  }
}

function writeMockProfile(profile: UserProfile | null) {
  if (!profile) {
    localStorage.removeItem(mockProfileKey)
    return
  }

  localStorage.setItem(mockProfileKey, JSON.stringify(profile))
}

async function getProfileFromSupabase(userId: string, email: string): Promise<UserProfile> {
  if (!supabase) {
    throw new Error('Supabase n’est pas configuré.')
  }

  const [{ data, error }, { data: roleRows }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).single(),
    supabase.from('user_roles').select('role').eq('user_id', userId),
  ])
  const roles = (roleRows ?? []).map((row) => row.role as AppRole)

  if (!error && data) {
    return { ...(data as UserProfile), roles }
  }

  // Le profil est créé côté base par le trigger on_auth_user_created.
  // S'il n'est pas encore lisible, on affiche un profil gratuit provisoire
  // sans rien écrire : le navigateur n'a pas le droit d'insérer de profil.
  return {
    id: userId,
    email,
    full_name: email.split('@')[0],
    subscription_plan: 'free',
    created_at: new Date().toISOString(),
    roles,
  }
}

export async function getCurrentProfile(): Promise<UserProfile | null> {
  if (!isSupabaseConfigured || !supabase) {
    return readMockProfile()
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.email) {
    return null
  }

  return getProfileFromSupabase(user.id, user.email)
}

export async function signInWithEmail({ email, password }: AuthCredentials): Promise<UserProfile> {
  if (!isSupabaseConfigured || !supabase) {
    const existing = readMockProfile()
    const profile = existing?.email === email ? existing : createMockProfile({ email })
    writeMockProfile(profile)
    return profile
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    throw new Error(error.message)
  }

  if (!data.user?.email) {
    throw new Error('Utilisateur introuvable après connexion.')
  }

  return getProfileFromSupabase(data.user.id, data.user.email)
}

export async function registerWithEmail(payload: RegisterPayload): Promise<UserProfile> {
  if (!isSupabaseConfigured || !supabase) {
    const profile = createMockProfile(payload)
    writeMockProfile(profile)
    return profile
  }

  const { data, error } = await supabase.auth.signUp({
    email: payload.email,
    password: payload.password,
    options: {
      // Le lien de confirmation ramène sur le site d'où l'inscription a été faite
      // (production ou aperçu Vercel), et non sur l'adresse par défaut de Supabase.
      emailRedirectTo: `${window.location.origin}/login`,
      data: {
        full_name: payload.fullName,
        phone: payload.phone,
        country: payload.country,
      },
    },
  })

  if (error) {
    throw new Error(error.message)
  }

  if (!data.user?.email) {
    throw new Error('Inscription créée. Vérifiez votre email pour confirmer le compte.')
  }

  // Le trigger on_auth_user_created a déjà créé le profil à partir des
  // métadonnées envoyées ci-dessus (nom, téléphone, pays).
  if (data.session) {
    return getProfileFromSupabase(data.user.id, data.user.email)
  }

  return {
    id: data.user.id,
    email: data.user.email,
    full_name: payload.fullName,
    phone: payload.phone,
    country: payload.country,
    investor_level: 'Débutant',
    risk_profile: 'Prudent',
    subscription_plan: 'free',
    created_at: new Date().toISOString(),
  }
}

export async function signOutUser() {
  if (!isSupabaseConfigured || !supabase) {
    writeMockProfile(null)
    return
  }

  const { error } = await supabase.auth.signOut()
  if (error) {
    throw new Error(error.message)
  }
}

export async function sendPasswordReset(email: string) {
  if (!isSupabaseConfigured || !supabase) {
    return
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })

  if (error) {
    throw new Error(error.message)
  }
}

export async function updatePassword(password: string) {
  if (!isSupabaseConfigured || !supabase) {
    return
  }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    throw new Error(error.message)
  }
}

export async function updateMockSubscriptionPlan(plan: SubscriptionPlan): Promise<UserProfile | null> {
  const profile = readMockProfile()
  if (!profile) {
    return null
  }

  const updated = { ...profile, subscription_plan: plan }
  writeMockProfile(updated)
  return updated
}
