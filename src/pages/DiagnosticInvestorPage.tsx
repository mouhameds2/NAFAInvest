import { ArrowRight, ClipboardCheck, Loader2, Pencil } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DiagnosticForm } from '../components/diagnostic/DiagnosticForm'
import { DiagnosticResultCard } from '../components/diagnostic/DiagnosticResultCard'
import { SaveDiagnosticFooter } from '../components/diagnostic/SaveDiagnosticFooter'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'
import { useAuth } from '../context/AuthContext'
import {
  computeDiagnostic,
  storePendingDiagnostic,
  type DiagnosticAnswers,
  type DiagnosticResult,
} from '../lib/diagnostic'
import { saveDiagnostic } from '../lib/diagnosticStore'
import { toFrenchError } from '../lib/errors'

// Récapitulatif des réponses enregistrées.
const ANSWER_LABELS: [keyof DiagnosticAnswers, string][] = [
  ['startingAmount', 'Montant de départ'],
  ['monthlyAmount', 'Versement mensuel'],
  ['horizon', 'Horizon'],
  ['knowledgeLevel', 'Connaissance des marchés'],
  ['riskTolerance', 'Baisse supportable'],
  ['objective', 'Objectif principal'],
  ['country', 'Pays de résidence'],
]

export function DiagnosticInvestorPage() {
  const { profile, refreshProfile, latestDiagnostic } = useAuth()
  // Membre avec un diagnostic enregistré : on montre son résultat ; le questionnaire
  // ne s'ouvre que s'il choisit de le modifier.
  const [editing, setEditing] = useState(false)
  const [result, setResult] = useState<DiagnosticResult | null>(null)
  const [answers, setAnswers] = useState<DiagnosticAnswers | null>(null)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const resultRef = useRef<HTMLDivElement>(null)

  const showResult = (next: DiagnosticResult) => {
    setResult(next)
    // Sur mobile, le résultat est sous le formulaire : on l'amène à l'écran.
    window.requestAnimationFrame(() =>
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    )
  }

  // Afficher le résultat ne l'enregistre pas : l'enregistrement est un geste séparé,
  // pour ne pas créer un diagnostic à chaque essai.
  const handleSubmit = (submitted: DiagnosticAnswers) => {
    setError('')
    setSaved(false)
    setAnswers(submitted)
    if (!profile) {
      // Pas encore de compte : les réponses sont gardées et enregistrées après l'inscription.
      storePendingDiagnostic(submitted)
    }
    showResult(computeDiagnostic(submitted))
  }

  const handleSave = async () => {
    if (!profile || !answers) return
    setError('')
    setBusy(true)
    try {
      await saveDiagnostic(profile.id, answers)
      setSaved(true)
      await refreshProfile()
      setEditing(false)
      setResult(null)
    } catch (caughtError) {
      setError(
        toFrenchError(caughtError, 'Le diagnostic n’a pas pu être enregistré. Réessayez dans un instant.'),
      )
    } finally {
      setBusy(false)
    }
  }

  if (profile && latestDiagnostic === undefined) {
    return (
      <p className="flex items-center justify-center gap-2 px-4 py-24 text-sm text-graphite">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Chargement de votre profil investisseur…
      </p>
    )
  }

  if (profile && latestDiagnostic && !editing) {
    const stored = computeDiagnostic(latestDiagnostic)
    return (
      <>
        <PageHero
          eyebrow="Diagnostic investisseur"
          title="Votre profil investisseur."
          description="Voici le résultat de votre dernier diagnostic. Refaites-le dès que votre situation change : montant, horizon ou objectif."
        />
        <section className="bg-paper">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_0.75fr] lg:px-8">
            <div>
              <SectionHeader
                eyebrow="Vos réponses"
                title="Ce que vous nous avez indiqué"
                description="Votre profil, le portefeuille modèle et les modules prioritaires découlent de ces réponses."
              />
              {saved ? (
                <p className="mt-6 rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm font-semibold text-ink">
                  Diagnostic enregistré. Votre profil a été mis à jour.
                </p>
              ) : null}
              <dl className="mt-6 divide-y divide-mist rounded-lg border border-mist bg-white shadow-sm">
                {ANSWER_LABELS.map(([key, label]) => (
                  <div key={key} className="flex flex-wrap justify-between gap-2 px-5 py-3 text-sm">
                    <dt className="text-graphite">{label}</dt>
                    <dd className="font-semibold text-ink">{String(latestDiagnostic[key] || '—')}</dd>
                  </div>
                ))}
                {latestDiagnostic.products.length ? (
                  <div className="flex flex-wrap justify-between gap-2 px-5 py-3 text-sm">
                    <dt className="text-graphite">Produits qui vous intéressent</dt>
                    <dd className="font-semibold text-ink">{latestDiagnostic.products.join(', ')}</dd>
                  </div>
                ) : null}
              </dl>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(true)
                    setSaved(false)
                    setResult(null)
                  }}
                  className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-md bg-ink px-6 font-semibold text-white transition hover:bg-midnight"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Modifier mon diagnostic
                </button>
                <Link
                  to="/dashboard"
                  className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-md border border-mist bg-white px-6 font-semibold text-ink transition hover:border-gold"
                >
                  Aller à mon espace
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <aside className="space-y-5">
              <DiagnosticResultCard result={stored} />
            </aside>
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      <PageHero
        eyebrow="Diagnostic investisseur"
        title="Identifier un profil de départ avant de choisir un parcours."
        description="Sept questions, trois minutes : vous obtenez un profil, un portefeuille modèle à étudier et les modules à suivre en priorité. Sans engagement et sans conseil personnalisé."
      />

      <section className="bg-paper">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_0.75fr] lg:px-8">
          <div>
            <SectionHeader
              eyebrow="Questionnaire"
              title="Votre situation d’investissement"
              description="Vos réponses servent uniquement à vous orienter vers un profil et des contenus pédagogiques. Ce n’est pas un conseil en investissement."
            />
            <div className="mt-6">
              {editing ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false)
                    setResult(null)
                  }}
                  className="focus-ring mb-4 text-sm font-semibold text-gold-deep hover:text-ink"
                >
                  ← Revenir à mon profil sans modifier
                </button>
              ) : null}
              <DiagnosticForm
                initialAnswers={editing && latestDiagnostic ? latestDiagnostic : undefined}
                submitLabel="Afficher mon résultat"
                onSubmit={handleSubmit}
                onChange={() => {
                  setResult(null)
                  setSaved(false)
                }}
              />
            </div>
          </div>

          <aside ref={resultRef} className="scroll-mt-24 space-y-5">
            {result ? (
              <DiagnosticResultCard
                result={result}
                footer={
                  profile ? (
                    <SaveDiagnosticFooter
                      saved={saved}
                      busy={busy}
                      error={error}
                      onSave={() => void handleSave()}
                    />
                  ) : (
                    <div className="mt-6 rounded-lg border border-gold/40 bg-white/10 p-4">
                      <p className="text-sm leading-6 text-mist">
                        Créez un compte : ce diagnostic sera enregistré automatiquement et vous retrouverez
                        vos modules et votre portefeuille modèle dans votre espace membre.
                      </p>
                      <Link
                        to="/register"
                        className="focus-ring mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-gold px-4 text-sm font-semibold text-ink transition hover:bg-white"
                      >
                        Créer mon compte et enregistrer ce diagnostic
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <p className="mt-3 text-center text-sm text-mist">
                        Déjà membre ?{' '}
                        <Link to="/login" className="font-semibold text-gold hover:text-white">
                          Se connecter
                        </Link>
                      </p>
                    </div>
                  )
                }
              />
            ) : (
              <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-gold/15 text-gold-deep">
                  <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-2xl font-semibold text-ink">Votre résultat</h2>
                <p className="mt-3 text-sm leading-6 text-graphite">
                  Répondez à toutes les questions : votre profil, un portefeuille modèle à étudier et vos
                  modules prioritaires s’afficheront ici. Les réponses contradictoires sont signalées.
                </p>
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  )
}
