import type { ReactNode } from 'react'
import { formatNumber } from '../../lib/marketClosings'

export const money = (value: number) => `${formatNumber(Math.round(value))} F`

export const signedMoney = (value: number) =>
  `${value > 0 ? '+' : value < 0 ? '−' : ''}${formatNumber(Math.round(Math.abs(value)))} F`

export const percent = (value: number | null) =>
  value === null
    ? '—'
    : `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} %`

export const dateFr = (iso: string | null) =>
  iso
    ? new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—'

export const tone = (value: number | null) =>
  value === null || Math.abs(value) < 0.005 ? 'text-ink' : value > 0 ? 'text-emerald-700' : 'text-red-700'

export const inputClass =
  'focus-ring w-full rounded-md border border-mist bg-white px-3 py-2 text-sm text-ink'

export function Panel({
  title,
  eyebrow,
  children,
  action,
}: {
  title: string
  eyebrow?: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <section className="min-w-0 rounded-lg border border-mist bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-gold pb-3">
        <div>
          {eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-wide text-graphite">{eyebrow}</p>
          ) : null}
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export function Stat({
  label,
  value,
  detail,
  valueClass = 'text-ink',
}: {
  label: string
  value: string
  detail?: ReactNode
  valueClass?: string
}) {
  return (
    <div className="rounded-lg border border-mist border-t-4 border-t-midnight bg-white p-4">
      <p className="text-sm text-graphite">{label}</p>
      <p className={['mt-1 text-xl font-semibold', valueClass].join(' ')}>{value}</p>
      {detail ? <div className="mt-1 text-xs leading-5 text-graphite">{detail}</div> : null}
    </div>
  )
}

/** Barres horizontales de répartition (part en %). */
export function Bars({ slices }: { slices: { label: string; share: number; value: number }[] }) {
  const colors = [
    'bg-midnight',
    'bg-gold',
    'bg-emerald-600',
    'bg-sky-600',
    'bg-rose-500',
    'bg-violet-500',
    'bg-graphite',
  ]
  return (
    <ul className="grid gap-3">
      {slices.map((slice, index) => (
        <li key={slice.label}>
          <div className="flex justify-between gap-3 text-sm">
            <span className="font-medium text-ink">{slice.label}</span>
            <span className="text-graphite">
              {slice.share.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} % · {money(slice.value)}
            </span>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-paper">
            <div
              className={['h-full rounded-full', colors[index % colors.length]].join(' ')}
              style={{ width: `${Math.max(slice.share, 1)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
