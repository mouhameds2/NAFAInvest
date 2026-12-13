import { useState } from 'react'
import { formatNumber } from '../lib/marketClosings'

type Point = { session_date: string; close: number }

const shortDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })

/** Courbe des cours de clôture (SVG, sans bibliothèque). */
export function PriceChart({ points }: { points: Point[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const width = 600
  const height = 220
  const pad = { top: 16, right: 56, bottom: 26, left: 8 }
  const closes = points.map((point) => point.close)
  const min = Math.min(...closes)
  const max = Math.max(...closes)
  const span = max - min || max * 0.02 || 1
  const low = min - span * 0.1
  const high = max + span * 0.1
  const x = (index: number) =>
    pad.left + (points.length === 1 ? 0.5 : index / (points.length - 1)) * (width - pad.left - pad.right)
  const y = (value: number) => pad.top + (1 - (value - low) / (high - low)) * (height - pad.top - pad.bottom)
  const line = points
    .map((point, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)},${y(point.close).toFixed(1)}`)
    .join(' ')
  const area = `${line} L${x(points.length - 1).toFixed(1)},${height - pad.bottom} L${x(0).toFixed(1)},${height - pad.bottom} Z`
  const rising = points[points.length - 1].close >= points[0].close
  const color = rising ? '#059669' : '#dc2626'
  const active = hover !== null ? points[hover] : points[points.length - 1]

  return (
    <div>
      <p className="text-sm text-graphite">
        <span className="font-semibold text-ink">{formatNumber(active.close)} FCFA</span> ·{' '}
        {shortDate(active.session_date)}
      </p>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-2 h-auto w-full touch-none select-none"
        role="img"
        aria-label={`Évolution du cours sur ${points.length} séances, de ${formatNumber(points[0].close)} à ${formatNumber(points[points.length - 1].close)} FCFA`}
        onPointerLeave={() => setHover(null)}
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          const ratio = (event.clientX - box.left) / box.width
          const position = (ratio * width - pad.left) / (width - pad.left - pad.right)
          setHover(Math.max(0, Math.min(points.length - 1, Math.round(position * (points.length - 1)))))
        }}
      >
        <defs>
          <linearGradient id="price-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[max, min].map((value) => (
          <g key={value}>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={y(value)}
              y2={y(value)}
              stroke="#e7edf3"
              strokeDasharray="4 4"
            />
            <text x={width - pad.right + 6} y={y(value) + 4} fontSize="12" fill="#2d3748">
              {formatNumber(value)}
            </text>
          </g>
        ))}
        <path d={area} fill="url(#price-fill)" />
        <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
        {points.length === 1 ? <circle cx={x(0)} cy={y(points[0].close)} r="4" fill={color} /> : null}
        {hover !== null ? (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={height - pad.bottom} stroke="#94a3b8" />
            <circle
              cx={x(hover)}
              cy={y(points[hover].close)}
              r="4.5"
              fill={color}
              stroke="#fff"
              strokeWidth="2"
            />
          </g>
        ) : null}
        <text x={pad.left} y={height - 6} fontSize="12" fill="#2d3748">
          {shortDate(points[0].session_date)}
        </text>
        <text x={width - pad.right} y={height - 6} fontSize="12" fill="#2d3748" textAnchor="end">
          {shortDate(points[points.length - 1].session_date)}
        </text>
      </svg>
    </div>
  )
}

/** Anneau : part d'une valeur dans un total (ex. part des échanges du jour). */
export function Donut({ value, total, label }: { value: number; total: number; label: string }) {
  const share = total > 0 ? Math.min(1, value / total) : 0
  const radius = 52
  const circumference = 2 * Math.PI * radius
  // Une part minuscule reste visible (au moins un trait).
  const visible = share > 0 ? Math.max(share, 0.012) : 0
  const percent = share * 100
  return (
    <figure className="flex flex-col items-center">
      <svg
        viewBox="0 0 140 140"
        className="h-36 w-36"
        role="img"
        aria-label={`${label} : ${formatNumber(percent)} %`}
      >
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#e7edf3" strokeWidth="18" />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#c9962e"
          strokeWidth="18"
          strokeLinecap="round"
          strokeDasharray={`${visible * circumference} ${circumference}`}
          transform="rotate(-90 70 70)"
        />
        <text x="70" y="68" textAnchor="middle" fontSize="22" fontWeight="700" fill="#06182f">
          {percent < 0.1 && percent > 0 ? '< 0,1' : formatNumber(Math.round(percent * 10) / 10)} %
        </text>
        <text x="70" y="88" textAnchor="middle" fontSize="10" fill="#2d3748">
          des échanges
        </text>
      </svg>
      <figcaption className="mt-1 text-center text-xs text-graphite">{label}</figcaption>
    </figure>
  )
}
