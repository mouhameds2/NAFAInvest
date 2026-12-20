// Point marché de l'accueil, calculé à partir des clôtures enregistrées
// (table market_closings, alimentée automatiquement chaque soir).

import type { MarketClosing } from './marketClosings'
import { formatChange } from './marketClosings'

/**
 * Clôture du BRVM Composite au 31 décembre de chaque année (source : BRVM),
 * pour la performance « depuis janvier ». À compléter chaque début d'année.
 */
export const COMPOSITE_YEAR_END: Record<number, number> = {
  2025: 345.75,
}

export type WeeklyMarket = {
  period: string
  asOf: string
  composite: { close: string; change: string; changeLabel: string; direction: 'up' | 'down' | 'flat' }
  brvm30: string
  ytd: string | null
  sessions: string
  topStock: { label: string; value: string } | null
}

const points = (value: number) =>
  new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)

const DAY_SHORT = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.']

const asDate = (iso: string) => new Date(`${iso}T12:00:00`)

const dayMonth = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(asDate(iso))

const fullDate = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(asDate(iso))

/** Lundi de la semaine d'une séance (date ISO). */
function mondayOf(iso: string): string {
  const date = asDate(iso)
  const shift = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - shift)
  return date.toISOString().slice(0, 10)
}

/**
 * Construit le point marché de la dernière semaine de cotation.
 * `closings` : les dernières clôtures, la plus récente en premier.
 * `names` : nom des sociétés par code, pour la plus forte hausse.
 */
export function buildWeeklyMarket(
  closings: MarketClosing[],
  names: Record<string, string> = {},
  /** Dernière clôture de l'année précédente trouvée dans la base, si elle existe. */
  previousYearClose: number | null = null,
): WeeklyMarket | null {
  const latest = closings.find((closing) => closing.composite !== null)
  if (!latest || latest.composite === null) return null

  const monday = mondayOf(latest.session_date)
  const week = closings
    .filter((closing) => closing.session_date >= monday && closing.session_date <= latest.session_date)
    .sort((a, b) => a.session_date.localeCompare(b.session_date))

  // Variation de la semaine : clôture du vendredi précédent si on l'a, sinon
  // enchaînement des variations quotidiennes de la semaine.
  const previous = closings.find((closing) => closing.session_date < monday && closing.composite !== null)
  let weekChange: number | null = null
  if (previous?.composite) {
    weekChange = (latest.composite / previous.composite - 1) * 100
  } else if (week.every((closing) => closing.composite_change !== null)) {
    weekChange =
      (week.reduce((total, closing) => total * (1 + (closing.composite_change ?? 0) / 100), 1) - 1) * 100
  }
  const change = weekChange ?? latest.composite_change ?? 0
  const singleSession = week.length <= 1

  const first = week[0]?.session_date ?? latest.session_date
  const year = asDate(latest.session_date).getFullYear()
  const sameMonth = first.slice(0, 7) === latest.session_date.slice(0, 7)
  const start = sameMonth ? String(asDate(first).getDate()) : dayMonth(first)
  const period =
    first === latest.session_date
      ? `Semaine BRVM · ${dayMonth(first)} ${year}`
      : `Semaine BRVM · ${start} – ${dayMonth(latest.session_date)} ${year}`

  const base = previousYearClose ?? COMPOSITE_YEAR_END[year - 1]
  const ytd = base ? formatChange(Number(((latest.composite / base - 1) * 100).toFixed(1))) : null

  const sessions = week
    .map(
      (closing) =>
        `${DAY_SHORT[asDate(closing.session_date).getDay()]} ${formatChange(closing.composite_change)}`,
    )
    .join(' · ')

  const best = [...(latest.movers ?? [])]
    .filter((mover) => mover.change !== null && mover.change > 0)
    .sort((a, b) => (b.change ?? 0) - (a.change ?? 0))[0]

  return {
    period,
    asOf: `Données de clôture du ${fullDate(latest.session_date)}`,
    composite: {
      close: `${points(latest.composite)} pts`,
      change: formatChange(Math.round(change * 100) / 100),
      changeLabel: singleSession
        ? 'sur la séance'
        : previous
          ? 'sur la semaine'
          : `sur ${week.length} séances`,
      direction: change > 0.005 ? 'up' : change < -0.005 ? 'down' : 'flat',
    },
    brvm30: latest.brvm30 !== null ? `${points(latest.brvm30)} pts` : '—',
    ytd,
    sessions,
    topStock: best
      ? {
          label: `Plus forte hausse du ${dayMonth(latest.session_date)}`,
          value: `${names[best.symbol] ?? best.symbol} ${formatChange(best.change)}`,
        }
      : null,
  }
}
