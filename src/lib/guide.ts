import { supabase } from './supabase'

export type GuideTool = 'budget' | 'per' | 'ordre' | 'patrimoine' | 'securite' | 'jours' | 'journal' | 'quiz'

export type QuizQuestion = { question: string; options: string[]; answer: number; why?: string }

export type GuideChapter = {
  position: number
  title: string
  body: string
  tool: GuideTool | null
  tool_data: string[] | QuizQuestion[] | null
}

export type GuideOrderStatus = 'en_attente' | 'payee' | 'refusee' | 'remboursee'

export type GuideOrder = {
  id: string
  user_id: string
  amount_fcfa: number
  payment_method: 'wave' | 'orange_money' | 'agregateur'
  payment_reference: string | null
  status: GuideOrderStatus
  created_at: string
}

export type GuideOrderWithBuyer = GuideOrder & { buyer: { full_name: string; email: string } | null }

const orderColumns = 'id, user_id, amount_fcfa, payment_method, payment_reference, status, created_at'

/** Chapitres que la base accepte de donner à ce membre (chapitre 1 sans achat, tout après paiement). */
export async function loadGuideChapters(): Promise<GuideChapter[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('guide_chapters')
    .select('position, title, body, tool, tool_data')
    .order('position')
  if (error) throw new Error(error.message)
  return (data ?? []) as GuideChapter[]
}

export async function getMyGuideOrder(userId: string): Promise<GuideOrder | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('guide_orders')
    .select(orderColumns)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
  if (error) throw new Error(error.message)
  return ((data ?? [])[0] as GuideOrder | undefined) ?? null
}

export async function declareGuidePayment(method: 'wave' | 'orange_money', reference: string): Promise<void> {
  if (!supabase) throw new Error('Le paiement est indisponible pour le moment.')
  const { error } = await supabase
    .from('guide_orders')
    .insert({ payment_method: method, payment_reference: reference.trim() })
  if (error) {
    throw new Error(
      /duplicate key/i.test(error.message)
        ? 'Cette référence a déjà été envoyée, ou une commande est déjà en cours.'
        : error.message,
    )
  }
}

export async function listGuideOrders(): Promise<GuideOrderWithBuyer[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('guide_orders')
    .select(`${orderColumns}, buyer:profiles!guide_orders_user_id_fkey(full_name, email)`)
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw new Error(error.message)
  return (data ?? []) as unknown as GuideOrderWithBuyer[]
}

export async function setGuideOrderStatus(id: string, status: GuideOrderStatus): Promise<void> {
  if (!supabase) return
  const { data, error } = await supabase.from('guide_orders').update({ status }).eq('id', id).select('id')
  if (error) throw new Error(error.message)
  if (!data?.length) throw new Error('Seul un administrateur peut modifier une commande.')
}
