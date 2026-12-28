import { useState, type ReactNode } from 'react'
import type { GuideChapter, QuizQuestion } from '../../lib/guide'

const fcfa = (value: number) => `${Math.round(value).toLocaleString('fr-FR')} FCFA`

/** Notes et cases du lecteur, gardées sur son appareil. */
function useSaved<T>(key: string, initial: T) {
  const storageKey = `nafa_guide_${key}`
  const [value, setValue] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) ?? 'null') ?? initial
    } catch {
      return initial
    }
  })
  const update = (next: T) => {
    setValue(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // Stockage bloqué : la valeur reste valable pour cette visite.
    }
  }
  return [value, update] as const
}

function Box({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div className="mt-8 rounded-lg border border-gold/40 bg-gold/10 p-5">
      <h3 className="text-xl font-semibold text-ink">{title}</h3>
      <div className="mt-4">{children}</div>
      {note ? <p className="mt-4 text-sm leading-6 text-graphite">{note}</p> : null}
    </div>
  )
}

const fieldClass =
  'focus-ring mt-1 w-full rounded-md border border-mist bg-white px-3 py-2 text-base text-ink'

function Calculator({
  title,
  note,
  fields,
  result,
}: {
  title: string
  note: string
  fields: { label: string; value: number }[]
  result: (values: number[]) => string
}) {
  const [values, setValues] = useState(fields.map((field) => String(field.value)))
  const numbers = values.map((value) => (value.trim() === '' ? NaN : Number(value)))
  const valid = numbers.every((value) => Number.isFinite(value) && value >= 0)
  return (
    <Box title={title} note={note}>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field, index) => (
          <label key={field.label} className="text-sm font-semibold text-ink">
            {field.label}
            <input
              type="number"
              inputMode="decimal"
              min={0}
              value={values[index]}
              onChange={(event) =>
                setValues(values.map((value, i) => (i === index ? event.target.value : value)))
              }
              className={fieldClass}
            />
          </label>
        ))}
      </div>
      <p className="mt-5 whitespace-pre-line text-lg font-semibold leading-8 text-ink" aria-live="polite">
        {valid ? result(numbers) : 'Vérifie les nombres saisis.'}
      </p>
    </Box>
  )
}

function Checks({ id, title, items, note }: { id: string; title: string; items: string[]; note?: string }) {
  const [done, setDone] = useSaved<number[]>(id, [])
  return (
    <Box title={title} note={note}>
      <p className="text-sm text-graphite">
        {done.length} sur {items.length}
      </p>
      <ul className="mt-3 grid gap-1 sm:grid-cols-2">
        {items.map((item, index) => (
          <li key={item}>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-ink">
              <input
                type="checkbox"
                checked={done.includes(index)}
                onChange={() =>
                  setDone(done.includes(index) ? done.filter((i) => i !== index) : [...done, index])
                }
                className="h-5 w-5 flex-none accent-sage"
              />
              {item}
            </label>
          </li>
        ))}
      </ul>
    </Box>
  )
}

function Journal({ labels }: { labels: string[] }) {
  const [notes, setNotes] = useSaved<Record<string, string>>('journal', {})
  return (
    <Box title="Mon journal" note="Tes notes restent sur cet appareil. NAFA Invest ne les voit pas.">
      <div className="grid gap-4">
        {labels.map((label) => (
          <label key={label} className="text-sm font-semibold text-ink">
            {label}
            <textarea
              rows={3}
              value={notes[label] ?? ''}
              onChange={(event) => setNotes({ ...notes, [label]: event.target.value })}
              className={fieldClass}
            />
          </label>
        ))}
      </div>
    </Box>
  )
}

function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const answered = Object.keys(answers).length
  const score = questions.filter((item, index) => answers[index] === item.answer).length
  return (
    <div className="mt-6 grid gap-6">
      {questions.map((item, index) => (
        <fieldset key={item.question}>
          <legend className="font-semibold text-ink">
            {index + 1}. {item.question}
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {item.options.map((option, choice) => {
              const given = answers[index]
              const tone =
                given === undefined
                  ? 'border-mist bg-white text-ink hover:border-gold'
                  : choice === item.answer
                    ? 'border-sage bg-sage text-white'
                    : choice === given
                      ? 'border-red-700 bg-red-700 text-white'
                      : 'border-mist bg-white text-graphite'
              return (
                <button
                  key={option}
                  type="button"
                  disabled={given !== undefined}
                  onClick={() => setAnswers({ ...answers, [index]: choice })}
                  className={`focus-ring min-h-11 rounded-md border px-4 py-2 text-left text-sm font-semibold ${tone}`}
                >
                  {option}
                </button>
              )
            })}
          </div>
          {item.why && answers[index] !== undefined ? (
            <p aria-live="polite" className="mt-3 text-sm leading-6 text-graphite">
              <b className="text-ink">{answers[index] === item.answer ? 'Bravo.' : 'Pas tout à fait.'}</b> {item.why}
            </p>
          ) : null}
        </fieldset>
      ))}
      <div aria-live="polite">
        {answered === questions.length ? (
          <p className="text-2xl font-semibold text-ink">
            Ton score : {score} sur {questions.length}
          </p>
        ) : null}
        {answered ? (
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="focus-ring mt-3 min-h-11 rounded-md border border-mist px-4 text-sm font-semibold text-ink hover:border-gold"
          >
            Recommencer
          </button>
        ) : null}
      </div>
    </div>
  )
}

