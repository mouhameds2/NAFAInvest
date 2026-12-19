import { Loader2, PieChart, Save } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { getFundProfile, saveFundProfile, type FundProfile } from '../../lib/annuaire'
import { toFrenchError } from '../../lib/errors'
import { supabase } from '../../lib/supabase'

const input = 'focus-ring w-full rounded-md border border-mist px-3 py-2 text-sm text-ink'

type Form = Record<Exclude<keyof FundProfile, 'name'>, string>

const EMPTY: Form = {
  objective: '',
  benchmark: '',
  risk_level: '',
  horizon_years: '',
  entry_fee: '',
  exit_fee: '',
  ongoing_fee: '',
  income_policy: '',
  approval: '',
  order_cutoff: '',
  nav: '',
  nav_date: '',
  perf_ytd: '',
  perf_1y: '',
  perf_3y: '',
  document_url: '',
  website: '',
}

const NUMBER_FIELDS = [
  'risk_level',
  'horizon_years',
  'entry_fee',
  'exit_fee',
  'ongoing_fee',
  'nav',
  'perf_ytd',
  'perf_1y',
  'perf_3y',
] as const

/** « 2,10 » ou « −1,5 » → nombre ; vide → null. */
function parseNumber(value: string): number | null {
  const cleaned = value.replace(/\s/g, '').replace(',', '.').replace('−', '-').replace('%', '')
  if (!cleaned) return null
  const parsed = Number(cleaned)
  if (!Number.isFinite(parsed)) throw new Error(`Nombre invalide : « ${value} ».`)
  return parsed
}

const toHttps = (value: string) => {
  const trimmed = value.trim()
  if (!trimmed) return null
  return /^https?:\/\//.test(trimmed) ? trimmed.replace(/^http:/, 'https:') : `https://${trimmed}`
}

