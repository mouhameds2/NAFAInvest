import { AlertTriangle, Loader2, Plus, Settings, Wallet } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { IdeasTab } from '../../components/virtual/IdeasTab'
import { PROFILE_LABELS, type IdeaProfile } from '../../lib/investmentIdeas'
import { ImportTab } from '../../components/virtual/ImportTab'
import { OperationForm, type OperationPreset } from '../../components/virtual/OperationForm'
import { AnalysisTab, CompaniesTab, HistoryList, SummaryTab } from '../../components/virtual/PortfolioTabs'
import { inputClass, Panel } from '../../components/virtual/shared'
import { useAuth } from '../../context/AuthContext'
import { toFrenchError } from '../../lib/errors'
import {
  cashShortfall,
  companyHealth,
  computePortfolio,
  type CompanyFacts,
  type Market,
  type VirtualTransaction,
} from '../../lib/virtualPortfolio'
import {
  addTransactions,
  createPortfolio,
  deletePortfolio,
  deleteTransaction,
  listPortfolios,
  listTransactions,
  loadBenchmark,
  loadCompanyFacts,
  loadMarket,
  updatePortfolio,
  type VirtualPortfolio,
} from '../../lib/virtualPortfolioApi'

type Tab = 'synthese' | 'operations' | 'analyse' | 'societes' | 'pistes' | 'import'

const TABS: { id: Tab; label: string }[] = [
  { id: 'synthese', label: 'Synthèse' },
  { id: 'operations', label: 'Passer un ordre' },
  { id: 'analyse', label: 'Analyse' },
  { id: 'societes', label: 'Santé des sociétés' },
  { id: 'pistes', label: 'Pistes à étudier' },
  { id: 'import', label: 'Importer' },
]

const today = () => new Date().toISOString().slice(0, 10)

const parseAmount = (value: string) => {
  const cleaned = value.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.')
  return cleaned ? Number(cleaned) : 0
}

