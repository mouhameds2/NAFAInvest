import { Bot, Send, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'
import { AI_EDUCATIONAL_REMINDER } from '../lib/disclaimers'

const features = [
  'Profil investisseur',
  'Scénarios éducatifs',
  'Analyse de portefeuille existant',
  'Comparaison de mécanismes financiers',
  'Explication du Private Equity',
  'Explication du Crédit Lombard',
  'Explication pédagogique des produits financiers',
  'Questionnaire débutant',
]

const questions = [
  'Comment fonctionne le Private Equity ?',
  'Comment fonctionne un Crédit Lombard ?',
  'Quelle est la différence entre action cotée et entreprise non cotée ?',
  'Quels risques comparer entre OPCVM, obligation et Private Equity ?',
]

const answers: Record<string, string> = {
  [questions[0]]: `Le Private Equity consiste à étudier des entreprises non cotées, leur valorisation, leur gouvernance, la dilution possible et les scénarios de liquidité. ${AI_EDUCATIONAL_REMINDER}`,
  [questions[1]]: `Un Crédit Lombard utilise des actifs financiers comme garantie auprès d’une banque. Les notions clés sont le collatéral, le Loan To Value, le taux, l’appel de marge et le risque de levier. ${AI_EDUCATIONAL_REMINDER}`,
  [questions[2]]: `Une action cotée se négocie sur un marché organisé, alors qu’une entreprise non cotée dépend de transactions privées, de pactes, de valorisations moins fréquentes et d’un horizon de liquidité souvent plus long. ${AI_EDUCATIONAL_REMINDER}`,
  [questions[3]]: `La comparaison peut porter sur liquidité, volatilité, horizon, transparence, gouvernance, valorisation et risque de perte. ${AI_EDUCATIONAL_REMINDER}`,
}

export function AiToolsPage() {
  const [selectedQuestion, setSelectedQuestion] = useState(questions[0])

  return (
    <>
      <PageHero
        eyebrow="Assistant IA NAFA"
        title="Un assistant pédagogique pour comprendre les mécanismes financiers."
        description="Un assistant IA encadré pour expliquer les produits, les risques et les mécanismes, avec des scénarios éducatifs. Il ne prend aucune décision à votre place."
      />

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div>
            <SectionHeader
              eyebrow="Fonctionnalités prévues"
              title="Un futur copilote financier encadré par la pédagogie."
              description="L’assistant explique le Private Equity, le Crédit Lombard, les risques et les comparaisons utiles, sans décision individualisée."
            />
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {features.map((feature) => (
                <div
                  key={feature}
                  className="rounded-lg border border-mist bg-paper p-4 text-sm font-semibold text-ink"
                >
                  {feature}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-mist bg-paper p-4 shadow-soft">
            <div className="flex items-center gap-3 border-b border-mist bg-white p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-semibold text-ink">Assistant IA NAFA</h2>
                <p className="text-sm text-graphite">Version bêta</p>
              </div>
            </div>

            <div className="space-y-4 bg-white p-4">
              <div className="max-w-[85%] rounded-lg bg-cloud p-4 text-sm leading-6 text-ink">
                Bonjour, je peux vous aider à comprendre un mécanisme, comparer des risques ou préparer une
                grille de questions pédagogiques. {AI_EDUCATIONAL_REMINDER}
              </div>
              <div className="ml-auto max-w-[85%] rounded-lg bg-ink p-4 text-sm leading-6 text-white">
                {selectedQuestion}
              </div>
              <div className="max-w-[88%] rounded-lg bg-gold/15 p-4 text-sm leading-6 text-ink">
                <span className="mb-2 flex items-center gap-2 font-semibold">
                  <Sparkles className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                  Réponse pédagogique
                </span>
                {answers[selectedQuestion]}
              </div>
            </div>

            <div className="border-t border-mist bg-white p-4">
              <div className="grid gap-2">
                {questions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => setSelectedQuestion(question)}
                    className={[
                      'focus-ring rounded-md border px-3 py-3 text-left text-sm transition',
                      selectedQuestion === question
                        ? 'border-gold bg-gold/10 text-ink'
                        : 'border-mist bg-white text-graphite hover:border-gold',
                    ].join(' ')}
                  >
                    {question}
                  </button>
                ))}
              </div>
              <form className="mt-4 flex gap-2" onSubmit={(event) => event.preventDefault()}>
                <input
                  aria-label="Message"
                  placeholder="Votre question..."
                  className="focus-ring min-w-0 flex-1 rounded-md border border-mist px-4 text-sm text-ink"
                />
                <button
                  type="submit"
                  className="focus-ring inline-flex h-11 w-11 items-center justify-center rounded-md bg-ink text-white"
                  aria-label="Envoyer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
