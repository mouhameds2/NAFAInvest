import { ArrowRight, Loader2 } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import {
  EMPTY_ANSWERS,
  HORIZONS,
  KNOWLEDGE_LEVELS,
  MONTHLY_AMOUNTS,
  OBJECTIVES,
  OTHER_COUNTRIES,
  PRODUCTS,
  RISK_TOLERANCES,
  STARTING_AMOUNTS,
  UEMOA_COUNTRIES,
  type DiagnosticAnswers,
} from '../../lib/diagnostic'

type DiagnosticFormProps = {
  initialAnswers?: DiagnosticAnswers
  submitLabel: string
  busy?: boolean
  error?: string
  onSubmit: (answers: DiagnosticAnswers) => void
  /** Appelé à chaque modification (pour masquer un ancien résultat). */
  onChange?: () => void
}

const selectClass =
  'focus-ring h-11 rounded-md border border-mist bg-white px-3 font-normal text-ink invalid:text-graphite'

type SelectFieldProps = {
  label: string
  hint?: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}

function SelectField({ label, hint, value, options, onChange }: SelectFieldProps) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-ink">
      <span>
        {label}
        {hint ? <span className="block text-xs font-normal text-graphite">{hint}</span> : null}
      </span>
      <select
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={selectClass}
      >
        <option value="" disabled>
          Choisir…
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

/** Questionnaire du diagnostic investisseur, sans réponse pré-remplie. */
export function DiagnosticForm({
  initialAnswers,
  submitLabel,
  busy,
  error,
  onSubmit,
  onChange,
}: DiagnosticFormProps) {
  const [answers, setAnswers] = useState<DiagnosticAnswers>(initialAnswers ?? EMPTY_ANSWERS)

  const update = (field: keyof DiagnosticAnswers, value: string) => {
    setAnswers((current) => ({ ...current, [field]: value }))
    onChange?.()
  }

  const toggleProduct = (product: string) => {
    setAnswers((current) => ({
      ...current,
      products: current.products.includes(product)
        ? current.products.filter((item) => item !== product)
        : [...current.products, product],
    }))
    onChange?.()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSubmit(answers)
  }

  const countryField: ReactNode = (
    <label className="grid gap-2 text-sm font-semibold text-ink">
      Pays de résidence
      <select
        required
        value={answers.country}
        onChange={(event) => update('country', event.target.value)}
        className={selectClass}
      >
        <option value="" disabled>
          Choisir…
        </option>
        <optgroup label="Zone UEMOA">
          {UEMOA_COUNTRIES.map((country) => (
            <option key={country}>{country}</option>
          ))}
        </optgroup>
        <optgroup label="Diaspora">
          {OTHER_COUNTRIES.map((country) => (
            <option key={country}>{country}</option>
          ))}
        </optgroup>
      </select>
    </label>
  )

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-mist bg-white p-6 shadow-sm">
      <div className="grid gap-5 md:grid-cols-2">
        <SelectField
          label="Montant de départ"
          value={answers.startingAmount}
          options={STARTING_AMOUNTS}
          onChange={(value) => update('startingAmount', value)}
        />
        <SelectField
          label="Versement mensuel envisagé"
          value={answers.monthlyAmount}
          options={MONTHLY_AMOUNTS}
          onChange={(value) => update('monthlyAmount', value)}
        />
        <SelectField
          label="Dans combien de temps aurez-vous besoin de cet argent ?"
          value={answers.horizon}
          options={HORIZONS}
          onChange={(value) => update('horizon', value)}
        />
        <SelectField
          label="Votre connaissance des marchés"
          value={answers.knowledgeLevel}
          options={KNOWLEDGE_LEVELS}
          onChange={(value) => update('knowledgeLevel', value)}
        />
        <SelectField
          label="Baisse que vous pourriez supporter"
          hint="Faible : quelques % · Modérée : jusqu’à 10-15 % · Élevée : plus de 20 %"
          value={answers.riskTolerance}
          options={RISK_TOLERANCES}
          onChange={(value) => update('riskTolerance', value)}
        />
        <SelectField
          label="Objectif principal"
          value={answers.objective}
          options={OBJECTIVES}
          onChange={(value) => update('objective', value)}
        />
        {countryField}
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-ink">Produits qui vous intéressent (facultatif)</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {PRODUCTS.map((product) => (
            <label
              key={product}
              className="flex items-center gap-3 rounded-md border border-mist bg-paper px-4 py-3 text-sm font-semibold text-ink"
            >
              <input
                type="checkbox"
                checked={answers.products.includes(product)}
                onChange={() => toggleProduct(product)}
                className="h-4 w-4 accent-gold"
              />
              {product === 'Portefeuille islamique' ? 'Finance islamique (sans intérêts)' : product}
            </label>
          ))}
        </div>
      </fieldset>

      {error ? (
        <p role="alert" className="mt-5 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="focus-ring mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-md bg-ink px-6 font-semibold text-white transition hover:bg-midnight disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {submitLabel}
        {busy ? null : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
      </button>
    </form>
  )
}
