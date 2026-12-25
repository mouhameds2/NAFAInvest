import { Loader2, Plus } from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useAuth } from '../../context/AuthContext'
import { toFrenchError } from '../../lib/errors'
import { islamicIssue, wantsIslamicFinance } from '../../lib/islamicScreening'
import {
  cashShortfall,
  heldQuantity,
  INSTRUMENT_LABELS,
  type Instrument,
  type Market,
  type PortfolioSummary,
  type TransactionKind,
  type VirtualTransaction,
} from '../../lib/virtualPortfolio'
import { addTransactions, type NewTransaction, type VirtualPortfolio } from '../../lib/virtualPortfolioApi'
import { IslamicWarning } from './IslamicWarning'
import { inputClass, money } from './shared'

const KINDS: { value: TransactionKind; label: string }[] = [
  { value: 'achat', label: 'Achat' },
  { value: 'vente', label: 'Vente' },
  { value: 'versement', label: 'Versement (ajout d’argent)' },
  { value: 'retrait', label: 'Retrait d’argent' },
  { value: 'dividende', label: 'Dividende ou coupon reçu' },
  { value: 'frais', label: 'Frais (droits de garde, tenue de compte…)' },
  { value: 'vl', label: 'Nouvelle valeur liquidative d’un OPCVM' },
]

const today = () => new Date().toISOString().slice(0, 10)

const parse = (value: string) => {
  const cleaned = value.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.')
  if (!cleaned) return null
  const number = Number(cleaned)
  return Number.isFinite(number) ? number : NaN
}

export type OperationPreset = { kind: TransactionKind; instrument: Instrument; symbol: string } | null

