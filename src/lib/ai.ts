import { supabase, type AiConversation, type AiMessage } from './supabase'

export const NAFA_AI_SYSTEM_PROMPT =
  'Tu es l’assistant pédagogique de NAFA Invest. Tu expliques les marchés financiers d’Afrique de l’Ouest avec clarté, prudence et pédagogie. Tu ne donnes pas de conseil personnalisé réglementé. Tu fournis des explications éducatives, des scénarios et des points de vigilance.'

export type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

const conversationsKey = 'nafa_mock_ai_conversations'
const messagesKey = 'nafa_mock_ai_messages'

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

export async function createAiConversation(userId: string, title: string): Promise<AiConversation> {
  if (supabase) {
    const { data, error } = await supabase
      .from('ai_conversations')
      .insert({ user_id: userId, title })
      .select('*')
      .single()

    if (error) {
      throw new Error(error.message)
    }

    return data as AiConversation
  }

  const conversation: AiConversation = {
    id: crypto.randomUUID(),
    user_id: userId,
    title,
    created_at: new Date().toISOString(),
  }
  writeMockRecords(conversationsKey, [conversation, ...readMockRecords<AiConversation>(conversationsKey)])
  return conversation
}

export async function saveAiMessage(
  conversationId: string,
  role: AiMessage['role'],
  content: string,
): Promise<AiMessage> {
  if (supabase) {
    const { data, error } = await supabase
      .from('ai_messages')
      .insert({ conversation_id: conversationId, role, content })
      .select('*')
      .single()

    if (error) {
      throw new Error(error.message)
    }

    return data as AiMessage
  }

  const message: AiMessage = {
    id: crypto.randomUUID(),
    conversation_id: conversationId,
    role,
    content,
    created_at: new Date().toISOString(),
  }
  writeMockRecords(messagesKey, [...readMockRecords<AiMessage>(messagesKey), message])
  return message
}

export async function getAiConversations(userId: string): Promise<AiConversation[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('ai_conversations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      throw new Error(error.message)
    }

    return (data ?? []) as AiConversation[]
  }

  return readMockRecords<AiConversation>(conversationsKey).filter(
    (conversation) => conversation.user_id === userId,
  )
}

export async function sendAiMessage(messages: ChatMessage[]): Promise<string> {
  const endpoint = import.meta.env.VITE_AI_API_ENDPOINT
  const lastUserMessage = [...messages].reverse().find((message) => message.role === 'user')?.content ?? ''

  if (endpoint) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system: NAFA_AI_SYSTEM_PROMPT,
        messages,
      }),
    })

    if (!response.ok) {
      throw new Error('L’endpoint IA a retourné une erreur.')
    }

    const payload = (await response.json()) as { answer?: string; content?: string }
    return payload.answer ?? payload.content ?? 'Réponse IA reçue, mais sans contenu exploitable.'
  }

  return `Mode mock NAFA IA : votre question porte sur "${lastUserMessage}". Pour avancer prudemment, commencez par clarifier l’objectif, l’horizon, la liquidité nécessaire et le niveau de risque accepté. Sur les marchés BRVM/UEMOA, comparez toujours rendement, risque, liquidité et diversification avant toute décision.`
}
