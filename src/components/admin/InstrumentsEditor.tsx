import { Landmark, Loader2, PieChart, Plus, Save, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { toFrenchError } from '../../lib/errors'
import { SignedNumberInput } from './SignedNumberInput'
import {
  CATEGORY_LABELS,
  listInstruments,
  saveInstruments,
  type InstrumentCategory,
  type MarketInstrument,
} from '../../lib/marketInstruments'

type Row = { id?: string; symbol: string; price: string; rate: string; change: string; asOf: string }

const today = () => new Date().toISOString().slice(0, 10)
const emptyRow = (): Row => ({ symbol: '', price: '', rate: '', change: '', asOf: today() })
const toText = (value: number | null) => (value === null ? '' : String(value).replace('.', ','))

function parseNumber(value: string, label: string): number | null {
  const clean = value.replace(/\s/g, '').replace('−', '-').replace(',', '.').replace('%', '')
  if (!clean) return null
  const parsed = Number(clean)
  if (Number.isNaN(parsed)) throw new Error(`${label} : « ${value} » n’est pas un nombre valide.`)
  return parsed
}

const toRow = (item: MarketInstrument): Row => ({
  id: item.id,
  symbol: item.symbol,
  price: toText(item.price),
  rate: toText(item.rate),
  change: toText(item.change),
  asOf: item.as_of,
})

const HELP: Record<InstrumentCategory, string> = {
  obligation:
    'Indiquez le code de l’obligation (ex. TPCI.041), son dernier cours en FCFA et le taux du coupon. La variation est facultative.',
  opcvm:
    'Indiquez le nom court du fonds (ex. FCP L. OPTIM), sa dernière valeur liquidative en FCFA et sa date. La variation est facultative.',
}

/** Saisie des obligations et OPCVM affichés dans les onglets de la bande défilante. */
export function InstrumentsEditor() {
  const [category, setCategory] = useState<InstrumentCategory>('obligation')
  const [all, setAll] = useState<MarketInstrument[]>([])
  const [rows, setRows] = useState<Row[]>([emptyRow()])
  const [removed, setRemoved] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  const load = useCallback(async () => {
    try {
      setAll(await listInstruments())
    } catch (caughtError) {
      setMessage({ type: 'error', text: toFrenchError(caughtError, 'Impossible de charger la liste.') })
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  // Liste de la catégorie affichée, rechargée à chaque changement d'onglet.
  useEffect(() => {
    const current = all.filter((item) => item.category === category).map(toRow)
    setRows(current.length ? current : [emptyRow()])
    setRemoved([])
  }, [all, category])

  const updateRow = (index: number, field: keyof Row, value: string) =>
    setRows((current) => current.map((row, i) => (i === index ? { ...row, [field]: value } : row)))

  const removeRow = (index: number) => {
    const row = rows[index]
    if (row.id) setRemoved((current) => [...current, row.id as string])
    setRows((current) => (current.length > 1 ? current.filter((_, i) => i !== index) : [emptyRow()]))
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setMessage(null)
    setBusy(true)
    try {
      const filled = rows
        .filter((row) => row.symbol.trim())
        .map((row) => ({
          id: row.id,
          category,
          symbol: row.symbol.trim().toUpperCase(),
          price: parseNumber(row.price, row.symbol),
          rate: parseNumber(row.rate, row.symbol),
          change: parseNumber(row.change, row.symbol),
          as_of: row.asOf || today(),
          position: 0,
        }))
      await saveInstruments(category, filled, removed)
      setMessage({
        type: 'success',
        text: `${CATEGORY_LABELS[category]} enregistrées. Elles apparaissent dans la bande au prochain chargement de page.`,
      })
      await load()
    } catch (caughtError) {
      setMessage({
        type: 'error',
        text:
          caughtError instanceof Error && /nombre valide|figure déjà/.test(caughtError.message)
            ? caughtError.message
            : toFrenchError(caughtError, 'La liste n’a pas pu être enregistrée.'),
      })
    } finally {
      setBusy(false)
    }
  }

  const isBond = category === 'obligation'
  const input =
    'focus-ring w-full rounded-md border border-mist px-2 py-1.5 text-sm text-ink placeholder:text-graphite/60'

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      className="mt-6 rounded-lg border border-mist bg-white p-6 shadow-sm"
    >
      <h2 className="flex items-center gap-2 text-2xl font-semibold text-ink">
        {isBond ? (
          <Landmark className="h-6 w-6 text-gold-deep" aria-hidden="true" />
        ) : (
          <PieChart className="h-6 w-6 text-gold-deep" aria-hidden="true" />
        )}
        Obligations et OPCVM
      </h2>
      <p className="mt-2 text-sm leading-6 text-graphite">
        Ces valeurs s’affichent dans les onglets « Obligations » et « OPCVM » de la bande défilante. Un onglet
        vide n’apparaît pas.
      </p>

      <div role="tablist" className="mt-4 flex gap-2">
        {(['obligation', 'opcvm'] as InstrumentCategory[]).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={category === value}
            onClick={() => setCategory(value)}
            className={[
              'focus-ring rounded-full px-4 py-1.5 text-sm font-semibold',
              category === value ? 'bg-midnight text-white' : 'bg-mist text-ink hover:bg-gold/20',
            ].join(' ')}
          >
            {CATEGORY_LABELS[value]} ({all.filter((item) => item.category === value).length})
          </button>
        ))}
      </div>

      <p className="mt-3 text-sm text-graphite">{HELP[category]}</p>

      <div className="mt-4 space-y-3">
        {rows.map((row, index) => (
          <div
            key={row.id ?? `new-${index}`}
            className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 rounded-md border border-mist p-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end sm:border-0 sm:p-0"
          >
            <label className="col-span-2 text-xs font-medium text-graphite sm:col-span-1">
              {isBond ? 'Code' : 'Fonds'}
              <input
                value={row.symbol}
                onChange={(event) => updateRow(index, 'symbol', event.target.value)}
                placeholder={isBond ? 'TPCI.041' : 'FCP L. OPTIM'}
                className={input}
              />
            </label>
            <label className="text-xs font-medium text-graphite">
              {isBond ? 'Cours (FCFA)' : 'Valeur liquidative'}
              <input
                value={row.price}
                onChange={(event) => updateRow(index, 'price', event.target.value)}
                inputMode="decimal"
                placeholder={isBond ? '10 000' : '15 152,22'}
                className={input}
              />
            </label>
            {isBond ? (
              <label className="text-xs font-medium text-graphite">
                Taux (%)
                <input
                  value={row.rate}
                  onChange={(event) => updateRow(index, 'rate', event.target.value)}
                  inputMode="decimal"
                  placeholder="5,80"
                  className={input}
                />
              </label>
            ) : (
              <span className="hidden sm:block" />
            )}
            <label className="text-xs font-medium text-graphite">
              Variation (%)
              <SignedNumberInput
                value={row.change}
                onChange={(value) => updateRow(index, 'change', value)}
                placeholder="facultatif"
                className={input}
              />
            </label>
            <label className="text-xs font-medium text-graphite">
              {isBond ? 'Date du cours' : 'Date de la VL'}
              <input
                type="date"
                value={row.asOf}
                onChange={(event) => updateRow(index, 'asOf', event.target.value)}
                className={input}
              />
            </label>
            <button
              type="button"
              onClick={() => removeRow(index)}
              className="focus-ring flex items-center justify-center gap-1 rounded-md border border-mist px-2 py-1.5 text-graphite hover:border-gold hover:text-ink"
              aria-label={`Retirer ${row.symbol || 'cette ligne'}`}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span className="text-xs sm:hidden">Retirer</span>
            </button>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setRows((current) => [...current, emptyRow()])}
          className="focus-ring inline-flex items-center gap-2 rounded-md border border-mist px-3 py-2 text-sm font-semibold text-ink hover:border-gold"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Ajouter {isBond ? 'une obligation' : 'un fonds'}
        </button>
        <button
          type="submit"
          disabled={busy}
          className="focus-ring inline-flex items-center gap-2 rounded-md bg-midnight px-4 py-2 text-sm font-semibold text-white hover:bg-ink disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          Enregistrer les {CATEGORY_LABELS[category].toLowerCase()}
        </button>
      </div>

      {message ? (
        <p
          role={message.type === 'error' ? 'alert' : 'status'}
          className={['mt-3 text-sm', message.type === 'error' ? 'text-red-700' : 'text-emerald-700'].join(
            ' ',
          )}
        >
          {message.text}
        </p>
      ) : null}
    </form>
  )
}