/** Fiches détaillées des OPCVM, d'après le DICI de chaque fonds (éditeur et admin). */
export function FundProfilesEditor() {
  const [funds, setFunds] = useState<string[]>([])
  const [name, setName] = useState('')
  const [form, setForm] = useState<Form>(EMPTY)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  useEffect(() => {
    if (!supabase) return
    supabase
      .from('investment_funds')
      .select('name')
      .order('name')
      .then(({ data }) => setFunds([...new Set((data ?? []).map((row) => row.name as string))]))
  }, [])

  useEffect(() => {
    setMessage(null)
    if (!name) {
      setForm(EMPTY)
      return
    }
    getFundProfile(name)
      .then((profile) => {
        if (!profile) {
          setForm(EMPTY)
          return
        }
        const next = { ...EMPTY }
        for (const key of Object.keys(EMPTY) as (keyof Form)[]) {
          const value = profile[key]
          next[key] = value === null || value === undefined ? '' : String(value).replace('.', ',')
        }
        next.nav_date = profile.nav_date ?? ''
        next.document_url = profile.document_url ?? ''
        next.website = profile.website ?? ''
        setForm(next)
      })
      .catch(() => setForm(EMPTY))
  }, [name])

  const set = (key: keyof Form) => (value: string) => setForm((current) => ({ ...current, [key]: value }))

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!name) return
    setBusy(true)
    setMessage(null)
    try {
      const numbers = Object.fromEntries(NUMBER_FIELDS.map((key) => [key, parseNumber(form[key])]))
      const profile: FundProfile = {
        name,
        objective: form.objective.trim() || null,
        benchmark: form.benchmark.trim() || null,
        income_policy: (form.income_policy || null) as FundProfile['income_policy'],
        approval: form.approval.trim() || null,
        order_cutoff: form.order_cutoff.trim() || null,
        nav_date: form.nav_date || null,
        document_url: toHttps(form.document_url),
        website: toHttps(form.website),
        ...(numbers as Pick<FundProfile, (typeof NUMBER_FIELDS)[number]>),
      }
      if (profile.risk_level !== null && (profile.risk_level < 1 || profile.risk_level > 7)) {
        throw new Error('Le niveau de risque va de 1 à 7.')
      }
      await saveFundProfile(profile)
      setMessage({ type: 'success', text: 'Fiche du fonds enregistrée.' })
    } catch (error) {
      setMessage({ type: 'error', text: toFrenchError(error) })
    } finally {
      setBusy(false)
    }
  }

  const field = (key: keyof Form, label: string, placeholder = '', type = 'text') => (
    <label className="grid gap-1 text-sm font-medium text-ink">
      {label}
      <input
        type={type}
        inputMode={NUMBER_FIELDS.includes(key as (typeof NUMBER_FIELDS)[number]) ? 'decimal' : undefined}
        value={form[key]}
        onChange={(event) => set(key)(event.target.value)}
        placeholder={placeholder}
        className={input}
      />
    </label>
  )

  return (
    <section className="rounded-lg border border-mist bg-white p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
        <PieChart className="h-5 w-5 text-gold-deep" aria-hidden="true" />
        Fiches des OPCVM
      </h2>
      <p className="mt-1 text-sm leading-6 text-graphite">
        Complétez la fiche d’un fonds à partir de son DICI (document d’information clé) : objectif, risque,
        frais… La valeur liquidative et les performances sont facultatives : indiquez leur date.
      </p>

      <form onSubmit={submit} className="mt-5 grid gap-4">
        <label className="grid gap-1 text-sm font-medium text-ink">
          Fonds
          <select value={name} onChange={(event) => setName(event.target.value)} className={input}>
            <option value="">Choisir un fonds…</option>
            {funds.map((fund) => (
              <option key={fund} value={fund}>
                {fund}
              </option>
            ))}
          </select>
        </label>

        {name ? (
          <>
            <label className="grid gap-1 text-sm font-medium text-ink">
              Objectif et stratégie
              <textarea
                value={form.objective}
                onChange={(event) => set('objective')(event.target.value)}
                rows={4}
                maxLength={1500}
                className={input}
              />
            </label>
            {field('benchmark', 'Indicateur de référence', 'Ex. 50 % BRVM Composite + 50 % taux OAT')}
            <div className="grid gap-4 sm:grid-cols-3">
              {field('risk_level', 'Niveau de risque (1 à 7)', 'Ex. 4')}
              {field('horizon_years', 'Durée conseillée (ans)', 'Ex. 5')}
              <label className="grid gap-1 text-sm font-medium text-ink">
                Revenus
                <select
                  value={form.income_policy}
                  onChange={(event) => set('income_policy')(event.target.value)}
                  className={input}
                >
                  <option value="">Non précisé</option>
                  <option>Capitalisation</option>
                  <option>Distribution</option>
                  <option>Mixte</option>
                </select>
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {field('entry_fee', 'Frais d’entrée max (%)', 'Ex. 3')}
              {field('exit_fee', 'Frais de sortie max (%)', 'Ex. 1,5')}
              {field('ongoing_fee', 'Frais courants (% par an)', 'Ex. 2,10')}
            </div>
            {field('order_cutoff', 'Souscription et rachat', 'Ex. chaque jour ouvré avant 12 h')}
            {field('approval', 'Agrément', 'Ex. AMF-UMOA, FCP/2014-16')}
            <div className="grid gap-4 sm:grid-cols-2">
              {field('nav', 'Valeur liquidative (F)', 'Ex. 1 806 931')}
              {field('nav_date', 'Date de la valeur liquidative', '', 'date')}
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {field('perf_ytd', 'Perf. depuis janvier (%)', 'Ex. 21,98')}
              {field('perf_1y', 'Perf. 1 an (%)')}
              {field('perf_3y', 'Perf. 3 ans (%)')}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {field('document_url', 'Lien du DICI (PDF)', 'https://…')}
              {field('website', 'Site du gestionnaire', 'https://…')}
            </div>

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
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              Enregistrer la fiche
            </button>
          </>
        ) : null}
      </form>
    </section>
  )
}
