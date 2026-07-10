import { Bot, MessageSquare, Send, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PremiumGate } from '../../components/PremiumGate'
import { useAuth } from '../../context/AuthContext'
import {
  createAiConversation,
  getAiConversations,
  saveAiMessage,
  sendAiMessage,
  type ChatMessage,
} from '../../lib/ai'
import { AI_EDUCATIONAL_REMINDER } from '../../lib/disclaimers'
import type { AiConversation } from '../../lib/supabase'

const examples = [
  'Comment fonctionne le Private Equity en Afrique de l’Ouest ?',
  'Comment fonctionne un Crédit Lombard ?',
  'Quels risques comparer entre Private Equity et Bourse ?',
  'Comment lire le risque d’un OPCVM ?',
]

export function AssistantAIPage() {
  const { profile } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: `Bonjour, je suis l’assistant pédagogique premium NAFA. Je peux expliquer la BRVM, les obligations UEMOA, les OPCVM, le Private Equity, le Crédit Lombard et les risques associés. ${AI_EDUCATIONAL_REMINDER}`,
    },
  ])
  const [input, setInput] = useState('')
  const [conversation, setConversation] = useState<AiConversation | null>(null)
  const [history, setHistory] = useState<AiConversation[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!profile) {
      return
    }

    void getAiConversations(profile.id)
      .then(setHistory)
      .catch(() => setHistory([]))
  }, [profile])

  const submitMessage = async (content: string) => {
    if (!content.trim() || !profile) {
      return
    }

    setError('')
    setLoading(true)
    const userMessage: ChatMessage = { role: 'user', content }
    const nextMessages = [...messages, userMessage]
    setMessages(nextMessages)
    setInput('')

    try {
      const activeConversation =
        conversation ??
        (await createAiConversation(profile.id, content.slice(0, 64) || 'Conversation NAFA IA'))
      setConversation(activeConversation)

      if (!conversation) {
        setHistory((current) => [activeConversation, ...current])
      }

      await saveAiMessage(activeConversation.id, 'user', content)
      const answer = await sendAiMessage(nextMessages)
      await saveAiMessage(activeConversation.id, 'assistant', answer)
      setMessages((current) => [...current, { role: 'assistant', content: answer }])
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Réponse IA impossible.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PremiumGate
      requiredPlan="premium"
      title="Assistant IA pédagogique réservé au plan Premium"
      description="Le plan Premium donne accès aux scénarios éducatifs avancés, aux comparaisons de mécanismes et aux conversations sauvegardées."
    >
      <div className="grid gap-6 xl:grid-cols-[0.75fr_1.25fr]">
        <aside className="rounded-lg border border-mist bg-white p-5 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-semibold text-ink">Historique IA</h1>
          <p className="mt-3 text-sm leading-6 text-graphite">
            Les conversations sont enregistrées dans Supabase si configuré, sinon en mode démo local.
          </p>
          <div className="mt-5 grid gap-2">
            {history.length > 0 ? (
              history.map((item) => (
                <div key={item.id} className="rounded-md bg-paper p-3 text-sm text-ink">
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-1 text-xs text-graphite">
                    {new Date(item.created_at).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              ))
            ) : (
              <p className="rounded-md bg-paper p-3 text-sm text-graphite">
                Aucune conversation sauvegardée.
              </p>
            )}
          </div>
        </aside>

        <section className="overflow-hidden rounded-lg border border-mist bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-mist p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-semibold text-ink">Assistant IA NAFA</h2>
              <p className="text-sm text-graphite">Mode pédagogique premium, périmètre Afrique de l’Ouest.</p>
            </div>
          </div>

          <div className="max-h-[520px] space-y-4 overflow-y-auto bg-paper p-5">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={[
                  'max-w-[88%] whitespace-pre-line rounded-lg p-4 text-sm leading-6',
                  message.role === 'user' ? 'ml-auto bg-ink text-white' : 'bg-white text-ink shadow-sm',
                ].join(' ')}
              >
                {message.role === 'assistant' ? (
                  <span className="mb-2 flex items-center gap-2 font-semibold text-gold-deep">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    NAFA IA
                  </span>
                ) : null}
                {message.content}
              </div>
            ))}
            {loading ? <p className="text-sm text-graphite">NAFA IA prépare une réponse...</p> : null}
          </div>

          <div className="border-t border-mist p-5">
            <div className="mb-4 flex flex-wrap gap-2">
              {examples.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => void submitMessage(example)}
                  className="focus-ring rounded-md border border-mist bg-white px-3 py-2 text-left text-xs font-semibold text-ink transition hover:border-gold"
                >
                  {example}
                </button>
              ))}
            </div>
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                void submitMessage(input)
              }}
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Votre question..."
                className="focus-ring min-w-0 flex-1 rounded-md border border-mist px-4 text-sm text-ink"
              />
              <button
                type="submit"
                disabled={loading}
                className="focus-ring inline-flex h-11 w-11 items-center justify-center rounded-md bg-ink text-white disabled:opacity-60"
                aria-label="Envoyer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
            {error ? <p className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
          </div>
        </section>
      </div>
    </PremiumGate>
  )
}
