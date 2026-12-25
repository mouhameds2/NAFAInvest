import { AlertTriangle } from 'lucide-react'

/** Avertissement : titre non conforme à la finance islamique choisie. */
export function IslamicWarning({ reason, compact = false }: { reason: string; compact?: boolean }) {
  return (
    <div
      role="note"
      className={[
        'flex gap-2 rounded-md border border-red-200 bg-red-50 text-red-800',
        compact ? 'mt-3 p-2 text-xs' : 'p-3 text-sm',
      ].join(' ')}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
      <p>
        <strong>Attention : non conforme à la finance islamique.</strong> {reason}
      </p>
    </div>
  )
}
