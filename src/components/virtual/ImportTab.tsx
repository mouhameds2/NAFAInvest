import { Download, Loader2, Lock, Upload } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toFrenchError } from '../../lib/errors'
import {
  cashShortfall,
  parsePositionsCsv,
  type ImportedLine,
  type Market,
  type VirtualTransaction,
} from '../../lib/virtualPortfolio'
import { addTransactions, type NewTransaction, type VirtualPortfolio } from '../../lib/virtualPortfolioApi'
import { dateFr, inputClass, money } from './shared'

const TEMPLATE =
  'Titre;Quantité;Prix de revient;Date\nSNTS;20;31500;21/07/2026\nBOAB;50;8685;21/07/2026\nBERNABE;20;1883;21/07/2026\n'

/** Import d'un relevé de positions (CSV), réservé aux abonnés et à l'équipe. */
export function ImportTab({
  portfolio,
  market,
  allowed,
  existing,
  onImported,
}: {
  portfolio: VirtualPortfolio
  market: Market
  allowed: boolean
  /** Opérations déjà enregistrées dans ce portefeuille. */
  existing: VirtualTransaction[]
  onImported: () => void
}) {
  const [text, setText] = useState('')
  const [defaultDate, setDefaultDate] = useState(portfolio.started_on)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  const lines: ImportedLine[] = useMemo(
    () => (text.trim() ? parsePositionsCsv(text, market) : []),
    [market, text],
  )
  const valid = lines.filter((line) => !line.error)
  const total = valid.reduce((sum, line) => sum + (line.quantity ?? 0) * (line.price ?? 0), 0)

  if (!allowed) {
    return (
      <div className="rounded-lg border border-gold/40 bg-gold/10 p-6">
        <p className="flex items-center gap-2 font-semibold text-ink">
          <Lock className="h-5 w-5 text-gold-deep" aria-hidden="true" />
          L’import d’un relevé est réservé aux abonnés.
        </p>
        <p className="mt-2 text-sm leading-6 text-graphite">
          Avec un abonnement, importez en une fois toutes les lignes de votre compte-titres et suivez un
          nombre illimité de portefeuilles et de titres.
        </p>
        <Link
          to="/dashboard/abonnement"
          className="focus-ring mt-4 inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-midnight"
        >
          Voir les abonnements
        </Link>
      </div>
    )
  }

  const readFile = async (file: File) => {
    setMessage(null)
    if (!/\.(csv|txt)$/i.test(file.name)) {
      setMessage({
        type: 'error',
        text: 'Choisissez un fichier .csv. Dans Excel : Fichier › Enregistrer sous › « CSV (séparateur : point-virgule) ».',
      })
      return
    }
    setText(await file.text())
  }

  const confirm = async () => {
    setBusy(true)
    setMessage(null)
    try {
      const transactions: NewTransaction[] = valid.map((line) => ({
        kind: 'achat',
        instrument: line.instrument,
        symbol: line.symbol,
        label: line.name,
        quantity: line.quantity,
        price: line.price,
        fees: 0,
        amount: null,
        trade_date: line.date ?? defaultDate,
        note: 'Import du relevé',
      }))
      // Les achats importés ne peuvent pas dépasser les liquidités : le versement
      // manquant est ajouté à la date du premier achat.
      const asRows = (list: NewTransaction[]) =>
        list.map(
          (item, index) => ({ ...item, id: `import-${index}`, created_at: '9999' }) as VirtualTransaction,
        )
      const missing = Math.ceil(cashShortfall(existing, [...existing, ...asRows(transactions)]))
      if (missing > 0) {
        const first = transactions.map((transaction) => transaction.trade_date).sort()[0] ?? defaultDate
        transactions.unshift({
          kind: 'versement',
          instrument: null,
          symbol: null,
          label: null,
          quantity: null,
          price: null,
          fees: 0,
          amount: missing,
          trade_date: first,
          note: 'Versement correspondant au relevé importé',
        })
      }
      await addTransactions(portfolio.id, transactions)
      setMessage({
        type: 'success',
        text: `${valid.length} ligne${valid.length > 1 ? 's' : ''} importée${valid.length > 1 ? 's' : ''}.`,
      })
      setText('')
      onImported()
    } catch (error) {
      setMessage({ type: 'error', text: toFrenchError(error) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid min-w-0 gap-5 [&>*]:min-w-0">
      <div className="rounded-lg border border-mist bg-white p-5 text-sm leading-6 text-graphite shadow-sm">
        <p className="font-semibold text-ink">Importer les positions de votre compte-titres</p>
        <ol className="mt-2 list-decimal pl-5">
          <li>
            Exportez ou recopiez votre relevé dans Excel avec les colonnes : titre, quantité, prix de revient,
            date.
          </li>
          <li>
            Le titre peut être le code (SNTS, BOAB…), le nom de la société, le code d’une obligation ou le nom
            d’un fonds.
          </li>
          <li>
            Enregistrez au format CSV, puis choisissez le fichier ci-dessous et vérifiez l’aperçu avant
            d’importer.
          </li>
        </ol>
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent(TEMPLATE)}`}
          download="modele-portefeuille-nafa.csv"
          className="focus-ring mt-3 inline-flex items-center gap-1.5 font-semibold text-gold-deep hover:text-ink"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Télécharger le modèle
        </a>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-ink">
          Fichier CSV
          <input
            type="file"
            accept=".csv,text/csv,.txt"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void readFile(file)
            }}
            className={inputClass}
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-ink">
          Date d’achat si absente du fichier
          <input
            type="date"
            value={defaultDate}
            onChange={(event) => setDefaultDate(event.target.value)}
            className={inputClass}
          />
        </label>
      </div>
      <label className="grid gap-1 text-sm font-medium text-ink">
        … ou collez les lignes ici
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={5}
          placeholder={'SNTS;20;31500;21/07/2026\nBOAB;50;8685'}
          className={inputClass}
        />
      </label>

      {lines.length ? (
        <div className="overflow-x-auto rounded-lg border border-mist bg-white">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="bg-paper text-left text-xs uppercase text-graphite">
                <th className="px-3 py-2">Titre reconnu</th>
                <th className="px-3 py-2 text-right">Quantité</th>
                <th className="px-3 py-2 text-right">Prix de revient</th>
                <th className="px-3 py-2">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist">
              {lines.map((line, index) => (
                <tr key={`${line.raw}-${index}`} className={line.error ? 'bg-red-50' : ''}>
                  <td className="px-3 py-2">
                    {line.error ? (
                      <span className="text-red-700">{line.error}</span>
                    ) : (
                      <>
                        <span className="font-semibold text-ink">{line.name}</span>
                        <span className="block text-xs text-graphite">{line.symbol}</span>
                      </>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right">{line.quantity?.toLocaleString('fr-FR') ?? '—'}</td>
                  <td className="px-3 py-2 text-right">{line.price !== null ? money(line.price) : '—'}</td>
                  <td className="px-3 py-2">{dateFr(line.date ?? defaultDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {valid.length ? (
        <>
          <p className="text-sm text-ink">
            Montant des achats importés : <strong>{money(total)}</strong>. Si les liquidités du portefeuille
            ne suffisent pas, un versement du montant manquant est ajouté automatiquement à la date du premier
            achat : on ne peut investir que l’argent disponible.
          </p>
          <p className="text-xs text-graphite">
            Les lignes en rouge seront ignorées. Une date d’achat antérieure à un fractionnement (ex. Sonatel,
            le 26/10/2026) est convertie automatiquement à l’action d’aujourd’hui.
          </p>
        </>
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
        type="button"
        onClick={confirm}
        disabled={busy || !valid.length}
        className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white hover:bg-midnight disabled:opacity-50 sm:w-fit"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Upload className="h-4 w-4" aria-hidden="true" />
        )}
        Importer {valid.length || ''} ligne{valid.length > 1 ? 's' : ''}
      </button>
    </div>
  )
}
