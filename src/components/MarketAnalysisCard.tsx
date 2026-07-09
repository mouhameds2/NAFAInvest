import { ArrowRight, CalendarDays, Gauge } from 'lucide-react'
import type { MarketAnalysis } from '../data/marketAnalyses'

const riskClass = {
  Faible: 'bg-sage/10 text-sage',
  Modéré: 'bg-gold/15 text-gold-deep',
  Élevé: 'bg-red-50 text-red-700',
}

type MarketAnalysisCardProps = {
  analysis: MarketAnalysis
}

export function MarketAnalysisCard({ analysis }: MarketAnalysisCardProps) {
  return (
    <article className="flex h-full flex-col rounded-lg border border-mist bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-cloud px-3 py-1 text-xs font-semibold text-ink">
          {analysis.category}
        </span>
        <span
          className={[
            'inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold',
            riskClass[analysis.risk],
          ].join(' ')}
        >
          <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
          Risque {analysis.risk.toLowerCase()}
        </span>
      </div>
      <h3 className="mt-5 text-xl font-semibold text-ink">{analysis.title}</h3>
      <p className="mt-3 flex items-center gap-2 text-sm text-graphite">
        <CalendarDays className="h-4 w-4 text-gold-deep" aria-hidden="true" />
        {analysis.date}
      </p>
      <p className="mt-4 flex-1 text-sm leading-6 text-graphite">{analysis.summary}</p>
      <button
        type="button"
        className="focus-ring mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-midnight"
      >
        Lire l’analyse
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </article>
  )
}
