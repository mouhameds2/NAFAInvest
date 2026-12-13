import { AlertTriangle, CheckCircle2, FlaskConical, Loader2, RefreshCw, Zap } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import {
  getAutoSyncEnabled,
  refreshDirectoryPrices,
  listSyncRuns,
  runAutoSync,
  setAutoSyncEnabled,
  SYNC_STATUS_LABELS,
  type SyncRun,
  type SyncTestResult,
} from '../../lib/autoSync'
import { toFrenchError } from '../../lib/errors'
import { formatChange, formatNumber, formatSessionDate } from '../../lib/marketClosings'

const dateTime = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' })

const statusTone: Record<SyncRun['status'], string> = {
  publie: 'text-emerald-700',
  ignore: 'text-graphite',
  erreur: 'text-red-700',
  desactive: 'text-graphite',
  test: 'text-ink',
}

/**
 * Récupération automatique de la clôture sur brvm.org.
 * Admin : interrupteur, test sans publication. Éditeur : journal et alertes.
 */
export function AutoSyncPanel({ isAdmin }: { isAdmin: boolean }) {
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [runs, setRuns] = useState<SyncRun[]>([])
  const [busy, setBusy] = useState<'toggle' | 'test' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [test, setTest] = useState<SyncTestResult | null>(null)

  const refresh = useCallback(async () => {
    try {
      const [setting, latestRuns] = await Promise.all([
        isAdmin ? getAutoSyncEnabled() : Promise.resolve(null),
        listSyncRuns(),
      ])
      setEnabled(setting)
      setRuns(latestRuns)
    } catch (caught) {
      setError(toFrenchError(caught))
    }
  }, [isAdmin])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const toggle = async () => {
    if (enabled === null) return
    if (
      !enabled &&
      !window.confirm(
        'Activer la récupération automatique ? Les données viendront de brvm.org : vérifie que tu as l’accord de la BRVM pour les rediffuser.',
      )
    ) {
      return
    }
    setBusy('toggle')
    setError(null)
    try {
      await setAutoSyncEnabled(!enabled)
      setEnabled(!enabled)
      // Met à jour (ou retire) tout de suite les cours de l'annuaire « Marchés ».
      await refreshDirectoryPrices().catch(() => undefined)
    } catch (caught) {
      setError(toFrenchError(caught))
    } finally {
      setBusy(null)
    }
  }

  const dryRun = async () => {
    setBusy('test')
    setError(null)
    setTest(null)
    try {
      setTest(await runAutoSync(true))
    } catch (caught) {
      setError(toFrenchError(caught))
    } finally {
      setBusy(null)
      void refresh()
    }
  }

  const lastRun = runs[0]
  const failing = lastRun?.status === 'erreur'

  return (
    <div className="mt-6 rounded-lg border border-mist bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold text-ink">
            <Zap className="h-4 w-4 text-gold-deep" aria-hidden="true" />
            Récupération automatique de la clôture
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-graphite">
            Chaque jour ouvré à 15 h 20, 17 h 20 et 22 h 50 (heure d’Abidjan), la clôture publiée sur brvm.org
            peut être reprise automatiquement. Une clôture saisie par l’équipe n’est jamais écrasée. Le même
            réglage affiche aussi le cours de chaque société dans l’annuaire « Marchés ».
          </p>
        </div>
        {isAdmin && enabled !== null ? (
          <button
            type="button"
            onClick={toggle}
            disabled={busy !== null}
            role="switch"
            aria-checked={enabled}
            className={`focus-ring inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              enabled ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-mist text-ink hover:bg-gold/30'
            } disabled:opacity-60`}
          >
            {busy === 'toggle' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {enabled ? 'Activée' : 'Désactivée'}
          </button>
        ) : null}
      </div>

      {isAdmin && enabled === false ? (
        <p className="mt-3 rounded-md bg-gold/10 p-3 text-sm text-ink">
          Désactivée : rien n’est publié automatiquement. À activer une fois l’accord de rediffusion obtenu
          auprès de la BRVM.
        </p>
      ) : null}

      {failing ? (
        <p className="mt-3 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
          <span>
            La dernière récupération a échoué ({lastRun.message}). Saisis la clôture à la main ci-dessous.
          </span>
        </p>
      ) : null}

      {isAdmin ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={dryRun}
            disabled={busy !== null}
            className="inline-flex items-center gap-2 rounded-md border border-mist px-3 py-2 text-sm font-medium text-ink hover:border-gold disabled:opacity-60"
          >
            {busy === 'test' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
            )}
            Tester la lecture (sans publier)
          </button>
          <button
            type="button"
            onClick={() => void refresh()}
            className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-graphite hover:text-ink"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Actualiser
          </button>
        </div>
      ) : null}

      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}

      {test?.parsed ? (
        <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-ink">
          <p className="flex items-center gap-2 font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Lecture réussie : séance du {formatSessionDate(test.parsed.sessionDate)} (rien n’a été publié)
          </p>
          <p className="mt-2">
            BRVM Composite {formatNumber(test.parsed.composite)} ({formatChange(test.parsed.compositeChange)})
            {test.parsed.brvm30 !== null
              ? ` · BRVM 30 ${formatNumber(test.parsed.brvm30)} (${formatChange(test.parsed.brvm30Change)})`
              : ''}
            {test.parsed.brvmPres !== null
              ? ` · BRVM Prestige ${formatNumber(test.parsed.brvmPres)} (${formatChange(test.parsed.brvmPresChange)})`
              : ''}
          </p>
          <p className="mt-1 text-graphite">
            {test.parsed.movers.map((mover) => `${mover.symbol} ${formatChange(mover.change)}`).join(' · ')}
          </p>
        </div>
      ) : null}

      {runs.length ? (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-graphite">Dernières exécutions</p>
          <ul className="mt-2 space-y-1 text-sm">
            {runs.map((run) => (
              <li key={run.id} className="flex flex-wrap gap-x-2">
                <span className="text-graphite">{dateTime.format(new Date(run.ran_at))}</span>
                <span className={`font-medium ${statusTone[run.status]}`}>
                  {SYNC_STATUS_LABELS[run.status]}
                </span>
                {run.message ? <span className="text-graphite">— {run.message}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
