import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { DiagnosticForm } from '../../components/diagnostic/DiagnosticForm'
import { DiagnosticResultCard } from '../../components/diagnostic/DiagnosticResultCard'
import { SaveDiagnosticFooter } from '../../components/diagnostic/SaveDiagnosticFooter'
import { useAuth } from '../../context/AuthContext'
import { computeDiagnostic, type DiagnosticAnswers, type DiagnosticResult } from '../../lib/diagnostic'
import { getLatestAnswers, saveDiagnostic } from '../../lib/diagnosticStore'
import { toFrenchError } from '../../lib/errors'

export function DiagnosticPage() {
  const { profile, refreshProfile } = useAuth()
  const [initialAnswers, setInitialAnswers] = useState<DiagnosticAnswers | null | undefined>(undefined)
  const [result, setResult] = useState<DiagnosticResult | null>(null)
  const [answers, setAnswers] = useState<DiagnosticAnswers | null>(null)
  // Le résultat affiché au chargement est celui du dernier diagnostic déjà enregistré.
  const [isStoredResult, setIsStoredResult] = useState(false)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Pré-remplit avec le dernier diagnostic enregistré.
  useEffect(() => {
    if (!profile?.id) return
    let cancelled = false
    getLatestAnswers(profile.id)
      .then((answers) => {
        if (cancelled) return
        setInitialAnswers(answers)
        if (answers) {
          setResult(computeDiagnostic(answers))
          setIsStoredResult(true)
        }
      })
      .catch(() => {
        if (!cancelled) setInitialAnswers(null)
      })
    return () => {
      cancelled = true
    }
  }, [profile?.id])

  const handleSubmit = (submitted: DiagnosticAnswers) => {
    setError('')
    setSaved(false)
    setIsStoredResult(false)
    setAnswers(submitted)
    setResult(computeDiagnostic(submitted))
  }

  const handleSave = async () => {
    if (!profile || !answers) return
    setError('')
    setBusy(true)
    try {
      await saveDiagnostic(profile.id, answers)
      setSaved(true)
      await refreshProfile()
    } catch (caughtError) {
      setError(
        toFrenchError(caughtError, 'Le diagnostic n’a pas pu être enregistré. Réessayez dans un instant.'),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
      <div>
        <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase text-gold-deep">Diagnostic investisseur</p>
          <h1 className="mt-3 text-3xl font-semibold text-ink">
            {initialAnswers ? 'Mettre à jour mon profil investisseur.' : 'Définir mon profil investisseur.'}
          </h1>
          <p className="mt-4 text-sm leading-6 text-graphite">
            Refaites le diagnostic dès que votre situation change : montant, horizon ou objectif. Votre profil
            et vos recommandations de lecture sont mis à jour.
          </p>
        </div>

        <div className="mt-6">
          {initialAnswers === undefined ? (
            <p className="flex items-center gap-2 rounded-lg border border-mist bg-white p-6 text-sm text-graphite">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Chargement de votre dernier diagnostic…
            </p>
          ) : (
            <DiagnosticForm
              initialAnswers={initialAnswers ?? undefined}
              submitLabel="Afficher mon résultat"
              onSubmit={handleSubmit}
              onChange={() => {
                setSaved(false)
                setIsStoredResult(false)
                setAnswers(null)
                setResult(null)
              }}
            />
          )}
        </div>
      </div>

      <aside>
        {result ? (
          <DiagnosticResultCard
            result={result}
            footer={
              isStoredResult ? (
                <p className="mt-6 rounded-lg border border-gold/40 bg-white/10 p-4 text-sm text-mist">
                  Résultat de votre dernier diagnostic enregistré.
                </p>
              ) : answers ? (
                <SaveDiagnosticFooter
                  saved={saved}
                  busy={busy}
                  error={error}
                  onSave={() => void handleSave()}
                />
              ) : null
            }
          />
        ) : (
          <div className="rounded-lg border border-mist bg-white p-6 text-sm leading-6 text-graphite shadow-sm">
            Votre résultat s’affichera ici. Vous pourrez ensuite l’enregistrer.
          </div>
        )}
      </aside>
    </div>
  )
}