export function VirtualPortfoliosPage() {
  const { profile, latestDiagnostic } = useAuth()
  // Abonnés et équipe : illimité. Comptes gratuits : 1 portefeuille, 3 titres, pas d'import.
  const fullAccess = Boolean(
    profile && ((profile.roles?.length ?? 0) > 0 || profile.subscription_plan !== 'free'),
  )

  const [portfolios, setPortfolios] = useState<VirtualPortfolio[] | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const [transactions, setTransactions] = useState<VirtualTransaction[]>([])
  const [market, setMarket] = useState<Market | null>(null)
  const [facts, setFacts] = useState<Map<string, CompanyFacts>>(new Map())
  const [factsLoading, setFactsLoading] = useState(false)
  const [benchmark, setBenchmark] = useState<Awaited<ReturnType<typeof loadBenchmark>>>(null)
  const [tab, setTab] = useState<Tab>('synthese')
  const [preset, setPreset] = useState<OperationPreset>(null)
  const [ideasPreset, setIdeasPreset] = useState<{ profile?: IdeaProfile; islamic?: boolean }>({})
  const [creating, setCreating] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [error, setError] = useState('')

  const selected = portfolios?.find((portfolio) => portfolio.id === selectedId) ?? null

  // Arrivée depuis une fiche société : ?ordre=achat|vente&titre=CODE&portefeuille=ID
  const [searchParams, setSearchParams] = useSearchParams()
  // ou depuis un portefeuille modèle : ?portefeuille=ID&onglet=pistes&profil=…&islamique=1
  useEffect(() => {
    if (!portfolios || searchParams.size === 0) return
    const order = searchParams.get('ordre')
    const symbol = searchParams.get('titre')
    const wanted = searchParams.get('portefeuille')
    if (wanted && portfolios.some((portfolio) => portfolio.id === wanted)) setSelectedId(wanted)
    if ((order === 'achat' || order === 'vente') && symbol) {
      setPreset({ kind: order, instrument: 'action', symbol })
      setTab('operations')
    } else if (searchParams.get('onglet') === 'pistes') {
      const profile = searchParams.get('profil')
      setIdeasPreset({
        profile: profile && profile in PROFILE_LABELS ? (profile as IdeaProfile) : undefined,
        islamic: searchParams.get('islamique') === '1' ? true : undefined,
      })
      setTab('pistes')
    }
    setSearchParams({}, { replace: true })
  }, [portfolios, searchParams, setSearchParams])

  const refreshPortfolios = useCallback(async (keep?: string) => {
    const list = await listPortfolios()
    setPortfolios(list)
    setSelectedId(
      (current) => keep ?? (list.some((item) => item.id === current) ? current : (list[0]?.id ?? '')),
    )
  }, [])

  useEffect(() => {
    Promise.all([refreshPortfolios(), loadMarket().then(setMarket)]).catch((caught) =>
      setError(toFrenchError(caught)),
    )
  }, [refreshPortfolios])

  const refreshTransactions = useCallback(async () => {
    if (!selectedId) {
      setTransactions([])
      return
    }
    try {
      setTransactions(await listTransactions(selectedId))
    } catch (caught) {
      setError(toFrenchError(caught))
    }
  }, [selectedId])

  useEffect(() => {
    void refreshTransactions()
  }, [refreshTransactions])

  const summary = useMemo(
    () => (market ? computePortfolio(transactions, market) : null),
    [market, transactions],
  )

  // Données publiques des sociétés détenues et comparaison au BRVM Composite.
  const actionSymbols = useMemo(
    () =>
      (summary?.positions ?? [])
        .filter((position) => position.instrument === 'action')
        .map((position) => position.symbol)
        .sort()
        .join(','),
    [summary],
  )
  useEffect(() => {
    const symbols = actionSymbols ? actionSymbols.split(',') : []
    setFactsLoading(true)
    loadCompanyFacts(symbols)
      .then(setFacts)
      .catch(() => setFacts(new Map()))
      .finally(() => setFactsLoading(false))
  }, [actionSymbols])

  useEffect(() => {
    if (!selected) return
    const since =
      summary?.firstDate && summary.firstDate < selected.started_on ? summary.firstDate : selected.started_on
    loadBenchmark(since)
      .then(setBenchmark)
      .catch(() => setBenchmark(null))
  }, [selected, summary?.firstDate])

  const health = useMemo(
    () =>
      (summary?.positions ?? [])
        .filter((position) => position.instrument === 'action')
        .map((position) => companyHealth(position, facts.get(position.symbol), today())),
    [facts, summary],
  )

  const removeTransaction = async (transaction: VirtualTransaction) => {
    const remaining = transactions.filter((item) => item.id !== transaction.id)
    if (cashShortfall(transactions, remaining) > 0) {
      setError(
        'Suppression impossible : sans cette opération, les achats enregistrés dépasseraient les liquidités disponibles. Supprime d’abord les achats concernés.',
      )
      return
    }
    setError('')
    try {
      await deleteTransaction(transaction.id)
      await refreshTransactions()
    } catch (caught) {
      setError(toFrenchError(caught))
    }
  }

  if (error && !portfolios) {
    return <p className="rounded-md bg-red-50 p-4 text-sm text-red-700">{error}</p>
  }
  if (!portfolios || !market) {
    return (
      <p className="flex items-center gap-2 p-6 text-sm text-graphite">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Chargement de vos portefeuilles…
      </p>
    )
  }

  const canCreate = fullAccess || portfolios.length === 0

  return (
    // min-w-0 : un tableau large défile dans son cadre au lieu d’élargir la page (mobile).
    <div className="grid min-w-0 gap-6 [&>*]:min-w-0">
      <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase text-gold-deep">Portefeuilles virtuels</p>
        <h1 className="mt-2 text-2xl font-semibold text-ink sm:text-3xl">
          Suivez vos placements comme sur votre compte-titres.
        </h1>
        <p className="mt-3 text-sm leading-6 text-graphite">
          Reproduisez vos positions réelles (actions, obligations, OPCVM et liquidités) : NAFA Invest les
          valorise au dernier cours de la BRVM, analyse la répartition et suit l’état des sociétés. Aucun
          ordre n’est transmis à une SGI.
        </p>
        {!fullAccess ? (
          <p className="mt-4 rounded-md bg-gold/10 p-3 text-sm text-ink">
            Compte gratuit : 1 portefeuille et 3 titres différents, sans import de relevé.{' '}
            <Link
              to="/dashboard/abonnement"
              className="font-semibold text-gold-deep underline-offset-2 hover:underline"
            >
              Passer à un abonnement
            </Link>{' '}
            pour un usage illimité.
          </p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {portfolios.length ? (
        <div className="flex flex-wrap items-center gap-3">
          <label className="sr-only" htmlFor="portfolio-select">
            Portefeuille
          </label>
          <select
            id="portfolio-select"
            value={selectedId}
            onChange={(event) => {
              setSelectedId(event.target.value)
              setShowSettings(false)
            }}
            className={`${inputClass} w-auto min-w-[200px] font-semibold`}
          >
            {portfolios.map((portfolio) => (
              <option key={portfolio.id} value={portfolio.id}>
                {portfolio.name}
              </option>
            ))}
          </select>
          {canCreate ? (
            <button
              type="button"
              onClick={() => setCreating((value) => !value)}
              className="focus-ring inline-flex h-10 items-center gap-2 rounded-md bg-gold px-4 text-sm font-semibold text-ink hover:bg-gold-deep hover:text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nouveau portefeuille
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setShowSettings((value) => !value)}
            className="focus-ring inline-flex h-10 items-center gap-2 rounded-md border border-mist bg-white px-4 text-sm font-semibold text-ink hover:border-gold"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            Réglages
          </button>
        </div>
      ) : null}

      {creating || !portfolios.length ? (
        <CreatePortfolio
          first={!portfolios.length}
          onCancel={portfolios.length ? () => setCreating(false) : undefined}
          onCreated={async (id) => {
            setCreating(false)
            await refreshPortfolios(id)
            setTab('synthese')
          }}
        />
      ) : null}

      {selected && showSettings ? (
        <PortfolioSettings
          portfolio={selected}
          onSaved={async () => {
            setShowSettings(false)
            await refreshPortfolios(selected.id)
          }}
          onDeleted={async () => {
            setShowSettings(false)
            await refreshPortfolios()
          }}
        />
      ) : null}

      {selected && summary ? (
        <>
          <nav
            className="-mx-4 flex gap-1 overflow-x-auto border-b border-ink px-4 sm:mx-0 sm:px-0"
            aria-label="Sections du portefeuille"
          >
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={[
                  'focus-ring whitespace-nowrap rounded-t-md border border-b-0 px-4 py-2 text-sm font-semibold',
                  tab === item.id
                    ? 'border-ink bg-ink text-white'
                    : 'border-mist bg-paper text-ink hover:bg-white',
                ].join(' ')}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {tab === 'synthese' && summary.cash > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gold/60 bg-gold/10 px-4 py-3 text-sm text-ink">
              <span>Ce portefeuille a des liquidités non placées.</span>
              <button
                type="button"
                onClick={() => setTab('pistes')}
                className="focus-ring rounded-md bg-ink px-3 py-1.5 font-semibold text-white hover:bg-midnight"
              >
                Voir les pistes à étudier
              </button>
            </div>
          ) : null}
          {tab === 'synthese' ? (
            <SummaryTab
              summary={summary}
              onSell={(position) => {
                setPreset({ kind: 'vente', instrument: position.instrument, symbol: position.symbol })
                setTab('operations')
              }}
            />
          ) : null}
          {tab === 'operations' ? (
            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] [&>*]:min-w-0">
              <Panel title="Nouvel ordre">
                <OperationForm
                  portfolio={selected}
                  market={market}
                  transactions={transactions}
                  summary={summary}
                  limited={!fullAccess}
                  preset={preset}
                  onSaved={() => {
                    setPreset(null)
                    void refreshTransactions()
                  }}
                />
              </Panel>
              <Panel title="Historique">
                <HistoryList transactions={transactions} onDelete={removeTransaction} />
              </Panel>
            </div>
          ) : null}
          {tab === 'analyse' ? <AnalysisTab summary={summary} benchmark={benchmark} /> : null}
          {tab === 'societes' ? <CompaniesTab health={health} loading={factsLoading} /> : null}
          {tab === 'pistes' && market ? (
            <IdeasTab
              market={market}
              summary={summary}
              diagnostic={latestDiagnostic}
              allowed={fullAccess}
              initialProfile={ideasPreset.profile}
              initialIslamic={ideasPreset.islamic}
            />
          ) : null}
          {tab === 'import' ? (
            <ImportTab
              portfolio={selected}
              market={market}
              allowed={fullAccess}
              existing={transactions}
              onImported={() => {
                void refreshTransactions()
                setTab('synthese')
              }}
            />
          ) : null}

          <p className="flex gap-2 text-xs leading-5 text-graphite">
            <AlertTriangle className="h-4 w-4 flex-none text-gold-deep" aria-hidden="true" />
            Portefeuille virtuel à but pédagogique : les valorisations utilisent le dernier cours publié par
            la BRVM (ou le prix que vous avez saisi). Les analyses sont des constats, pas des conseils en
            investissement.
          </p>
        </>
      ) : null}
    </div>
  )
}

function CreatePortfolio({
  first,
  onCancel,
  onCreated,
}: {
  first: boolean
  onCancel?: () => void
  onCreated: (id: string) => void
}) {
  const [name, setName] = useState(first ? 'Mon compte-titres' : '')
  const [startedOn, setStartedOn] = useState(today())
  const [capital, setCapital] = useState('')
  const [feeRate, setFeeRate] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    const amount = parseAmount(capital)
    const rate = parseAmount(feeRate)
    if (!name.trim()) return setError('Donnez un nom au portefeuille.')
    if (Number.isNaN(amount) || amount < 0) return setError('Montant de départ invalide.')
    if (Number.isNaN(rate) || rate < 0 || rate > 10) return setError('Taux de frais entre 0 et 10 %.')
    setBusy(true)
    try {
      const portfolio = await createPortfolio({ name: name.trim(), started_on: startedOn, fee_rate: rate })
      if (amount > 0) {
        await addTransactions(portfolio.id, [
          {
            kind: 'versement',
            instrument: null,
            symbol: null,
            label: null,
            quantity: null,
            price: null,
            fees: 0,
            amount,
            trade_date: startedOn,
            note: 'Capital de départ',
          },
        ])
      }
      onCreated(portfolio.id)
    } catch (caught) {
      setError(toFrenchError(caught))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Panel title={first ? 'Créer votre premier portefeuille' : 'Nouveau portefeuille'}>
      <form onSubmit={submit} className="grid gap-4">
        {first ? (
          <p className="flex gap-2 text-sm leading-6 text-graphite">
            <Wallet className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
            Indiquez l’argent versé sur votre compte-titres au départ : vos achats seront pris sur ces
            liquidités.
          </p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium text-ink">
            Nom
            <input
              value={name}
              maxLength={60}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-ink">
            Date de départ
            <input
              type="date"
              value={startedOn}
              max={today()}
              onChange={(event) => setStartedOn(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-ink">
            Capital de départ (F)
            <input
              inputMode="decimal"
              value={capital}
              onChange={(event) => setCapital(event.target.value)}
              placeholder="Ex. 2 000 000"
              className={inputClass}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-ink">
            Frais de courtage (% par ordre, facultatif)
            <input
              inputMode="decimal"
              value={feeRate}
              onChange={(event) => setFeeRate(event.target.value)}
              placeholder="Ex. 1,2"
              className={inputClass}
            />
          </label>
        </div>
        {error ? (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={busy}
            className="focus-ring inline-flex h-11 items-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white hover:bg-midnight disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            Créer le portefeuille
          </button>
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="focus-ring h-11 rounded-md border border-mist px-5 text-sm font-semibold text-ink"
            >
              Annuler
            </button>
          ) : null}
        </div>
      </form>
    </Panel>
  )
}

function PortfolioSettings({
  portfolio,
  onSaved,
  onDeleted,
}: {
  portfolio: VirtualPortfolio
  onSaved: () => void
  onDeleted: () => void
}) {
  const [name, setName] = useState(portfolio.name)
  const [startedOn, setStartedOn] = useState(portfolio.started_on)
  const [feeRate, setFeeRate] = useState(
    portfolio.fee_rate ? String(portfolio.fee_rate).replace('.', ',') : '',
  )
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const save = async (event: FormEvent) => {
    event.preventDefault()
    const rate = parseAmount(feeRate)
    if (!name.trim() || Number.isNaN(rate) || rate < 0 || rate > 10) {
      setError('Vérifiez le nom et le taux de frais (0 à 10 %).')
      return
    }
    setBusy(true)
    try {
      await updatePortfolio(portfolio.id, { name: name.trim(), started_on: startedOn, fee_rate: rate })
      onSaved()
    } catch (caught) {
      setError(toFrenchError(caught))
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    setBusy(true)
    try {
      await deletePortfolio(portfolio.id)
      onDeleted()
    } catch (caught) {
      setError(toFrenchError(caught))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Panel title={`Réglages · ${portfolio.name}`}>
      <form onSubmit={save} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="grid gap-1 text-sm font-medium text-ink">
            Nom
            <input
              value={name}
              maxLength={60}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-ink">
            Date de départ
            <input
              type="date"
              value={startedOn}
              onChange={(event) => setStartedOn(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-ink">
            Frais de courtage (%)
            <input
              inputMode="decimal"
              value={feeRate}
              onChange={(event) => setFeeRate(event.target.value)}
              className={inputClass}
            />
          </label>
        </div>
        {error ? (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={busy}
            className="focus-ring h-10 rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-midnight disabled:opacity-60"
          >
            Enregistrer
          </button>
          {confirmDelete ? (
            <>
              <button
                type="button"
                onClick={remove}
                disabled={busy}
                className="focus-ring h-10 rounded-md bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
              >
                Confirmer : supprimer le portefeuille et ses opérations
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="focus-ring h-10 rounded-md border border-mist px-4 text-sm font-semibold text-ink"
              >
                Annuler
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="focus-ring h-10 rounded-md border border-red-200 px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              Supprimer le portefeuille
            </button>
          )}
        </div>
      </form>
    </Panel>
  )
}
