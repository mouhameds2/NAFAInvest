import { AlertTriangle, Loader2, Plus, Save, Trash2, TrendingUp } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { toFrenchError } from '../../lib/errors'
import { SignedNumberInput } from './SignedNumberInput'
import {
  deleteMarketClosing,
  formatChange,
  formatNumber,
  formatSessionDate,
  lastSessionDate,
  listMarketClosings,
  saveMarketClosing,
  sessionsBetween,
  type MarketClosing,
} from '../../lib/marketClosings'

type MoverRow = { symbol: string; price: string; change: string }

type FormState = {
  sessionDate: string
  composite: string
  compositeChange: string
  brvm30: string
  brvm30Change: string
  brvmPres: string
  brvmPresChange: string
  movers: MoverRow[]
}

const MAX_MOVERS = 20
const emptyMover = (): MoverRow => ({ symbol: '', price: '', change: '' })
const emptyForm = (): FormState => ({
  sessionDate: lastSessionDate(),
  composite: '',
  compositeChange: '',
  brvm30: '',
  brvm30Change: '',
  brvmPres: '',
  brvmPresChange: '',
  movers: [emptyMover()],
})

/** « 1 250,5 » ou « -0,55 » → nombre ; champ vide → null. */
function parseNumber(value: string): number | null {
  const clean = value.replace(/\s/g, '').replace('−', '-').replace(',', '.').replace('%', '')
  if (!clean) return null
  const parsed = Number(clean)
  if (Number.isNaN(parsed)) throw new Error(`« ${value} » n’est pas un nombre valide.`)
  return parsed
}

const toText = (value: number | null) => (value === null ? '' : String(value).replace('.', ','))

function fromClosing(closing: MarketClosing): FormState {
  return {
    sessionDate: closing.session_date,
    composite: toText(closing.composite),
    compositeChange: toText(closing.composite_change),
    brvm30: toText(closing.brvm30),
    brvm30Change: toText(closing.brvm30_change),
    brvmPres: toText(closing.brvm_pres),
    brvmPresChange: toText(closing.brvm_pres_change),
    movers: closing.movers.length
      ? closing.movers.map((mover) => ({
          symbol: mover.symbol,
          price: toText(mover.price),
          change: toText(mover.change),
        }))
      : [emptyMover()],
  }
}

/**
 * Formulaire de départ : la séance du jour si elle est déjà publiée (correction),
 * sinon une nouvelle séance reprenant les titres de la précédente, cours à compléter.
 */
function startingForm(latest: MarketClosing | undefined): FormState {
  const sessionDate = lastSessionDate()
  if (!latest) return emptyForm()
  if (latest.session_date === sessionDate) return fromClosing(latest)
  return {
    ...emptyForm(),
    sessionDate,
    movers: latest.movers.length
      ? latest.movers.map((mover) => ({ symbol: mover.symbol, price: '', change: '' }))
      : [emptyMover()],
  }
}

const inputClass =
  'focus-ring h-10 w-full min-w-0 rounded-md border border-mist bg-white px-3 text-sm font-normal text-ink'