export function GuideToolView({ chapter }: { chapter: GuideChapter }) {
  const list = (chapter.tool_data ?? []) as string[]
  switch (chapter.tool) {
    case 'budget':
      return (
        <Calculator
          title="Mon budget mensuel"
          note="Solde théorique, pas une recommandation d’investissement."
          fields={[
            { label: 'Revenus (FCFA)', value: 250000 },
            { label: 'Dépenses et épargne de précaution (FCFA)', value: 225000 },
          ]}
          result={([income, spent]) => `Il reste ${fcfa(income - spent)} par mois.`}
        />
      )
    case 'per':
      return (
        <Calculator
          title="PER et rendement du dividende"
          note="Exemple fictif. Un PER faible n’est pas automatiquement une opportunité."
          fields={[
            { label: 'Cours (FCFA)', value: 5000 },
            { label: 'Bénéfice par action (FCFA)', value: 500 },
            { label: 'Dividende net par action (FCFA)', value: 300 },
          ]}
          result={([price, eps, dividend]) =>
            price > 0
              ? `PER : ${eps > 0 ? (price / eps).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) : 'non interprétable'}\nRendement : ${((dividend / price) * 100).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} %`
              : 'Le cours doit être supérieur à 0.'
          }
        />
      )
    case 'ordre':
      return (
        <Calculator
          title="Le vrai coût d’un achat"
          note="Exemple fictif, hors taxe sur le courtage. Mets les tarifs écrits de ta SGI."
          fields={[
            { label: 'Prix d’une action (FCFA)', value: 5000 },
            { label: 'Quantité', value: 4 },
            { label: 'Courtage de la SGI (%)', value: 1 },
            { label: 'Courtage minimum par ordre (FCFA)', value: 0 },
          ]}
          result={([price, quantity, rate, minimum]) => {
            const amount = price * quantity
            if (!Number.isInteger(quantity) || amount <= 0)
              return 'Le prix et la quantité doivent être positifs.'
            const fees = Math.max((amount * rate) / 100, minimum) + amount * 0.003
            return `Total : ${fcfa(amount + fees)}\nDont frais : ${fcfa(fees)}, soit ${((fees / amount) * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`
          }}
        />
      )
    case 'patrimoine':
      return (
        <Calculator
          title="Ce que deviennent mes versements"
          note="Rendement constant, hors frais, impôts et inflation. Ce n’est pas une prévision : la valeur peut baisser."
          fields={[
            { label: 'Versement mensuel (FCFA)', value: 25000 },
            { label: 'Durée (années)', value: 10 },
            { label: 'Performance annuelle supposée (%)', value: 6 },
          ]}
          result={([monthly, years, rate]) => {
            if (years > 50) return 'Choisis une durée de 50 ans au maximum.'
            const months = Math.round(years * 12)
            const r = Math.pow(1 + rate / 100, 1 / 12) - 1
            const total = r === 0 ? monthly * months : (monthly * (Math.pow(1 + r, months) - 1)) / r
            return `Versé : ${fcfa(monthly * months)}\nValeur supposée : ${fcfa(total)}`
          }}
        />
      )
    case 'securite':
      return (
        <Checks
          id="securite"
          title="Checklist de sécurité"
          items={list}
          note="Ces vérifications ne garantissent pas l’absence de risque."
        />
      )
    case 'jours':
      return (
        <Checks
          id="jours"
          title="Mes 30 jours"
          items={list.map((item, index) => `Jour ${index + 1} : ${item}`)}
        />
      )
    case 'journal':
      return <Journal labels={list} />
    case 'quiz':
      return <Quiz questions={(chapter.tool_data ?? []) as QuizQuestion[]} />
    default:
      return null
  }
}
