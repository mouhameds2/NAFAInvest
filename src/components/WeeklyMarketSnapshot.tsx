import { ArrowDownRight, ArrowRight, ArrowUpRight, Instagram, Minus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  analysisDate,
  analysisVisual,
  changeDirection,
  latestAnalysis,
} from '../data/weeklySnapshot'
import { listMarketClosings } from '../lib/marketClosings'
import { supabase } from '../lib/supabase'
import { buildWeeklyMarket, type WeeklyMarket } from '../lib/weeklyMarket'
import { GLOBAL_EDUCATIONAL_DISCLAIMER } from '../lib/disclaimers'
import { SectionHeader } from './SectionHeader'

// Couleurs lisibles sur le fond bleu nuit du bloc principal.
const directionStyle = {
  up: { icon: ArrowUpRight, className: 'text-emerald-300' },
  down: { icon: ArrowDownRight, className: 'text-red-300' },
  flat: { icon: Minus, className: 'text-mist' },
}

/** Point marché de la semaine + extrait de l'analyse hebdo publiée sur Instagram. */
export function WeeklyMarketSnapshot() {
  const editorial = latestAnalysis
  const [market, setMarket] = useState<WeeklyMarket | null>(null)

  // Chiffres calculés à partir des dernières clôtures (mises à jour chaque soir).
  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const closings = await listMarketClosings(12)
      const symbols = [...new Set(closings.flatMap((closing) => (closing.movers ?? []).map((m) => m.symbol)))]
      const names: Record<string, string> = {}
      if (supabase && symbols.length) {
        const { data } = await supabase.from('listed_companies').select('symbol, name').in('symbol', symbols)
        for (const row of data ?? []) names[row.symbol] = row.name
      }
      // Clôture de fin d'année précédente, pour « depuis janvier ».
      let previousYearClose: number | null = null
      const latestDate = closings[0]?.session_date
      if (supabase && latestDate) {
        const { data } = await supabase
          .from('market_closings')
          .select('composite')
          .lt('session_date', `${latestDate.slice(0, 4)}-01-01`)
          .not('composite', 'is', null)
          .order('session_date', { ascending: false })
          .limit(1)
        previousYearClose = data?.[0]?.composite ? Number(data[0].composite) : null
      }
      if (!cancelled) setMarket(buildWeeklyMarket(closings, names, previousYearClose))
    }
    load().catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [])

  // Sans clôture disponible, on garde les chiffres de la dernière analyse publiée.
  const snapshot = {
    period: market?.period ?? `Semaine BRVM · ${editorial.period}`,
    asOf: market?.asOf ?? `Données de clôture du ${analysisDate(editorial)}`,
    composite: market?.composite ?? {
      close: editorial.close,
      change: editorial.change,
      changeLabel: editorial.changeLabel,
      direction: changeDirection(editorial.change),
    },
    brvm30: market?.brvm30 ?? editorial.brvm30,
    ytd: market ? (market.ytd ?? '—') : editorial.ytd,
    highlight: market?.sessions
      ? { label: 'Séance par séance', value: market.sessions }
      : { label: 'Fait marquant', value: editorial.highlight },
    topStock: market?.topStock ?? { label: 'Plus forte hausse', value: editorial.topStock },
  }
  const direction = directionStyle[snapshot.composite.direction]
  const DirectionIcon = direction.icon

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Le point marché"
          title="Ce que nous publions chaque semaine sur la BRVM."
          description="Un résumé chiffré du marché, une notion expliquée simplement et le même contenu sur Instagram."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col rounded-lg border border-mist bg-paper p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase text-gold-deep">{snapshot.period}</p>

            <div className="mt-5 rounded-lg bg-ink p-5 text-white">
              <p className="text-sm font-semibold text-gold">BRVM Composite</p>
              <div className="mt-2 flex flex-wrap items-end gap-x-4 gap-y-1">
                <p className="text-4xl font-semibold">{snapshot.composite.close}</p>
                <p
                  className={['flex items-center gap-1 text-lg font-semibold', direction.className].join(' ')}
                >
                  <DirectionIcon className="h-5 w-5" aria-hidden="true" />
                  {snapshot.composite.change}
                </p>
                <p className="text-sm text-mist">{snapshot.composite.changeLabel}</p>
              </div>
            </div>

            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-mist bg-white p-4">
                <dt className="text-xs font-semibold uppercase text-gold-deep">BRVM 30</dt>
                <dd className="mt-1 text-xl font-semibold text-ink">{snapshot.brvm30}</dd>
              </div>
              <div className="rounded-md border border-mist bg-white p-4">
                <dt className="text-xs font-semibold uppercase text-gold-deep">Depuis janvier</dt>
                <dd className="mt-1 text-xl font-semibold text-ink">{snapshot.ytd}</dd>
              </div>
              <div className="rounded-md border border-mist bg-white p-4">
                <dt className="text-xs font-semibold uppercase text-gold-deep">{snapshot.highlight.label}</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{snapshot.highlight.value}</dd>
              </div>
              <div className="rounded-md border border-mist bg-white p-4">
                <dt className="text-xs font-semibold uppercase text-gold-deep">{snapshot.topStock.label}</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{snapshot.topStock.value}</dd>
              </div>
            </dl>

            <blockquote className="mt-5 border-l-4 border-gold pl-4 text-sm leading-6 text-graphite">
              <p className="font-semibold text-ink">Extrait de l’analyse du {analysisDate(editorial)}</p>
              <p className="mt-1">{editorial.takeaway}</p>
            </blockquote>

            <p className="mt-5 text-xs leading-5 text-graphite">
              {snapshot.asOf}. Source : cotations BRVM. {GLOBAL_EDUCATIONAL_DISCLAIMER}
            </p>

            <div className="mt-auto flex flex-col gap-3 pt-6 sm:flex-row">
              <Link
                to="/analyses#dernieres-analyses"
                className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-midnight"
              >
                Voir les analyses
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md border border-mist bg-white px-5 text-sm font-semibold text-ink transition hover:border-gold"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
                Suivre {INSTAGRAM_HANDLE}
              </a>
            </div>
          </div>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring group hidden overflow-hidden rounded-lg border border-mist bg-paper p-3 shadow-sm lg:block"
            aria-label={`Voir cette analyse sur Instagram (${INSTAGRAM_HANDLE})`}
          >
            <img
              src={analysisVisual(editorial)}
              alt={`Visuel Instagram NAFA Invest : ${editorial.period}, BRVM Composite ${editorial.close} (${editorial.change})`}
              loading="lazy"
              width={1080}
              height={1350}
              className="h-auto w-full rounded-md transition group-hover:opacity-90"
            />
          </a>
        </div>
      </div>
    </section>
  )
}
