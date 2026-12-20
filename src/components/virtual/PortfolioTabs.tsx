import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  ExternalLink,
  FileText,
  Info,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  allocation,
  INSTRUMENT_LABELS,
  observations,
  type CompanyHealth,
  type Instrument,
  type PortfolioSummary,
  type Position,
  type VirtualTransaction,
} from '../../lib/virtualPortfolio'
import { COMPOSITE_YEAR_END } from '../../lib/weeklyMarket'
import { Bars, dateFr, money, Panel, percent, signedMoney, Stat, tone } from './shared'

const SOURCE_LABELS: Record<Position['priceSource'], string> = {
  cours: 'dernier cours BRVM',
  vl: 'VL saisie',
  operation: 'prix de la dernière opération',
}

export function SummaryTab({
  summary,
  onSell,
}: {
  summary: PortfolioSummary
  onSell: (position: Position) => void
}) {
  const s = summary
  return (
    <div className="grid min-w-0 gap-6 [&>*]:min-w-0">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="Valeur totale"
          value={money(s.total)}
          detail={
            <>
              Titres : {money(s.invested)}
              <br />
              Liquidités : {money(s.cash)}
            </>
          }
        />
        <Stat
          label="Gain / perte total"
          value={signedMoney(s.gain)}
          valueClass={tone(s.gain)}
          detail={
            <>
              Latent : {signedMoney(s.unrealized)}
              <br />
              Réalisé : {signedMoney(s.realized)}
            </>
          }
        />
        <Stat
          label="Versements nets"
          value={money(s.netDeposits)}
          detail={
            <>
              Versements : {money(s.deposits)}
              <br />
              Retraits : {money(s.withdrawals)}
            </>
          }
        />
        <Stat
          label="Performance"
          value={percent(s.performance)}
          valueClass={tone(s.performance)}
          detail="Gain total rapporté aux versements nets"
        />
        <Stat label="Positions" value={String(s.positions.length)} detail={`Titres : ${money(s.invested)}`} />
        <Stat label="Dividendes et coupons" value={money(s.dividends)} />
        <Stat label="Frais" value={money(s.fees)} detail="Courtage et frais de tenue" />
        <Stat
          label="Liquidités"
          value={money(s.cash)}
          valueClass={s.cash < 0 ? 'text-red-700' : 'text-ink'}
          detail={
            s.total > 0
              ? `${((s.cash / s.total) * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} % du portefeuille`
              : undefined
          }
        />
      </div>

      <Panel title="Positions et poids par titre">
        {s.positions.length ? (
          <div className="-mx-5 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="bg-midnight text-left text-xs uppercase text-white">
                  <th className="px-3 py-2">Titre</th>
                  <th className="px-3 py-2 text-right">Quantité</th>
                  <th className="px-3 py-2 text-right">Prix de revient</th>
                  <th className="px-3 py-2 text-right">Cours</th>
                  <th className="px-3 py-2 text-right">Valeur</th>
                  <th className="px-3 py-2 text-right">Gain</th>
                  <th className="px-3 py-2 text-right">Poids</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-mist">
                {s.positions.map((position) => (
                  <tr key={position.symbol}>
                    <td className="px-3 py-2">
                      {position.instrument === 'action' ? (
                        <Link
                          to={`/marches/actions/${position.symbol}`}
                          className="font-semibold text-ink underline-offset-2 hover:underline"
                        >
                          {position.name}
                        </Link>
                      ) : (
                        <span className="font-semibold text-ink">{position.name}</span>
                      )}
                      <span className="block text-xs text-graphite">
                        {INSTRUMENT_LABELS[position.instrument]} · {SOURCE_LABELS[position.priceSource]}
                        {position.priceDate ? ` du ${dateFr(position.priceDate)}` : ''}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right">{position.quantity.toLocaleString('fr-FR')}</td>
                    <td className="px-3 py-2 text-right">{money(position.averageCost)}</td>
                    <td className="px-3 py-2 text-right font-semibold">
                      {money(position.price)}
                      {position.dayChange !== null ? (
                        <span className={['block text-xs font-normal', tone(position.dayChange)].join(' ')}>
                          {percent(position.dayChange)} jour
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2 text-right">{money(position.value)}</td>
                    <td className={['px-3 py-2 text-right font-semibold', tone(position.gain)].join(' ')}>
                      {signedMoney(position.gain)}
                      <span className="block text-xs">{percent(position.gainPct)}</span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      {position.weight.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => onSell(position)}
                        className="focus-ring rounded bg-red-600 px-2 py-1 text-xs font-semibold text-white hover:bg-red-700"
                      >
                        Vendre
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-graphite">
            Aucune position. Enregistrez un versement puis vos achats dans l’onglet « Passer un ordre ».
          </p>
        )}
      </Panel>

      <Vigilance summary={s} />
    </div>
  )
}

export function Vigilance({ summary }: { summary: PortfolioSummary }) {
  const list = observations(summary)
  return (
    <section className="rounded-lg bg-midnight p-5 text-white sm:p-6">
      <h2 className="text-lg font-semibold text-gold">Points de vigilance</h2>
      <ul className="mt-3 grid gap-2 text-sm leading-6">
        {list.map((item) => (
          <li key={item.text} className="flex gap-2">
            {item.level === 'attention' ? (
              <AlertTriangle className="mt-1 h-4 w-4 flex-none text-gold" aria-hidden="true" />
            ) : (
              <Info className="mt-1 h-4 w-4 flex-none text-mist" aria-hidden="true" />
            )}
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-mist">
        Constats calculés sur vos données, avec des seuils indicatifs (un titre 20 %, un secteur 40 %, trois
        titres 60 %, liquidités 30 %, perte 20 %). Ce ne sont pas des conseils d’investissement : à vous de
        les rapprocher de votre stratégie.
      </p>
    </section>
  )
}

export function AnalysisTab({
  summary,
  benchmark,
}: {
  summary: PortfolioSummary
  benchmark: { start: number; startDate: string; end: number; endDate: string } | null
}) {
  const { positions } = summary
  const byType = allocation(positions, (position) => INSTRUMENT_LABELS[position.instrument as Instrument])
  const bySector = allocation(positions, (position) => position.sector)
  const byCountry = allocation(positions, (position) => position.country ?? 'Non précisé')
  const withCash = [
    ...byType.map((slice) => ({ ...slice })),
    ...(summary.cash > 0 ? [{ label: 'Liquidités', value: summary.cash, share: 0 }] : []),
  ]
  const totalWithCash = withCash.reduce((sum, slice) => sum + slice.value, 0)
  for (const slice of withCash) slice.share = totalWithCash > 0 ? (slice.value / totalWithCash) * 100 : 0
  // Les clôtures ne sont enregistrées que depuis décembre 2026 : si elles ne couvrent pas
  // le début du portefeuille, on compare plutôt l'indice depuis le 1er janvier.
  const since = summary.firstDate
  const covers =
    benchmark && since ? Date.parse(benchmark.startDate) - Date.parse(since) <= 7 * 86_400_000 : false
  const composite = benchmark && covers ? (benchmark.end / benchmark.start - 1) * 100 : null
  const yearBase = benchmark ? COMPOSITE_YEAR_END[Number(benchmark.endDate.slice(0, 4)) - 1] : undefined
  const compositeYtd = benchmark && yearBase ? (benchmark.end / yearBase - 1) * 100 : null

  if (!positions.length) {
    return (
      <p className="text-sm text-graphite">
        L’analyse apparaîtra dès que le portefeuille contiendra des titres.
      </p>
    )
  }
  return (
    <div className="grid min-w-0 gap-6 [&>*]:min-w-0">
      <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <Panel title="Répartition du portefeuille" eyebrow="Liquidités comprises">
          <Bars slices={withCash} />
        </Panel>
        <Panel title="Répartition par secteur" eyebrow="Titres, hors liquidités">
          <Bars slices={bySector} />
        </Panel>
        <Panel title="Répartition par pays" eyebrow="Actions et OPCVM">
          <Bars slices={byCountry} />
        </Panel>
        <Panel title="Comparaison avec le marché">
          <dl className="grid gap-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-graphite">Votre performance (depuis l’origine)</dt>
              <dd className={['font-semibold', tone(summary.performance)].join(' ')}>
                {percent(summary.performance)}
              </dd>
            </div>
            {benchmark && composite !== null ? (
              <div className="flex justify-between gap-3">
                <dt className="text-graphite">
                  BRVM Composite du {dateFr(benchmark.startDate)} au {dateFr(benchmark.endDate)}
                </dt>
                <dd className={['font-semibold', tone(composite)].join(' ')}>{percent(composite)}</dd>
              </div>
            ) : benchmark && compositeYtd !== null ? (
              <div className="flex justify-between gap-3">
                <dt className="text-graphite">
                  BRVM Composite depuis le 1er janvier (au {dateFr(benchmark.endDate)})
                </dt>
                <dd className={['font-semibold', tone(compositeYtd)].join(' ')}>{percent(compositeYtd)}</dd>
              </div>
            ) : (
              <p className="text-graphite">
                La comparaison avec le BRVM Composite apparaîtra dès qu’au moins deux séances auront été
                enregistrées depuis le début du portefeuille.
              </p>
            )}
          </dl>
          <p className="mt-3 text-xs text-graphite">
            Le BRVM Composite ne compte que les actions, sans les dividendes ni les liquidités : la
            comparaison est indicative.
          </p>
        </Panel>
      </div>
      <Vigilance summary={summary} />
    </div>
  )
}

const TONE_STYLES: Record<string, string> = {
  positive: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  neutral: 'bg-paper text-ink border-mist',
  warning: 'bg-amber-50 text-amber-900 border-amber-200',
}

export function CompaniesTab({ health, loading }: { health: CompanyHealth[]; loading: boolean }) {
  if (loading) return <p className="text-sm text-graphite">Chargement des informations sur les sociétés…</p>
  if (!health.length) {
    return (
      <p className="text-sm text-graphite">
        Ajoutez des actions au portefeuille pour voir l’état des sociétés.
      </p>
    )
  }
  return (
    <div className="grid gap-5">
      <p className="rounded-md bg-gold/10 p-4 text-sm leading-6 text-ink">
        Pour chaque société détenue : la régularité et l’évolution de son dividende, son rendement au cours
        actuel et ses dernières publications. Ces repères viennent des données publiques de la BRVM ; ils
        aident à suivre une société mais ne remplacent pas la lecture de ses comptes.
      </p>
      <div className="grid gap-5 lg:grid-cols-2">
        {health.map((company) => (
          <article key={company.symbol} className="rounded-lg border border-mist bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-ink">{company.name}</h3>
                <p className="text-xs text-graphite">
                  {company.symbol} · {company.sector}
                </p>
              </div>
              <Link
                to={`/marches/actions/${company.symbol}`}
                className="focus-ring inline-flex items-center gap-1 text-xs font-semibold text-gold-deep hover:text-ink"
              >
                Fiche société
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-4 grid gap-2">
              {company.signals.map((signal) => (
                <li
                  key={signal.label}
                  className={['rounded-md border px-3 py-2 text-sm', TONE_STYLES[signal.tone]].join(' ')}
                >
                  <span className="flex items-center gap-1.5 font-semibold">
                    {signal.tone === 'positive' ? (
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    ) : signal.tone === 'warning' ? (
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    ) : null}
                    {signal.label}
                  </span>
                  <span>{signal.value}</span>
                </li>
              ))}
            </ul>
            {company.announcements.length ? (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase text-graphite">Dernières publications</p>
                <ul className="mt-1 grid gap-1 text-sm">
                  {company.announcements.map((announcement) => (
                    <li key={announcement.url}>
                      <a
                        href={announcement.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-ink underline-offset-2 hover:underline"
                      >
                        {dateFr(announcement.published_on)} · {announcement.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {company.latestReport ? (
              <a
                href={company.latestReport.url}
                target="_blank"
                rel="noreferrer"
                className="focus-ring mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-deep hover:text-ink"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Dernier rapport financier ({dateFr(company.latestReport.published_on)})
              </a>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  )
}

const KIND_LABELS: Record<VirtualTransaction['kind'], string> = {
  achat: 'Achat',
  vente: 'Vente',
  versement: 'Versement',
  retrait: 'Retrait',
  dividende: 'Dividende',
  frais: 'Frais',
  vl: 'VL OPCVM',
}

export function HistoryList({
  transactions,
  onDelete,
}: {
  transactions: VirtualTransaction[]
  onDelete: (transaction: VirtualTransaction) => void
}) {
  const sorted = [...transactions].sort(
    (a, b) =>
      b.trade_date.localeCompare(a.trade_date) || (b.created_at ?? '').localeCompare(a.created_at ?? ''),
  )
  if (!sorted.length) return <p className="text-sm text-graphite">Aucune opération enregistrée.</p>
  return (
    <ul className="divide-y divide-mist">
      {sorted.map((tx) => {
        const trade = tx.kind === 'achat' || tx.kind === 'vente'
        const value = trade
          ? (tx.quantity ?? 0) * (tx.price ?? 0) + (tx.kind === 'achat' ? tx.fees : -tx.fees)
          : (tx.amount ?? 0)
        return (
          <li key={tx.id} className="flex items-start justify-between gap-3 py-3 text-sm">
            <div>
              <p className="font-semibold text-ink">
                {KIND_LABELS[tx.kind]}
                {tx.label ? ` · ${tx.label}` : ''}
              </p>
              <p className="text-xs text-graphite">
                {dateFr(tx.trade_date)}
                {trade ? ` · ${tx.quantity?.toLocaleString('fr-FR')} × ${money(tx.price ?? 0)}` : ''}
                {tx.fees ? ` · frais ${money(tx.fees)}` : ''}
                {tx.kind === 'vl' ? ` · ${money(tx.price ?? 0)}` : ''}
                {tx.note ? ` · ${tx.note}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {tx.kind !== 'vl' ? (
                <span
                  className={[
                    'font-semibold',
                    ['achat', 'retrait', 'frais'].includes(tx.kind) ? 'text-red-700' : 'text-emerald-700',
                  ].join(' ')}
                >
                  {['achat', 'retrait', 'frais'].includes(tx.kind) ? '−' : '+'}
                  {money(value)}
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => onDelete(tx)}
                className="focus-ring rounded p-1 text-graphite hover:text-red-700"
                aria-label="Supprimer l’opération"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
