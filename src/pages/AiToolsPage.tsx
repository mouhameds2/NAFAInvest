import { Bot, Send, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'

const features = [
  'Profil investisseur',
  'Simulation d’investissement',
  'Analyse de portefeuille existant',
  'Proposition de diversification',
  'Explication pédagogique des produits financiers',
  'Questionnaire débutant',
]

const questions = [
  'Je veux commencer avec 50 000 FCFA, que dois-je comprendre d’abord ?',
  'Quelle est la différence entre action et obligation ?',
  'Comment diversifier un portefeuille BRVM ?',
  'J’ai Sonatel, Orange CI et Total Sénégal, comment analyser mon portefeuille ?',
]

const answers: Record<string, string> = {
  [questions[0]]:
    'Commencez par distinguer objectif, horizon, liquidité et risque. Avec 50 000 FCFA, l’apprentissage, la diversification progressive et les frais comptent plus que la recherche du rendement immédiat.',
  [questions[1]]:
    'Une action représente une part de propriété dans une entreprise. Une obligation représente une dette : l’émetteur emprunte et verse un coupon selon des conditions définies.',
  [questions[2]]:
    'Diversifier un portefeuille BRVM consiste à répartir les lignes par secteur, liquidité, profil de rendement, horizon et sensibilité aux cycles économiques.',
  [questions[3]]:
    'L’analyse commence par la pondération de chaque ligne, la corrélation sectorielle, le rendement dividende, la liquidité, la valorisation et le risque spécifique de chaque entreprise.',
}

export function AiToolsPage() {
  const [selectedQuestion, setSelectedQuestion] = useState(questions[0])

  return (
    <>
      <PageHero
        eyebrow="Assistant IA NAFA"
        title="Un assistant pédagogique pour clarifier les décisions avant d’investir."
        description="La V1 propose une interface de chat factice avec exemples de questions, prête à être connectée à un assistant IA, un profil investisseur et des données de portefeuille."
      />

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div>
            <SectionHeader
              eyebrow="Fonctionnalités prévues"
              title="Un futur copilote financier encadré par la pédagogie."
              description="L’assistant doit expliquer, simuler et aider à structurer les questions, sans se substituer à un conseil personnalisé."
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
                <p className="text-sm text-graphite">Prototype V1</p>
              </div>
            </div>

            <div className="space-y-4 bg-white p-4">
              <div className="max-w-[85%] rounded-lg bg-cloud p-4 text-sm leading-6 text-ink">
                Bonjour, je peux vous aider à comprendre un produit, comparer des options ou préparer votre
                profil investisseur.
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
