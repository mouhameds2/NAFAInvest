import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type SubscriptionPlan = 'free' | 'starter' | 'investor' | 'premium' | 'elite' | 'founder' | 'admin'
/** Rôles de l'équipe (table user_roles), indépendants de l'abonnement. */
export type AppRole = 'admin' | 'editor' | 'moderator' | 'support'

export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'canceled' | 'demo'

export type UserProfile = {
  id: string
  email: string
  full_name: string
  phone?: string
  country?: string
  investor_level?: string
  risk_profile?: string
  subscription_plan: SubscriptionPlan
  created_at: string
  /** Rôles de l'équipe, chargés depuis user_roles (vide pour un membre). */
  roles?: AppRole[]
}

export type SubscriptionRecord = {
  id: string
  user_id: string
  plan: SubscriptionPlan
  status: SubscriptionStatus
  start_date: string
  end_date?: string
  payment_provider: 'stripe' | 'wave' | 'orange_money' | 'manual' | 'demo'
  created_at: string
}

export type InvestorDiagnosticPayload = {
  user_id: string
  starting_amount: string
  monthly_amount: string
  horizon: string
  knowledge_level: string
  risk_tolerance: string
  objective: string
  country: string
  preferred_products: string[]
  islamic_portfolio: boolean
  result_profile: 'horizon court' | 'prudent' | 'équilibré' | 'dynamique'
}

export type InvestorDiagnosticRecord = InvestorDiagnosticPayload & {
  id: string
  created_at: string
}

export type UserPortfolio = {
  id: string
  user_id: string
  name: string
  risk_level: string
  horizon: string
  created_at: string
}

export type UserPortfolioLine = {
  id: string
  portfolio_id: string
  product_name: string
  product_type: string
  market: string
  allocation_percent: number
  amount: number
  status: string
  comment?: string
}

export type AiConversation = {
  id: string
  user_id: string
  title: string
  created_at: string
}

export type AiMessage = {
  id: string
  conversation_id: string
  role: 'system' | 'user' | 'assistant'
  content: string
  created_at: string
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

const mockDiagnosticsKey = 'nafa_mock_diagnostics'

function readMockRecords<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '[]') as T[]
  } catch {
    return []
  }
}

function writeMockRecords<T>(key: string, records: T[]) {
  localStorage.setItem(key, JSON.stringify(records))
}

export async function saveInvestorDiagnostic(
  payload: InvestorDiagnosticPayload,
): Promise<InvestorDiagnosticRecord> {
  if (supabase) {
    const { data, error } = await supabase
      .from('investor_diagnostics')
      .insert({
        user_id: payload.user_id,
        starting_amount: payload.starting_amount,
        monthly_amount: payload.monthly_amount,
        horizon: payload.horizon,
        knowledge_level: payload.knowledge_level,
        risk_tolerance: payload.risk_tolerance,
        objective: payload.objective,
        country: payload.country,
        preferred_products: payload.preferred_products,
        islamic_portfolio: payload.islamic_portfolio,
        result_profile: payload.result_profile,
      })
      .select('*')
      .single()

    if (error) {
      throw new Error(error.message)
    }

    return data as InvestorDiagnosticRecord
  }

  const record: InvestorDiagnosticRecord = {
    ...payload,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  }
  const records = readMockRecords<InvestorDiagnosticRecord>(mockDiagnosticsKey)
  writeMockRecords(mockDiagnosticsKey, [record, ...records])
  return record
}

export async function getInvestorDiagnostics(userId: string): Promise<InvestorDiagnosticRecord[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('investor_diagnostics')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      throw new Error(error.message)
    }

    return (data ?? []) as InvestorDiagnosticRecord[]
  }

  return readMockRecords<InvestorDiagnosticRecord>(mockDiagnosticsKey).filter(
    (diagnostic) => diagnostic.user_id === userId,
  )
}
