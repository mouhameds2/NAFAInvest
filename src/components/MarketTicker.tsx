import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  formatChange,
  formatNumber,
  formatSessionDate,
  listMarketClosings,
  MARKET_STATUS_LABELS,
  marketStatus,
  type MarketClosing,
  type MarketStatus,
} from '../lib/marketClosings'

type TickerItem = { label: string; value: string; change: number | null }

function toItems(closing: MarketClosing): TickerItem[] {
  const items: TickerItem[] = []
  if (closing.composite !== null) {
    items.push({
      label: 'BRVM Composite',
      value: formatNumber(closing.composite),
      change: closing.composite_change,
    })
  }
  if (closing.brvm30 !== null) {
    items.push({ label: 'BRVM 30', value: formatNumber(closing.brvm30), change: closing.brvm30_change })
  }
  for (const mover of closing.movers) {
    items.push({
      label: mover.symbol,
      value: mover.price === null ? '' : `${formatNumber(mover.price)} FCFA`,
      change: mover.change,
    })
  }
  return items
}

function TickerEntry({ item }: { item: TickerItem }) {
  const Icon =
    item.change === null || item.change === 0 ? Minus : item.change > 0 ? ArrowUpRight : ArrowDownRight
  const color =
    item.change === null || item.change === 0
      ? 'text-mist'
      : item.change > 0
        ? 'text-emerald-300'
        : 'text-red-300'

  return (
    <li className="flex shrink-0 items-center gap-2 border-r border-white/15 px-5 text-sm">
      <span className="font-semibold text-white">{item.label}</span>
      {item.value ? <span className="text-mist">{item.value}</span> : null}
      {item.change !== null ? (
        <span className={['flex items-center gap-0.5 font-semibold', color].join(' ')}>
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {formatChange(item.change)}
        </span>
      ) : null}
    </li>
  )
}

const STATUS_STYLES: Record<MarketStatus, { box: string; dot: string }> = {
  ouverte: { box: 'bg-emerald-600 text-white', dot: 'bg-white animate-pulse' },
  'pre-ouverture': { box: 'bg-amber-500 text-ink', dot: 'bg-ink' },
  fermee: { box: 'bg-red-600 text-white', dot: 'bg-white/80' },
}

/** Statut de la séance BRVM, recalculé chaque minute. */
function useMarketStatus(): MarketStatus {
  const [status, setStatus] = useState<MarketStatus>(() => marketStatus())
  useEffect(() => {
    const timer = window.setInterval(() => setStatus(marketStatus()), 60_000)
    return () => window.clearInterval(timer)
  }, [])
  return status
}

/** Bande défilante : statut de la séance et clôture de la dernière séance BRVM saisie par l'équipe. */
export function MarketTicker() {
  const [closing, setClosing] = useState<MarketClosing | null>(null)
  const status = useMarketStatus()
  const statusStyle = STATUS_STYLES[status]

  useEffect(() => {
    let cancelled = false
    listMarketClosings(1)
      .then(([latest]) => {
        if (!cancelled) setClosing(latest ?? null)
      })
      .catch(() => {
        // Bande facultative : en cas d'erreur, on ne l'affiche pas.
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (!closing) return null
  const items = toItems(closing)
  if (items.length === 0) return null

  // Vitesse constante quel que soit le nombre de titres.
  const duration = `${Math.max(20, items.length * 6)}s`

  return (
    <section aria-label="Clôture de la dernière séance BRVM" className="nafa-ticker bg-midnight">
      <div className="mx-auto flex max-w-7xl items-stretch">
        <p
          className={[
            'flex shrink-0 items-center gap-2 px-3 py-2 text-xs font-semibold sm:px-4 sm:text-sm',
            statusStyle.box,
          ].join(' ')}
          title="D’après les horaires officiels de la BRVM (lundi au vendredi, 9 h 45 – 15 h 00 UTC). Les jours fériés ne sont pas pris en compte."
        >
          <span className={['h-2 w-2 rounded-full', statusStyle.dot].join(' ')} aria-hidden="true" />
          {MARKET_STATUS_LABELS[status]}
        </p>
        <p className="flex shrink-0 items-center bg-gold px-3 py-2 text-xs font-semibold text-ink sm:px-4 sm:text-sm">
          <span className="hidden sm:inline">Clôture du&nbsp;</span>
          <span className="sm:hidden">Clôt.&nbsp;</span>
          {formatSessionDate(closing.session_date).replace(/ \d{4}$/, '')}
        </p>
        <div className="relative flex-1 overflow-hidden motion-reduce:overflow-x-auto">
          <ul
            className="nafa-ticker-track flex w-max items-center py-2"
            style={{ ['--ticker-duration' as string]: duration }}
          >
            {items.map((item) => (
              <TickerEntry key={`a-${item.label}`} item={item} />
            ))}
            {/* Copie pour une boucle continue ; ignorée par les lecteurs d'écran. */}
            <li aria-hidden="true" className="contents motion-reduce:hidden">
              <ul className="flex items-center">
                {items.map((item) => (
                  <TickerEntry key={`b-${item.label}`} item={item} />
                ))}
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
