import { supabase, type AiConversation, type AiMessage } from './supabase'
import { AI_EDUCATIONAL_REMINDER } from './disclaimers'

export const NAFA_AI_SYSTEM_PROMPT =
  'Tu es l’assistant pédagogique premium de NAFA Invest. Tu expliques les marchés financiers d’Afrique de l’Ouest avec clarté, prudence et pédagogie. Tu peux expliquer le Private Equity, le Crédit Lombard, les risques, les scénarios éducatifs et les comparaisons entre mécanismes financiers. Tu ne recommandes jamais un produit précis, un montant à investir ou une stratégie patrimoniale individualisée. Tu fournis des explications éducatives, des scénarios et des points de vigilance. Avant de répondre à une demande d’investissement, vérifie au minimum le montant, l’horizon, la tolérance au risque et l’objectif. Si ces informations manquent, pose au moins trois questions de clarification avant toute réponse. Ajoute systématiquement : "Cette réponse est fournie à des fins éducatives et informatives uniquement."'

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
  const userContext = messages
    .filter((message) => message.role === 'user')
    .map((message) => message.content)
    .join(' ')

  const missingContext = missingInvestmentContext(userContext)

  if (isInvestmentRequest(lastUserMessage) && missingContext.length > 0) {
    const clarificationQuestions = buildInvestmentClarificationQuestions(userContext)
    return withEducationalReminder(
      [
        'Avant de parler d’investissement, j’ai besoin de clarifier votre situation.',
        '',
        'Merci de préciser ou confirmer au moins ces éléments :',
        ...clarificationQuestions.map((question) => `- ${question}`),
        '',
        'Avec ces réponses, je pourrai expliquer les scénarios possibles, les points de vigilance et les notions à comprendre.',
      ].join('\n'),
    )
  }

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
    return withEducationalReminder(
      enforceAiBoundaries(
        payload.answer ?? payload.content ?? 'Réponse IA reçue, mais sans contenu exploitable.',
      ),
    )
  }

  return withEducationalReminder(buildMockAiResponse(lastUserMessage))
}

function isInvestmentRequest(message: string) {
  const normalized = message.toLowerCase()
  return [
    'investir',
    'acheter',
    'vendre',
    'portefeuille',
    'allocation',
    'placer',
    'action',
    'obligation',
    'opcv',
    'brvm',
    'dividende',
    'rendement',
  ].some((keyword) => normalized.includes(keyword))
}

function buildMockAiResponse(message: string) {
  const normalized = message.toLowerCase()

  if (normalized.includes('private equity') || normalized.includes('non cot')) {
    return 'Mode mock NAFA IA : le Private Equity consiste à financer ou accompagner des entreprises non cotées. L’analyse pédagogique porte sur la valorisation, la dilution, la gouvernance, la due diligence, l’horizon de liquidité et les scénarios de sortie.'
  }

  if (
    normalized.includes('lombard') ||
    normalized.includes('collatéral') ||
    normalized.includes('nantissement')
  ) {
    return 'Mode mock NAFA IA : le Crédit Lombard repose sur l’utilisation d’actifs financiers comme garantie auprès d’une banque. Les notions clés sont le collatéral, le Loan To Value, l’appel de marge, le coût du financement et le risque de levier.'
  }

  return `Mode mock NAFA IA : votre question porte sur "${message}". Sur les marchés BRVM/UEMOA, comparez toujours rendement, risque, liquidité, horizon, diversification et cohérence avec votre profil avant toute décision. Je peux vous aider à structurer une grille de lecture, un scénario pédagogique ou une liste de points de vigilance.`
}

function enforceAiBoundaries(answer: string) {
  const normalized = answer.toLowerCase()
  const forbiddenSignals = [
    'je vous recommande d’investir',
    "je recommande d'investir",
    'vous devriez investir',
    'montant à investir',
    'conseil patrimonial personnalisé',
  ]

  if (forbiddenSignals.some((signal) => normalized.includes(signal))) {
    return 'Je ne peux pas formuler une instruction individualisée. Je peux en revanche expliquer le mécanisme, les risques, les critères d’analyse et plusieurs scénarios éducatifs à comparer.'
  }

  return answer
}

function buildInvestmentClarificationQuestions(context: string) {
  const dimensions = investmentContextDimensions(context)
  const missingQuestions = dimensions
    .filter((dimension) => !dimension.hasValue)
    .map((dimension) => dimension.question)
  const confirmationQuestions = dimensions
    .filter((dimension) => dimension.hasValue)
    .map((dimension) => dimension.confirmation)

  return [...missingQuestions, ...confirmationQuestions].slice(0, Math.max(3, missingQuestions.length))
}

function missingInvestmentContext(context: string) {
  return investmentContextDimensions(context)
    .filter((dimension) => !dimension.hasValue)
    .map((dimension) => dimension.question)
}

function investmentContextDimensions(context: string) {
  const normalized = context.toLowerCase()
  const hasAmount = /\d/.test(normalized) || normalized.includes('fcfa') || normalized.includes('€')
  const hasHorizon =
    normalized.includes('mois') ||
    normalized.includes('an') ||
    normalized.includes('court terme') ||
    normalized.includes('long terme')
  const hasRisk =
    normalized.includes('risque') ||
    normalized.includes('prudent') ||
    normalized.includes('équilibré') ||
    normalized.includes('equilibre') ||
    normalized.includes('dynamique')
  const hasObjective =
    normalized.includes('objectif') ||
    normalized.includes('revenu') ||
    normalized.includes('dividende') ||
    normalized.includes('croissance') ||
    normalized.includes('capital') ||
    normalized.includes('projet')

  return [
    {
      hasValue: hasAmount,
      question: 'Quel montant souhaitez-vous investir ou analyser ?',
      confirmation: 'Confirmez-vous le montant que vous souhaitez investir ou analyser ?',
    },
    {
      hasValue: hasHorizon,
      question: 'Quel est votre horizon d’investissement : quelques mois, 1 à 3 ans, 3 à 5 ans ou plus ?',
      confirmation: 'Confirmez-vous votre horizon d’investissement ?',
    },
    {
      hasValue: hasRisk,
      question: 'Quelle est votre tolérance au risque : faible, modérée ou élevée ?',
      confirmation: 'Confirmez-vous votre tolérance au risque ?',
    },
    {
      hasValue: hasObjective,
      question:
        'Quel est votre objectif principal : préserver le capital, obtenir des revenus, faire croître le capital ou préparer un projet ?',
      confirmation: 'Confirmez-vous votre objectif principal ?',
    },
  ]
}

function withEducationalReminder(answer: string) {
  const trimmedAnswer = answer.trim()

  if (trimmedAnswer.includes(AI_EDUCATIONAL_REMINDER)) {
    return trimmedAnswer
  }

  return `${trimmedAnswer}\n\n${AI_EDUCATIONAL_REMINDER}`
}
