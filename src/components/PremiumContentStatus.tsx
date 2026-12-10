import { Info, Loader2 } from 'lucide-react'
import type { PremiumContentState } from '../lib/premiumContent'

type PremiumContentStatusProps = {
  state: Exclude<PremiumContentState<unknown>, { status: 'ready' }>
}

/** Affiche le chargement, l'absence d'accès ou l'indisponibilité d'un contenu premium. */
export function PremiumContentStatus({ state }: PremiumContentStatusProps) {
  if (state.status === 'loading') {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-mist bg-white p-5 text-sm text-graphite shadow-sm">
        <Loader2 className="h-5 w-5 animate-spin text-gold-deep" aria-hidden="true" />
        Chargement du contenu…
      </div>
    )
  }

  const message =
    state.status === 'locked'
      ? 'Ce contenu n’est pas inclus dans votre plan actuel.'
      : state.message

  return (
    <div className="flex gap-3 rounded-lg border border-gold/40 bg-gold/10 p-5 text-sm leading-6 text-ink">
      <Info className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}
