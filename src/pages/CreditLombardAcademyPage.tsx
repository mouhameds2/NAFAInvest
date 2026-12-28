import { AlertTriangle, Calculator, CheckCircle2, HelpCircle, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { PremiumContentStatus } from '../components/PremiumContentStatus'
import { PremiumGate } from '../components/PremiumGate'
import { GLOBAL_EDUCATIONAL_DISCLAIMER } from '../lib/disclaimers'
import {
  daysToSell,
  schoolLtv,
  simulateLombard,
  stockLiquidity,
  USURY_RATE,
  type CollateralKind,
} from '../lib/lombard'
import { usePremiumContent } from '../lib/premiumContent'
import { supabase } from '../lib/supabase'

type LombardContent = {
  sections: { id: string; title: string; paragraphs?: string[]; bullets?: string[] }[]
  cases: { title: string; context: string; points: string[] }[]
  disclaimer: string
}

export function CreditLombardAcademyPage() {
  return (
    <>
      <PageHero
        eyebrow="Crédit Lombard · UEMOA"
        title="Emprunter contre ses titres : comment ça marche dans l’UEMOA."
        description="Nantissement selon le droit OHADA, ce que pratiquent les banques, le poids de la liquidité de la BRVM, le coût réel et l’appel de marge, avec un simulateur sur les cours réels."
      >
        <span className="inline-flex items-center gap-2 rounded-md bg-gold px-3 py-2 text-sm font-semibold text-ink">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Module Premium
        </span>
      </PageHero>

      <section className="bg-paper">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <PremiumGate
            requiredPlan="premium"
            title="Le module Crédit Lombard est réservé au plan Premium"
            description="Le cadre UEMOA, les coûts réels, deux cas pratiques, les questions à poser à sa banque et le simulateur d’appel de marge sur les cours de la BRVM."
          >
            <LombardContentView />
          </PremiumGate>
        </div>
      </section>
    </>
  )
}

function LombardContentView() {
  const state = usePremiumContent<LombardContent>('lombard-uemoa')
  if (state.status !== 'ready') return <PremiumContentStatus state={state} />
  const content = state.data
  const sections = content.sections ?? []
  const firstPart = sections.slice(0, 5)
  const secondPart = sections.slice(5)

  return (
    <div className="grid gap-6">
      <p className="flex gap-3 rounded-lg border border-gold/50 bg-gold/10 p-4 text-sm leading-6 text-ink">
        <AlertTriangle className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
        {content.disclaimer} {GLOBAL_EDUCATIONAL_DISCLAIMER}
      </p>

      <nav aria-label="Sommaire" className="rounded-lg border border-mist bg-white p-5">
        <p className="text-sm font-semibold uppercase text-gold-deep">Sommaire</p>
        <ol className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="text-ink hover:text-gold-deep">
                {index + 1}. {section.title}
              </a>
            </li>
          ))}
          <li>
            <a href="#simulateur" className="font-semibold text-ink hover:text-gold-deep">
              Simulateur d’appel de marge
            </a>
          </li>
        </ol>
      </nav>

      {firstPart.map((section) => (
        <Section key={section.id} section={section} />
      ))}

      <LombardSimulator />

      {secondPart.map((section) => (
        <Section key={section.id} section={section} />
      ))}

      <div className="grid gap-5 md:grid-cols-2">
        {(content.cases ?? []).map((item) => (
          <article key={item.title} className="rounded-lg border border-mist bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase text-gold-deep">Cas pratique</p>
            <h2 className="mt-2 text-lg font-semibold text-ink">{item.title}</h2>
            <p className="mt-3 text-sm leading-6 text-graphite">{item.context}</p>
            <ul className="mt-4 grid gap-2 text-sm leading-6 text-ink">
              {item.points.map((point) => (
                <li key={point} className="flex gap-2">
                  <CheckCircle2 className="mt-1 h-4 w-4 flex-none text-sage" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <p className="text-xs leading-5 text-graphite">
        Sources : Acte uniforme OHADA portant organisation des sûretés ; décision n°19 du 29/12/2025 du
        Conseil des ministres de l’UMOA fixant le taux de l’usure ; conditions tarifaires publiées par la
        Société Générale Côte d’Ivoire ; cours et volumes de la BRVM. Voir aussi{' '}
        <Link to="/methode-transparence" className="font-semibold text-gold-deep underline">
          Méthode et transparence
        </Link>
        .
      </p>
    </div>
  )
}

function Section({ section }: { section: LombardContent['sections'][number] }) {
  return (
    <article id={section.id} className="scroll-mt-28 rounded-lg border border-mist bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-ink">{section.title}</h2>
      {section.paragraphs?.map((paragraph) => (
        <p key={paragraph} className="mt-3 text-sm leading-7 text-graphite">
          {paragraph}
        </p>
      ))}
      {section.bullets ? (
        <ul className="mt-3 grid gap-2 text-sm leading-6 text-graphite">
          {section.bullets.map((bullet) => (
            <li key={bullet} className="flex gap-2">
              {section.id === 'questions' ? (
                <HelpCircle className="mt-1 h-4 w-4 flex-none text-gold-deep" aria-hidden="true" />
              ) : (
                <span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-gold-deep" />
              )}
              {bullet}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  )
}

// ---------------------------------------------------------------------------
// Simulateur

type StockRow = {
  symbol: string
  name: string
  price: number | null
  ytd: number | null
  netYield: number | null
  avgDailyValue: number | null
  prestige: boolean
}

const money = (value: number) => `${Math.round(value).toLocaleString('fr-FR')} F`
const pct = (value: number, digits = 1) =>
  `${value.toLocaleString('fr-FR', { maximumFractionDigits: digits, minimumFractionDigits: digits })} %`
const inputClass =
  'focus-ring w-full rounded-md border border-mist bg-white px-3 py-2 text-sm text-ink tabular-nums'

function useStocks() {
  const [stocks, setStocks] = useState<StockRow[] | null>(null)
  useEffect(() => {
    if (!supabase) return
    const db = supabase
    const since = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10)
    void Promise.all([
      db.from('listed_companies').select('symbol, name, last_price'),
      db.from('company_ratios').select('symbol, ytd, net_yield'),
      db.from('company_prices').select('symbol, close, volume').gte('session_date', since),
      db.from('index_members').select('symbol').eq('index_code', 'prestige'),
    ]).then(([companies, ratios, prices, prestige]) => {
      const ratioBySymbol = new Map((ratios.data ?? []).map((row) => [row.symbol, row]))
      const traded = new Map<string, { total: number; sessions: number }>()
      for (const row of prices.data ?? []) {
        const entry = traded.get(row.symbol) ?? { total: 0, sessions: 0 }
        entry.total += Number(row.close ?? 0) * Number(row.volume ?? 0)
        entry.sessions += 1
        traded.set(row.symbol, entry)
      }
      const prestigeSet = new Set((prestige.data ?? []).map((row) => row.symbol))
      setStocks(
        (companies.data ?? [])
          .map((company) => {
            const ratio = ratioBySymbol.get(company.symbol)
            const trade = traded.get(company.symbol)
            return {
              symbol: company.symbol,
              name: company.name,
              price: company.last_price === null ? null : Number(company.last_price),
              ytd: ratio?.ytd == null ? null : Number(ratio.ytd),
              netYield: ratio?.net_yield == null ? null : Number(ratio.net_yield),
              avgDailyValue: trade && trade.sessions ? trade.total / trade.sessions : null,
              prestige: prestigeSet.has(company.symbol),
            }
          })
          .sort((a, b) => a.name.localeCompare(b.name)),
      )
    })
  }, [])
  return stocks
}

function LombardSimulator() {
  const stocks = useStocks()
  const [kind, setKind] = useState<CollateralKind>('action')
  const [symbol, setSymbol] = useState('SNTS')
  const [collateral, setCollateral] = useState(10_000_000)
  const [ltv, setLtv] = useState<number | null>(null)
  const [loan, setLoan] = useState(2_000_000)
  const [rate, setRate] = useState(9)
  const [months, setMonths] = useState(12)

  const stock = kind === 'action' ? stocks?.find((row) => row.symbol === symbol) : undefined
  const liquidity = stock ? stockLiquidity(stock.avgDailyValue, stock.prestige) : undefined
  const defaultLtv = schoolLtv(kind, liquidity)
  const appliedLtv = ltv ?? defaultLtv

  // Le taux d'avance d'école change avec le titre : on repart de sa valeur.
  useEffect(() => setLtv(null), [kind, symbol])

  const result = useMemo(
    () => simulateLombard({ collateral, ltv: appliedLtv, loan, rate, months }),
    [appliedLtv, collateral, loan, months, rate],
  )
  const days = stock ? daysToSell(collateral, stock.avgDailyValue) : null
  const worstYtd = stocks?.reduce<StockRow | null>(
    (worst, row) => (row.ytd !== null && (worst === null || row.ytd < (worst.ytd ?? 0)) ? row : worst),
    null,
  )
  const overLimit = loan > result.maxLoan + 0.5

  return (
    <section id="simulateur" className="scroll-mt-28 rounded-lg border border-ink/20 bg-white p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-xl font-semibold text-ink">
        <Calculator className="h-5 w-5 text-gold-deep" aria-hidden="true" />
        Simulateur d’appel de marge
      </h2>
      <p className="mt-2 text-sm leading-6 text-graphite">
        Les taux d’avance proposés sont des hypothèses d’école selon le type de titre et sa liquidité réelle à
        la BRVM. L’appel de marge est fixé 10 points au-dessus du taux d’avance, la vente forcée 20 points
        au-dessus : chaque banque fixe ses propres seuils.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold text-ink">
          Garantie
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value as CollateralKind)}
            className={inputClass}
          >
            <option value="action">Une action cotée</option>
            <option value="obligation">Obligations d’État cotées</option>
            <option value="opcvm">OPCVM monétaire</option>
          </select>
        </label>
        {kind === 'action' ? (
          <label className="grid gap-1 text-sm font-semibold text-ink">
            Action
            <select value={symbol} onChange={(event) => setSymbol(event.target.value)} className={inputClass}>
              {(stocks ?? []).map((row) => (
                <option key={row.symbol} value={row.symbol}>
                  {row.name} ({row.symbol})
                </option>
              ))}
            </select>
          </label>
        ) : (
          <div />
        )}
        <NumberField
          label="Valeur des titres nantis (FCFA)"
          value={collateral}
          step={500_000}
          onChange={setCollateral}
        />
        <NumberField
          label={`Taux d’avance accordé (%) · hypothèse : ${defaultLtv} %`}
          value={appliedLtv}
          step={5}
          max={90}
          onChange={(value) => setLtv(value)}
        />
        <NumberField label="Montant emprunté (FCFA)" value={loan} step={250_000} onChange={setLoan} />
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label={`Taux (%, usure ${USURY_RATE} %)`}
            value={rate}
            step={0.5}
            max={USURY_RATE}
            onChange={setRate}
          />
          <NumberField label="Durée (mois)" value={months} step={1} max={120} onChange={setMonths} />
        </div>
      </div>

      {stock ? (
        <dl className="mt-5 grid gap-3 rounded-md bg-paper p-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-graphite">Liquidité</dt>
            <dd className="font-semibold capitalize text-ink">{liquidity}</dd>
            <dd className="text-xs text-graphite">
              {stock.avgDailyValue !== null
                ? `${money(stock.avgDailyValue)} échangés par séance en moyenne (30 jours)`
                : 'Volumes indisponibles'}
            </dd>
          </div>
          <div>
            <dt className="text-graphite">Variation depuis le 1er janvier</dt>
            <dd className="font-semibold text-ink">{stock.ytd !== null ? pct(stock.ytd, 2) : '—'}</dd>
          </div>
          <div>
            <dt className="text-graphite">Rendement net (dividende)</dt>
            <dd className="font-semibold text-ink">
              {stock.netYield !== null ? pct(stock.netYield, 2) : '—'}
            </dd>
          </div>
        </dl>
      ) : null}

      {appliedLtv === 0 ? (
        <p className="mt-5 rounded-md bg-red-50 p-4 text-sm text-red-800">
          Cette action s’échange trop peu : une banque la refuserait probablement en garantie, faute de
          pouvoir la revendre rapidement.
        </p>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Result label="Montant maximal" value={money(result.maxLoan)} />
          <Result
            label="Appel de marge si la garantie baisse de"
            value={pct(result.marginCallDrop)}
            tone={result.marginCallDrop < 15 ? 'danger' : 'neutral'}
          />
          <Result label="Vente forcée si elle baisse de" value={pct(result.forcedSaleDrop)} tone="warning" />
          <Result
            label={`Coût sur ${months} mois`}
            value={money(result.totalCost)}
            hint={`soit ${pct(result.annualCostRate)} par an, frais compris`}
          />
        </div>
      )}

      <ul className="mt-5 grid gap-2 text-sm leading-6 text-graphite">
        {overLimit ? (
          <li className="text-red-700">
            Le montant demandé dépasse le taux d’avance : la banque ne prêterait que {money(result.maxLoan)}.
          </li>
        ) : null}
        <li>
          Intérêts : {money(result.interest)} · frais de nantissement et de mainlevée (exemple : 0,25 %,
          minimum 10 000 F) : {money(result.fees)}.
        </li>
        {stock?.netYield != null && rate > stock.netYield ? (
          <li>
            Le prêt coûte {pct(rate - stock.netYield)} de plus par an que le dividende de l’action nantie : il
            faut que le cours monte pour compenser.
          </li>
        ) : null}
        {stock && stock.ytd !== null && stock.ytd < 0 && -stock.ytd >= result.marginCallDrop ? (
          <li className="text-red-700">
            Cette action a déjà baissé de {pct(-stock.ytd)} depuis le 1er janvier : une telle baisse aurait
            déclenché l’appel de marge.
          </li>
        ) : null}
        {worstYtd && worstYtd.ytd !== null && worstYtd.ytd < 0 ? (
          <li>
            Repère : depuis le 1er janvier, la plus forte baisse de la cote est celle de {worstYtd.name} (
            {pct(worstYtd.ytd, 2)}).
          </li>
        ) : null}
        {days !== null ? (
          <li>
            Pour revendre cette garantie sans peser plus de 20 % des échanges du titre, il faudrait environ{' '}
            {days.toLocaleString('fr-FR')} séance{days > 1 ? 's' : ''}.
          </li>
        ) : null}
      </ul>
    </section>
  )
}

function NumberField({
  label,
  value,
  step,
  max,
  onChange,
}: {
  label: string
  value: number
  step: number
  max?: number
  onChange: (value: number) => void
}) {
  return (
    <label className="grid gap-1 text-sm font-semibold text-ink">
      {label}
      <input
        type="number"
        min={0}
        max={max}
        step={step}
        value={value}
        onChange={(event) => {
          const next = Math.max(0, Number(event.target.value) || 0)
          onChange(max !== undefined ? Math.min(max, next) : next)
        }}
        className={inputClass}
      />
    </label>
  )
}

function Result({
  label,
  value,
  hint,
  tone = 'neutral',
}: {
  label: string
  value: string
  hint?: string
  tone?: 'neutral' | 'warning' | 'danger'
}) {
  const toneClass =
    tone === 'danger'
      ? 'border-red-200 bg-red-50'
      : tone === 'warning'
        ? 'border-orange-200 bg-orange-50'
        : 'border-mist bg-paper'
  return (
    <div className={['rounded-lg border p-4', toneClass].join(' ')}>
      <p className="text-xs text-graphite">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums text-ink">{value}</p>
      {hint ? <p className="mt-1 text-xs text-graphite">{hint}</p> : null}
    </div>
  )
}
