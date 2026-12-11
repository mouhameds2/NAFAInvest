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

type TickerItem = { label: string; value: string; change: number | null; isIndex?: boolean }

function toItems(closing: MarketClosing): TickerItem[] {
  const items: TickerItem[] = []
  if (closing.composite !== null) {
    items.push({
      label: 'BRVM-C',
      value: formatNumber(closing.composite),
      change: closing.composite_change,
      isIndex: true,
    })
  }
  if (closing.brvm30 !== null) {
    items.push({
      label: 'BRVM 30',
      value: formatNumber(closing.brvm30),
      change: closing.brvm30_change,
      isIndex: true,
    })
  }
  for (const mover of closing.movers) {
    items.push({
      label: mover.symbol,
      value: mover.price === null ? '' : `${formatNumber(mover.price)} F`,
      change: mover.change,
    })
  }
  return items
}

/** Carte arrondie, bordure colorée selon la tendance (indices en doré). */
function TickerEntry({ item }: { item: TickerItem }) {
  const trend = item.change === null || item.change === 0 ? 'flat' : item.change > 0 ? 'up' : 'down'
  const Icon = trend === 'flat' ? Minus : trend === 'up' ? ArrowUpRight : ArrowDownRight
  const card = item.isIndex
    ? 'border-gold/70 bg-gold/10'
    : trend === 'up'
      ? 'border-emerald-400/60 bg-emerald-400/10'
      : trend === 'down'
        ? 'border-red-400/60 bg-red-400/10'
        : 'border-white/25 bg-white/5'
  const color = trend === 'up' ? 'text-emerald-300' : trend === 'down' ? 'text-red-300' : 'text-mist'

  return (
    <li className="shrink-0 pr-2.5">
      <span
        className={[
          'flex items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-1.5 text-sm',
          card,
        ].join(' ')}
      >
        <span className={['font-bold', item.isIndex ? 'text-gold' : 'text-white'].join(' ')}>
          {item.label}
        </span>
        {item.value ? <span className="text-white/85">{item.value}</span> : null}
        {item.change !== null ? (
          <span className={['flex items-center gap-0.5 font-semibold', color].join(' ')}>
            <Icon className="h-4 w-4" aria-hidden="true" />
            {formatChange(item.change)}
          </span>
        ) : null}
      </span>
    </li>
  )
}

const STATUS_STYLES: Record<MarketStatus, { text: string; dot: string }> = {
  ouverte: { text: 'text-emerald-300', dot: 'bg-emerald-400 animate-pulse' },
  'pre-ouverture': { text: 'text-amber-300', dot: 'bg-amber-400' },
  fermee: { text: 'text-red-300', dot: 'bg-red-400' },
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
    <section aria-label="Clôture de la dernière séance BRVM" className="nafa-ticker bg-midnight text-white">
      <div className="mx-auto flex max-w-7xl flex-col sm:flex-row sm:items-center">
        {/* En-tête : statut de la séance et date de clôture (une ligne sur mobile). */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-4 py-1.5 text-xs sm:flex-col sm:items-start sm:justify-center sm:gap-0.5 sm:border-b-0 sm:border-r sm:py-2">
          <p
            className={[
              'flex items-center gap-2 font-semibold uppercase tracking-wide',
              statusStyle.text,
            ].join(' ')}
            title="D’après les horaires officiels de la BRVM (lundi au vendredi, 9 h 45 – 15 h 00 UTC). Les jours fériés ne sont pas pris en compte."
          >
            <span className={['h-2 w-2 rounded-full', statusStyle.dot].join(' ')} aria-hidden="true" />
            {MARKET_STATUS_LABELS[status]}
          </p>
          <p className="text-mist">
            Clôture du{' '}
            <span className="font-semibold text-gold">
              {formatSessionDate(closing.session_date).replace(/ \d{4}$/, '')}
            </span>
          </p>
        </div>
        <div className="relative flex-1 overflow-hidden motion-reduce:overflow-x-auto">
          <ul
            className="nafa-ticker-track flex w-max items-center py-2.5 pl-3"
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
          {/* Fondu sur les bords pour adoucir l'entrée et la sortie des cartes. */}
          <span
            className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-midnight"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-midnight"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  )
}
