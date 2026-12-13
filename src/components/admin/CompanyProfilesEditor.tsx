import { Building2, ExternalLink, Loader2, Plus, Save, Trash2 } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  deleteDividend,
  listCompanyProfiles,
  listDividends,
  saveCompanyProfile,
  saveDividend,
  type CompanyProfile,
  type Dividend,
} from '../../lib/annuaire'
import { toFrenchError } from '../../lib/errors'

type Row = CompanyProfile & { name: string }

const input = 'focus-ring w-full rounded-md border border-mist px-3 py-2 text-sm text-ink'

/** Présentation et site web des sociétés cotées (fiches « Marchés »), éditeur et admin. */
export function CompanyProfilesEditor() {
  const [rows, setRows] = useState<Row[]>([])
  const [symbol, setSymbol] = useState('')
  const [description, setDescription] = useState('')
  const [website, setWebsite] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)
  const [dividends, setDividends] = useState<Dividend[]>([])
  const [dividendForm, setDividendForm] = useState({ year: '', amount: '', paymentDate: '' })
  const [dividendMessage, setDividendMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!symbol) return
    listDividends(symbol)
      .then(setDividends)
      .catch(() => setDividends([]))
  }, [symbol])

  const addDividend = async () => {
    setDividendMessage(null)
    const year = Number(dividendForm.year)
    const amount = Number(dividendForm.amount.replace(/\s/g, '').replace(',', '.'))
    if (!Number.isInteger(year) || year < 1990 || year > 2100) {
      setDividendMessage('Indiquez l’exercice (ex. 2025).')
      return
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setDividendMessage('Indiquez le montant net par action, en FCFA.')
      return
    }
    try {
      await saveDividend({
        symbol,
        fiscal_year: year,
        amount,
        payment_date: dividendForm.paymentDate || null,
      })
      setDividends(await listDividends(symbol))
      setDividendForm({ year: '', amount: '', paymentDate: '' })
    } catch (caught) {
      setDividendMessage(toFrenchError(caught, 'Le dividende n’a pas pu être enregistré.'))
    }
  }

  const removeDividend = async (dividend: Dividend) => {
    if (!window.confirm(`Supprimer le dividende de l’exercice ${dividend.fiscal_year} ?`)) return
    try {
      await deleteDividend(dividend.id)
      setDividends((current) => current.filter((item) => item.id !== dividend.id))
    } catch (caught) {
      setDividendMessage(toFrenchError(caught))
    }
  }

  useEffect(() => {
    listCompanyProfiles()
      .then((list) => {
        setRows(list)
        if (list[0]) select(list[0])
      })
      .catch((caught) => setMessage({ type: 'error', text: toFrenchError(caught) }))
  }, [])

  function select(row: Row) {
    setSymbol(row.symbol)
    setDescription(row.description ?? '')
    setWebsite(row.website ?? '')
    setMessage(null)
  }

  const missing = rows.filter((row) => !row.website).length

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setMessage(null)
    let site = website.trim()
    if (site && !/^https?:\/\//i.test(site)) site = `https://${site}`
    if (site.startsWith('http://')) site = site.replace('http://', 'https://')
    setBusy(true)
    try {
      const profile = { symbol, description: description.trim() || null, website: site || null }
      await saveCompanyProfile(profile)
      setRows((current) => current.map((row) => (row.symbol === symbol ? { ...row, ...profile } : row)))
      setWebsite(site)
      setMessage({ type: 'success', text: `Fiche ${symbol} enregistrée.` })
    } catch (caught) {
      setMessage({ type: 'error', text: toFrenchError(caught, 'La fiche n’a pas pu être enregistrée.') })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      className="mt-6 rounded-lg border border-mist bg-white p-6 shadow-sm"
    >
      <h2 className="flex items-center gap-2 text-2xl font-semibold text-ink">
        <Building2 className="h-6 w-6 text-gold-deep" aria-hidden="true" />
        Fiches des sociétés cotées
      </h2>
      <p className="mt-2 text-sm leading-6 text-graphite">
        Présentation et site officiel affichés sur la fiche de chaque société (page « Marchés »).
        {missing
          ? ` ${missing} société${missing > 1 ? 's n’ont' : ' n’a'} pas encore de site web renseigné.`
          : ''}
      </p>

      <div className="mt-4 grid gap-4">
        <label className="grid gap-1 text-sm font-semibold text-ink">
          Société
          <select
            value={symbol}
            onChange={(event) => {
              const row = rows.find((item) => item.symbol === event.target.value)
              if (row) select(row)
            }}
            className={input}
          >
            {rows.map((row) => (
              <option key={row.symbol} value={row.symbol}>
                {row.symbol} · {row.name}
                {row.website ? '' : ' (site à compléter)'}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold text-ink">
          Activité (quelques phrases simples)
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={1200}
            rows={4}
            className={input}
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold text-ink">
          Site officiel
          <input
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            placeholder="https://www.exemple.com"
            inputMode="url"
            className={input}
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy || !symbol}
          className="focus-ring inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-midnight disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          Enregistrer la fiche
        </button>
        {symbol ? (
          <Link
            to={`/marches/actions/${symbol}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-gold-deep hover:underline"
          >
            Voir la fiche
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      <fieldset className="mt-6 border-t border-mist pt-5">
        <legend className="text-sm font-semibold text-ink">Dividendes de {symbol}</legend>
        <p className="mt-1 text-xs text-graphite">
          Les dividendes publiés par la BRVM (avis de paiement) sont importés automatiquement chaque soir.
          Saisissez ici ceux qui manquent : montant net par action et date de paiement. Le même exercice saisi
          deux fois est corrigé.
        </p>
        {dividends.length ? (
          <ul className="mt-3 divide-y divide-mist rounded-md border border-mist text-sm">
            {dividends.map((dividend) => (
              <li key={dividend.id} className="flex items-center justify-between gap-3 px-3 py-2">
                <span>
                  <strong>{dividend.fiscal_year}</strong> · {dividend.amount.toLocaleString('fr-FR')} F
                  {dividend.payment_date
                    ? ` · payé le ${new Date(`${dividend.payment_date}T12:00:00`).toLocaleDateString('fr-FR')}`
                    : ''}
                  {dividend.source === 'brvm' ? (
                    <span className="ml-2 rounded bg-mist px-1.5 py-0.5 text-xs text-graphite">
                      avis BRVM
                    </span>
                  ) : null}
                </span>
                <button
                  type="button"
                  onClick={() => void removeDividend(dividend)}
                  className="focus-ring rounded p-1 text-graphite hover:text-ink"
                  aria-label={`Supprimer le dividende ${dividend.fiscal_year}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-3 grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] items-end gap-2">
          <label className="grid gap-1 text-xs font-medium text-graphite">
            Exercice
            <input
              inputMode="numeric"
              placeholder="2025"
              value={dividendForm.year}
              onChange={(event) => setDividendForm((form) => ({ ...form, year: event.target.value }))}
              className={input}
            />
          </label>
          <label className="grid gap-1 text-xs font-medium text-graphite">
            Montant net (F)
            <input
              inputMode="decimal"
              placeholder="1 707,20"
              value={dividendForm.amount}
              onChange={(event) => setDividendForm((form) => ({ ...form, amount: event.target.value }))}
              className={input}
            />
          </label>
          <label className="grid gap-1 text-xs font-medium text-graphite">
            Date de paiement
            <input
              type="date"
              value={dividendForm.paymentDate}
              onChange={(event) => setDividendForm((form) => ({ ...form, paymentDate: event.target.value }))}
              className={input}
            />
          </label>
          <button
            type="button"
            onClick={() => void addDividend()}
            className="focus-ring inline-flex h-10 items-center gap-1 rounded-md border border-mist px-3 text-sm font-semibold text-ink hover:border-gold"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Ajouter</span>
          </button>
        </div>
        {dividendMessage ? <p className="mt-2 text-sm text-red-700">{dividendMessage}</p> : null}
      </fieldset>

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
