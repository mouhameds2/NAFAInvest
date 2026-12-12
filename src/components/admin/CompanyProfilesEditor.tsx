import { Building2, ExternalLink, Loader2, Save } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { listCompanyProfiles, saveCompanyProfile, type CompanyProfile } from '../../lib/annuaire'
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