/** Saisie de la clôture de séance affichée dans la bande défilante (éditeur et admin). */
export function MarketClosingEditor() {
  const [form, setForm] = useState<FormState>(emptyForm)
  const [history, setHistory] = useState<MarketClosing[]>([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  const [prefilled, setPrefilled] = useState(false)

  const load = useCallback(async () => {
    try {
      const closings = await listMarketClosings(10)
      setHistory(closings)
      return closings
    } catch (caughtError) {
      setMessage({ type: 'error', text: toFrenchError(caughtError, 'Impossible de charger les clôtures.') })
      return []
    }
  }, [])

  // Au premier chargement : date de la dernière séance et titres de la séance précédente.
  useEffect(() => {
    void load().then((closings) => {
      setForm(startingForm(closings[0]))
      setPrefilled(true)
    })
  }, [load])

  const latest = history[0]
  const expectedSession = lastSessionDate()
  const missedSessions = latest ? sessionsBetween(latest.session_date, expectedSession) : 0
  const isCorrection = latest?.session_date === form.sessionDate

  const update = (field: Exclude<keyof FormState, 'movers'>, value: string) =>
    setForm((current) => ({ ...current, [field]: value }))

  const updateMover = (index: number, field: keyof MoverRow, value: string) =>
    setForm((current) => ({
      ...current,
      movers: current.movers.map((mover, i) => (i === index ? { ...mover, [field]: value } : mover)),
    }))

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setMessage(null)
    setBusy(true)
    try {
      const movers = form.movers
        .filter((mover) => mover.symbol.trim())
        .map((mover) => ({
          symbol: mover.symbol.trim().toUpperCase(),
          price: parseNumber(mover.price),
          change: parseNumber(mover.change),
        }))
      await saveMarketClosing({
        session_date: form.sessionDate,
        composite: parseNumber(form.composite),
        composite_change: parseNumber(form.compositeChange),
        brvm30: parseNumber(form.brvm30),
        brvm30_change: parseNumber(form.brvm30Change),
        brvm_pres: parseNumber(form.brvmPres),
        brvm_pres_change: parseNumber(form.brvmPresChange),
        movers,
      })
      setMessage({
        type: 'success',
        text: `Clôture du ${formatSessionDate(form.sessionDate)} publiée. Elle apparaît dans la bande au prochain chargement de page.`,
      })
      await load()
    } catch (caughtError) {
      setMessage({
        type: 'error',
        text:
          caughtError instanceof Error && caughtError.message.includes('n’est pas un nombre')
            ? caughtError.message
            : toFrenchError(caughtError, 'La clôture n’a pas pu être publiée.'),
      })
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (closing: MarketClosing) => {
    if (!window.confirm(`Supprimer la clôture du ${formatSessionDate(closing.session_date)} ?`)) return
    try {
      await deleteMarketClosing(closing.id)
      await load()
    } catch (caughtError) {
      setMessage({ type: 'error', text: toFrenchError(caughtError, 'La clôture n’a pas pu être supprimée.') })
    }
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="rounded-lg border border-mist bg-white p-6 shadow-sm"
      >
        <h2 className="flex items-center gap-2 text-2xl font-semibold text-ink">
          <TrendingUp className="h-6 w-6 text-gold-deep" aria-hidden="true" />
          Clôture de la séance
        </h2>
        <p className="mt-2 text-sm leading-6 text-graphite">
          Ces chiffres alimentent la bande défilante en haut du site. Saisissez les cours de clôture relevés
          pour l’analyse (variations en %, avec un signe moins pour une baisse). Republier la même date
          corrige la séance.
        </p>

        {prefilled && latest && missedSessions > 0 ? (
          <p
            role="alert"
            className="mt-4 flex gap-2 rounded-md border border-gold/50 bg-gold/10 p-3 text-sm leading-6 text-ink"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-none text-gold-deep" aria-hidden="true" />
            <span>
              La bande affiche encore la clôture du {formatSessionDate(latest.session_date)}.{' '}
              {missedSessions === 1
                ? 'La séance suivante n’a pas encore été publiée.'
                : `${missedSessions} séances n’ont pas été publiées depuis.`}{' '}
              Le formulaire est prêt pour la séance du {formatSessionDate(expectedSession)} (vérifiez la date
              en cas de jour férié).
            </span>
          </p>
        ) : null}
        {prefilled && isCorrection ? (
          <p className="mt-4 rounded-md bg-paper p-3 text-sm leading-6 text-ink">
            La clôture du {formatSessionDate(form.sessionDate)} est déjà publiée : vous pouvez la corriger.
          </p>
        ) : null}
        {prefilled && !isCorrection && latest && latest.movers.length > 0 ? (
          <p className="mt-4 rounded-md bg-paper p-3 text-sm leading-6 text-ink">
            Les titres de la séance précédente sont repris : complétez leurs cours et variations, retirez ou
            ajoutez des titres si besoin.
          </p>
        ) : null}

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="grid gap-1 text-sm font-semibold text-ink">
            Date de la séance
            <input
              type="date"
              required
              value={form.sessionDate}
              onChange={(event) => update('sessionDate', event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-ink">
            BRVM Composite
            <input
              inputMode="decimal"
              placeholder="486,21"
              value={form.composite}
              onChange={(event) => update('composite', event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-ink">
            Variation Composite (%)
            <SignedNumberInput
              placeholder="0,07"
              value={form.compositeChange}
              onChange={(value) => update('compositeChange', value)}
              className={inputClass}
            />
          </label>
          <span className="hidden lg:block" />
          <label className="grid gap-1 text-sm font-semibold text-ink">
            BRVM 30
            <input
              inputMode="decimal"
              placeholder="236,42"
              value={form.brvm30}
              onChange={(event) => update('brvm30', event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-ink">
            Variation BRVM 30 (%)
            <SignedNumberInput
              placeholder="0,07"
              value={form.brvm30Change}
              onChange={(value) => update('brvm30Change', value)}
              className={inputClass}
            />
          </label>
          <span className="hidden lg:block" />
          <label className="grid gap-1 text-sm font-semibold text-ink">
            BRVM Prestige
            <input
              inputMode="decimal"
              placeholder="181,31"
              value={form.brvmPres}
              onChange={(event) => update('brvmPres', event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-ink">
            Variation BRVM Prestige (%)
            <SignedNumberInput
              placeholder="0,07"
              value={form.brvmPresChange}
              onChange={(value) => update('brvmPresChange', value)}
              className={inputClass}
            />
          </label>
        </div>

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-ink">Titres à afficher ({MAX_MOVERS} au plus)</legend>
          <div className="mt-2 grid gap-2">
            {form.movers.map((mover, index) => (
              <div
                key={index}
                className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] gap-2"
              >
                <input
                  aria-label={`Titre ${index + 1}`}
                  placeholder="SNTS"
                  value={mover.symbol}
                  onChange={(event) => updateMover(index, 'symbol', event.target.value)}
                  className={inputClass}
                />
                <input
                  aria-label={`Cours du titre ${index + 1} (FCFA)`}
                  inputMode="decimal"
                  placeholder="Cours FCFA"
                  value={mover.price}
                  onChange={(event) => updateMover(index, 'price', event.target.value)}
                  className={inputClass}
                />
                <SignedNumberInput
                  aria-label={`Variation du titre ${index + 1} (%)`}
                  placeholder="Var. %"
                  value={mover.change}
                  onChange={(value) => updateMover(index, 'change', value)}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      movers:
                        current.movers.length > 1
                          ? current.movers.filter((_, i) => i !== index)
                          : [emptyMover()],
                    }))
                  }
                  className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-md border border-mist text-graphite hover:border-gold hover:text-ink"
                  aria-label={`Retirer le titre ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
          {form.movers.length < MAX_MOVERS ? (
            <button
              type="button"
              onClick={() =>
                setForm((current) => ({ ...current, movers: [...current.movers, emptyMover()] }))
              }
              className="focus-ring mt-3 inline-flex h-10 items-center gap-2 rounded-md border border-dashed border-mist px-3 text-sm font-semibold text-ink hover:border-gold"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Ajouter un titre
            </button>
          ) : null}
        </fieldset>

        {message ? (
          <p
            role="status"
            className={[
              'mt-5 rounded-md px-3 py-2 text-sm',
              message.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-emerald-50 text-emerald-800',
            ].join(' ')}
          >
            {message.text}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={busy}
          className="focus-ring mt-6 inline-flex h-11 items-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-midnight disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          Publier la clôture
        </button>
      </form>

      <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-ink">Dernières clôtures</h2>
        {history.length === 0 ? (
          <p className="mt-4 text-sm text-graphite">Aucune clôture publiée.</p>
        ) : (
          <ul className="mt-4 divide-y divide-mist">
            {history.map((closing, index) => (
              <li key={closing.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-semibold text-ink">
                    {formatSessionDate(closing.session_date)}
                    {index === 0 ? (
                      <span className="ml-2 text-xs text-gold-deep">(dans la bande)</span>
                    ) : null}
                    {closing.source === 'auto' ? (
                      <span className="ml-2 text-xs text-graphite">(automatique)</span>
                    ) : null}
                  </p>
                  <p className="text-graphite">
                    Composite {formatNumber(closing.composite)} {formatChange(closing.composite_change)} ·{' '}
                    {closing.movers.length} titre{closing.movers.length > 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => setForm(fromClosing(closing))}
                    className="focus-ring rounded-md border border-mist px-2 py-1 text-xs font-semibold text-ink hover:border-gold"
                  >
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(closing)}
                    className="focus-ring rounded-md border border-mist p-1 text-graphite hover:border-gold hover:text-ink"
                    aria-label={`Supprimer la clôture du ${formatSessionDate(closing.session_date)}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
