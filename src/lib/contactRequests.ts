import { isSupabaseConfigured, supabase } from './supabase'

export type ContactProfile = 'débutant' | 'investisseur' | 'expert' | 'diaspora' | 'entreprise'

export type ContactRequestInput = {
  full_name: string
  email: string
  phone?: string
  country?: string
  profile: ContactProfile
  message?: string
}

export type ContactRequest = ContactRequestInput & {
  id: string
  status: 'nouveau' | 'traité'
  created_at: string
}

/** Enregistre une demande de contact (visiteur ou membre). */
export async function sendContactRequest(input: ContactRequestInput): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Le formulaire est indisponible pour le moment. Écrivez-nous par e-mail ou WhatsApp.')
  }
  // Pas de .select() : un visiteur peut envoyer une demande mais pas la relire.
  const { error } = await supabase.from('contact_requests').insert({
    full_name: input.full_name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || null,
    country: input.country?.trim() || null,
    profile: input.profile,
    message: input.message?.trim() || null,
  })
  if (error) throw new Error(error.message)
}

/** Dernières demandes (admin et support uniquement, filtré par la base). */
export async function listContactRequests(): Promise<ContactRequest[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('contact_requests')
    .select('id, full_name, email, phone, country, profile, message, status, created_at')
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw new Error(error.message)
  return (data ?? []) as ContactRequest[]
}

export async function setContactRequestStatus(id: string, status: ContactRequest['status']): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.from('contact_requests').update({ status }).eq('id', id)
  if (error) throw new Error(error.message)
}