/** Saisie d'une opération : achat, vente, mouvement de liquidités ou VL d'OPCVM. */
export function OperationForm({
  portfolio,
  market,
  transactions,
  summary,
  limited,
  preset,
  onSaved,
}: {
  portfolio: VirtualPortfolio
  market: Market
  transactions: VirtualTransaction[]
  summary: PortfolioSummary
  limited: boolean
  preset: OperationPreset
  onSaved: () => void
}) {
  const [kind, setKind] = useState<TransactionKind>('achat')
  const [instrument, setInstrument] = useState<Instrument>('action')
  const [symbol, setSymbol] = useState('')
  const [quantity, setQuantity] = useState('')
  const [price, setPrice] = useState('')
  const [fees, setFees] = useState('')
  const [feesTouched, setFeesTouched] = useState(false)
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(today())
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)
  const [islamicConfirmed, setIslamicConfirmed] = useState(false)
  const { latestDiagnostic } = useAuth()
  const islamicChoice = wantsIslamicFinance(latestDiagnostic)

  useEffect(() => {
    if (!preset) return
    setKind(preset.kind)
    setInstrument(preset.instrument)
    setSymbol(preset.symbol)
  }, [preset])

  const isTrade = kind === 'achat' || kind === 'vente'

  // Finance islamique choisie au diagnostic : avertir avant un achat non conforme.
  const islamicWarning = useMemo(() => {
    if (!islamicChoice || kind !== 'achat' || !symbol) return null
    if (instrument === 'action') {
      const company = market.companies.get(symbol)
      return islamicIssue({ instrument, symbol, sector: company?.sector, name: company?.name })
    }
    const name = instrument === 'obligation' ? (market.bonds.get(symbol)?.name ?? symbol) : symbol
    return islamicIssue({ instrument, name })
  }, [instrument, islamicChoice, kind, market, symbol])

  useEffect(() => setIslamicConfirmed(false), [instrument, kind, symbol])
  const held = summary.positions

  // Titres proposés : tout le marché pour un achat, les titres détenus pour une vente.
  const options = useMemo(() => {
    if (kind === 'vente') {
      return held
        .filter((position) => position.instrument === instrument)
        .map((position) => ({ value: position.symbol, label: position.name }))
    }
    if (kind === 'vl') {
      return held
        .filter((position) => position.instrument === 'opcvm')
        .map((position) => ({ value: position.symbol, label: position.name }))
    }
    if (instrument === 'action') {
      return [...market.companies.values()].map((company) => ({
        value: company.symbol,
        label: `${company.symbol} · ${company.name}`,
      }))
    }
    if (instrument === 'obligation') {
      return [...market.bonds.values()]
        .filter((bond) => !bond.end_year || bond.end_year >= new Date().getFullYear())
        .map((bond) => ({ value: bond.code, label: `${bond.code} · ${bond.name}` }))
    }
    return [...market.funds.values()].map((fund) => ({ value: fund.name, label: fund.name }))
  }, [held, instrument, kind, market])

  // Prix proposé : dernier cours connu (action, obligation) ou VL retenue (OPCVM).
  useEffect(() => {
    if (!symbol || !(isTrade || kind === 'vl')) return
    const position = held.find((item) => item.symbol === symbol)
    const marketPrice =
      instrument === 'action'
        ? market.companies.get(symbol)?.last_price
        : instrument === 'obligation'
          ? market.bonds.get(symbol)?.price
          : null
    const suggestion = marketPrice ?? position?.price ?? null
    setPrice(suggestion ? String(suggestion).replace('.', ',') : '')
  }, [held, instrument, isTrade, kind, market, symbol])

  // Frais de courtage proposés selon le taux du portefeuille.
  useEffect(() => {
    if (feesTouched || !isTrade) return
    const q = parse(quantity)
    const p = parse(price)
    if (q && p && portfolio.fee_rate > 0) {
      setFees(String(Math.round((q * p * portfolio.fee_rate) / 100)))
    } else if (!portfolio.fee_rate) {
      setFees('')
    }
  }, [feesTouched, isTrade, portfolio.fee_rate, price, quantity])

  const q = parse(quantity)
  const p = parse(price)
  const f = parse(fees) ?? 0
  const total = q && p ? q * p + (kind === 'achat' ? f : -f) : null

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setMessage(null)
    try {
      let transaction: NewTransaction
      if (isTrade) {
        if (!symbol) throw new Error('Choisissez un titre.')
        if (islamicWarning && !islamicConfirmed) {
          throw new Error('Confirme l’ordre sous l’avertissement « finance islamique » pour l’enregistrer.')
        }
        if (!q || q <= 0 || Number.isNaN(q)) throw new Error('Indiquez une quantité positive.')
        if (p === null || Number.isNaN(p) || p < 0) throw new Error('Indiquez le prix unitaire.')
        if (Number.isNaN(f) || f < 0) throw new Error('Frais invalides.')
        if (kind === 'vente') {
          const available = heldQuantity(transactions, symbol, market)
          if (q > available + 1e-9)
            throw new Error(`Vous ne détenez que ${available} titre(s) de ce produit.`)
        }
        const label = options.find((option) => option.value === symbol)?.label ?? symbol
        transaction = {
          kind,
          instrument,
          symbol,
          label,
          quantity: q,
          price: p,
          fees: f,
          amount: null,
          trade_date: date,
          note: note.trim() || null,
        }
      } else if (kind === 'vl') {
        if (!symbol) throw new Error('Choisissez le fonds.')
        if (!p || Number.isNaN(p) || p <= 0) throw new Error('Indiquez la valeur liquidative.')
        transaction = {
          kind,
          instrument: 'opcvm',
          symbol,
          label: symbol,
          quantity: null,
          price: p,
          fees: 0,
          amount: null,
          trade_date: date,
          note: note.trim() || null,
        }
      } else {
        const a = parse(amount)
        if (!a || Number.isNaN(a) || a <= 0) throw new Error('Indiquez un montant positif.')
        transaction = {
          kind,
          instrument: null,
          symbol: null,
          label: null,
          quantity: null,
          price: null,
          fees: 0,
          amount: a,
          trade_date: date,
          note: note.trim() || null,
        }
      }
      // On n'investit (ni ne retire) que l'argent disponible à la date de l'opération.
      if (kind === 'achat' || kind === 'retrait' || kind === 'frais') {
        const pending = { ...transaction, id: 'nouvelle', created_at: '9999' } as VirtualTransaction
        const missing = cashShortfall(transactions, [...transactions, pending])
        if (missing > 0) {
          throw new Error(
            `Liquidités insuffisantes : il manque ${money(missing)} (disponible : ${money(Math.max(0, summary.cash))}). Enregistre d’abord un versement d’argent, à une date antérieure ou égale à celle de l’ordre.`,
          )
        }
      }
      setBusy(true)
      await addTransactions(portfolio.id, [transaction])
      setMessage({ type: 'success', text: 'Ordre enregistré.' })
      setQuantity('')
      setAmount('')
      setFees('')
      setFeesTouched(false)
      setNote('')
      onSaved()
    } catch (error) {
      setMessage({ type: 'error', text: toFrenchErrorOr(error) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-ink">
          Opération
          <select
            value={kind}
            onChange={(event) => {
              setKind(event.target.value as TransactionKind)
              setSymbol('')
              if (event.target.value === 'vl') setInstrument('opcvm')
              setMessage(null)
            }}
            className={inputClass}
          >
            {KINDS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        {isTrade ? (
          <label className="grid gap-1 text-sm font-medium text-ink">
            Type de produit
            <select
              value={instrument}
              onChange={(event) => {
                setInstrument(event.target.value as Instrument)
                setSymbol('')
              }}
              className={inputClass}
            >
              {(Object.keys(INSTRUMENT_LABELS) as Instrument[]).map((item) => (
                <option key={item} value={item}>
                  {INSTRUMENT_LABELS[item]}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {isTrade || kind === 'vl' ? (
        <label className="grid gap-1 text-sm font-medium text-ink">
          {kind === 'vl' ? 'Fonds' : 'Titre'}
          <select value={symbol} onChange={(event) => setSymbol(event.target.value)} className={inputClass}>
            <option value="">
              {options.length
                ? 'Choisir…'
                : kind === 'achat'
                  ? 'Aucun titre disponible'
                  : 'Aucun titre détenu'}
            </option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {limited && kind === 'achat' ? (
            <span className="text-xs font-normal text-graphite">
              Sans abonnement : 3 titres différents au maximum dans le portefeuille.
            </span>
          ) : null}
        </label>
      ) : null}

      {isTrade ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="grid gap-1 text-sm font-medium text-ink">
            Quantité
            <input
              inputMode="decimal"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-ink">
            {instrument === 'opcvm' ? 'Valeur liquidative (F)' : 'Prix unitaire (F)'}
            <input
              inputMode="decimal"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-ink">
            Frais (F)
            <input
              inputMode="decimal"
              value={fees}
              onChange={(event) => {
                setFees(event.target.value)
                setFeesTouched(true)
              }}
              placeholder={portfolio.fee_rate ? `${portfolio.fee_rate} %` : '0'}
              className={inputClass}
            />
          </label>
        </div>
      ) : kind === 'vl' ? (
        <label className="grid gap-1 text-sm font-medium text-ink sm:max-w-xs">
          Valeur liquidative (F)
          <input
            inputMode="decimal"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className={inputClass}
          />
        </label>
      ) : (
        <label className="grid gap-1 text-sm font-medium text-ink sm:max-w-xs">
          Montant (F)
          <input
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className={inputClass}
          />
        </label>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-ink">
          Date
          <input
            type="date"
            value={date}
            max={today()}
            onChange={(event) => setDate(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-ink">
          Note (facultatif)
          <input
            value={note}
            maxLength={300}
            onChange={(event) => setNote(event.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      {total !== null && isTrade ? (
        <p className="text-sm text-graphite">
          {kind === 'achat' ? 'Montant débité' : 'Montant crédité'} :{' '}
          <strong className="text-ink">{money(total)}</strong> · Liquidités disponibles :{' '}
          <span
            className={kind === 'achat' && total > summary.cash + 0.5 ? 'font-semibold text-red-700' : ''}
          >
            {money(summary.cash)}
          </span>
        </p>
      ) : null}

      {islamicWarning ? (
        <div className="grid gap-2">
          <IslamicWarning
            reason={`${islamicWarning} Tu as choisi la finance islamique dans ton diagnostic.`}
          />
          <label className="flex items-start gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={islamicConfirmed}
              onChange={(event) => setIslamicConfirmed(event.target.checked)}
              className="mt-1 h-4 w-4 accent-midnight"
            />
            Je confirme cet ordre malgré tout.
          </label>
        </div>
      ) : null}

      {message ? (
        <p
          role={message.type === 'error' ? 'alert' : 'status'}
          className={[
            'rounded-md p-3 text-sm',
            message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-gold/10 text-ink',
          ].join(' ')}
        >
          {message.text}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white hover:bg-midnight disabled:opacity-60 sm:w-fit"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Plus className="h-4 w-4" aria-hidden="true" />
        )}
        Enregistrer l’ordre
      </button>
    </form>
  )
}

/** Garde nos propres messages (déjà en français), traduit le reste. */
function toFrenchErrorOr(error: unknown) {
  return error instanceof Error &&
    /^(Choisissez|Indiquez|Vous ne détenez|Liquidités|Frais invalides|Sans abonnement|Confirme)/.test(
      error.message,
    )
    ? error.message
    : toFrenchError(error)
}
