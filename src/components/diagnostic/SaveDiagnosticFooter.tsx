import { CheckCircle2, Loader2, Save } from 'lucide-react'

type SaveDiagnosticFooterProps = {
  saved: boolean
  busy: boolean
  error: string
  onSave: () => void
}

/** Enregistrement du diagnostic pour un membre connecté. */
export function SaveDiagnosticFooter({ saved, busy, error, onSave }: SaveDiagnosticFooterProps) {
  if (saved) {
    return (
      <p className="mt-6 flex items-center gap-2 rounded-lg border border-gold/40 bg-white/10 p-4 text-sm text-white">
        <CheckCircle2 className="h-4 w-4 flex-none text-gold" aria-hidden="true" />
        Diagnostic enregistré. Votre profil a été mis à jour.
      </p>
    )
  }

  return (
    <div className="mt-6 rounded-lg border border-gold/40 bg-white/10 p-4">
      <p className="text-sm leading-6 text-mist">
        Ce résultat vous correspond ? Enregistrez-le pour mettre à jour votre profil et retrouver vos modules
        dans votre espace membre.
      </p>
      {error ? (
        <p role="alert" className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <button
        type="button"
        onClick={onSave}
        disabled={busy}
        className="focus-ring mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-gold px-4 text-sm font-semibold text-ink transition hover:bg-white disabled:opacity-60"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Save className="h-4 w-4" aria-hidden="true" />
        )}
        Enregistrer ce diagnostic
      </button>
    </div>
  )
}
