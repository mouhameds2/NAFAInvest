import { AlertTriangle, CheckCircle2, GraduationCap, PieChart } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { DiagnosticResult } from '../../lib/diagnostic'
import { GLOBAL_EDUCATIONAL_DISCLAIMER } from '../../lib/disclaimers'

type DiagnosticResultCardProps = {
  result: DiagnosticResult
  /** Zone d'action sous le résultat (inscription, confirmation d'enregistrement…). */
  footer?: ReactNode
}

/** Résultat pédagogique du diagnostic investisseur. */
export function DiagnosticResultCard({ result, footer }: DiagnosticResultCardProps) {
  return (
    <div className="rounded-lg border border-gold bg-ink p-6 text-white shadow-soft" aria-live="polite">
      <p className="inline-flex items-center gap-2 rounded-md bg-gold px-3 py-1 text-sm font-semibold text-ink">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        {result.label}
      </p>
      <h2 className="mt-5 text-2xl font-semibold">Votre point de départ</h2>
      <p className="mt-3 text-sm font-semibold leading-6 text-white">{result.intro}</p>
      <p className="mt-2 text-sm leading-6 text-mist">{result.summary}</p>

      {result.warnings.length > 0 ? (
        <ul className="mt-5 space-y-2">
          {result.warnings.map((warning) => (
            <li key={warning} className="flex gap-2 rounded-md bg-gold/15 p-3 text-sm leading-6 text-white">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-none text-gold" aria-hidden="true" />
              {warning}
            </li>
          ))}
        </ul>
      ) : null}

      {result.portfolio ? (
        <div className="mt-5 rounded-md bg-white/10 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-gold">
            <PieChart className="h-4 w-4" aria-hidden="true" />
            Portefeuille modèle à étudier
          </p>
          <p className="mt-2 text-lg font-semibold">{result.portfolio}</p>
          {result.secondaryPortfolio ? (
            <p className="mt-1 text-sm text-mist">À comparer avec : {result.secondaryPortfolio}</p>
          ) : null}
          <Link
            to="/portefeuilles"
            className="focus-ring mt-3 inline-block rounded text-sm font-semibold text-gold hover:text-white"
          >
            Voir les portefeuilles modèles →
          </Link>
        </div>
      ) : null}

      <div className="mt-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-gold">
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          Modules à suivre en priorité
        </p>
        <ul className="mt-3 space-y-2 text-sm text-mist">
          {result.modules.map((module) => (
            <li key={module} className="rounded-md bg-white/10 px-3 py-2">
              {module}
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-5 text-xs leading-5 text-mist">{GLOBAL_EDUCATIONAL_DISCLAIMER}</p>

      {footer}
    </div>
  )
}
