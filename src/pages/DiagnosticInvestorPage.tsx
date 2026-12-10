import { ArrowRight, CheckCircle2, ClipboardCheck, PieChart, ShieldCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'

const startingAmounts = [
  '50 000 FCFA',
  '100 000 à 500 000 FCFA',
  '500 000 à 2 000 000 FCFA',
  'Plus de 2 000 000 FCFA',
]
const horizons = ['Moins de 12 mois', '1 à 3 ans', '3 à 5 ans', 'Plus de 5 ans']
const knowledgeLevels = ['Débutant', 'Intermédiaire', 'Avancé']
const riskTolerances = ['Faible', 'Modérée', 'Élevée']
const objectives = [
  'Préserver mon capital',
  'Recevoir des revenus',
  'Faire croître mon capital',
  'Préparer un projet long terme',
]
const interests = ['Actions', 'Obligations', 'OPCVM', 'Portefeuille islamique']

type FormState = {
  amount: string
  horizon: string
  knowledge: string
  risk: string
  objective: string
  country: string
  interests: string[]
}

const initialForm: FormState = {
  amount: startingAmounts[0],
  horizon: horizons[1],
  knowledge: knowledgeLevels[0],
  risk: riskTolerances[0],
  objective: objectives[0],
  country: 'Sénégal',
  interests: ['OPCVM'],
}

function getProfile(form: FormState) {
  const score =
    (form.horizon === 'Plus de 5 ans' ? 2 : form.horizon === '3 à 5 ans' ? 1 : 0) +
    (form.knowledge === 'Avancé' ? 2 : form.knowledge === 'Intermédiaire' ? 1 : 0) +
    (form.risk === 'Élevée' ? 2 : form.risk === 'Modérée' ? 1 : 0) +
    (form.objective === 'Faire croître mon capital' ? 1 : 0)

  if (score <= 2) {
    return {
      label: 'Profil prudent',
      portfolio: 'Portefeuille Défensif',
      path: 'Commencer par les bases, comprendre le risque, puis construire une allocation simple avec OPCVM et obligations.',
      modules: [
        'Comprendre le risque',
        'Comment commencer avec 50 000 FCFA',
        'Obligations et courbe des taux',
      ],
    }
  }

  if (score <= 5) {
    return {
      label: 'Profil équilibré',
      portfolio: 'Portefeuille Équilibré',
      path: 'Combiner formation, diversification progressive et suivi hebdomadaire des grandes tendances BRVM/UEMOA.',
      modules: ['Construire un portefeuille', 'Diversification', 'Lire une fiche valeur'],
    }
  }

  return {
    label: 'Profil dynamique',
    portfolio: 'Portefeuille Croissance',
    path: 'Approfondir l’analyse fondamentale, accepter plus de volatilité et suivre les zones de décision avec discipline.',
    modules: ['Analyse fondamentale', 'Valorisation d’entreprise', 'Allocation stratégique'],
  }
}

export function DiagnosticInvestorPage() {
  const [form, setForm] = useState<FormState>(initialForm)
  const [submitted, setSubmitted] = useState(false)

  const result = useMemo(() => getProfile(form), [form])

  const updateField = (field: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setSubmitted(false)
  }

  const toggleInterest = (interest: string) => {
    setForm((current) => {
      const selected = current.interests.includes(interest)
        ? current.interests.filter((item) => item !== interest)
        : [...current.interests, interest]

      return { ...current, interests: selected }
    })
    setSubmitted(false)
  }

  return (
    <>
      <PageHero
        eyebrow="Diagnostic investisseur"
        title="Identifier un profil de départ avant de choisir un parcours."
        description="Un questionnaire mocké pour orienter l’utilisateur vers un profil prudent, équilibré ou dynamique, sans conseil personnalisé ni engagement."
      />

      <section className="bg-paper">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_0.75fr] lg:px-8">
          <form
            className="rounded-lg border border-mist bg-white p-6 shadow-sm"
            onSubmit={(event) => {
              event.preventDefault()
              setSubmitted(true)
            }}
          >
            <SectionHeader
              eyebrow="Questionnaire"
              title="Votre situation d’investissement"
              description="Vos réponses servent uniquement à vous orienter vers un profil et des contenus pédagogiques. Ce n’est pas un conseil en investissement."
            />

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Montant de départ
                <select
                  value={form.amount}
                  onChange={(event) => updateField('amount', event.target.value)}
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                >
                  {startingAmounts.map((amount) => (
                    <option key={amount}>{amount}</option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2 text-sm font-semibold text-ink">
                Horizon d’investissement
                <select
                  value={form.horizon}
                  onChange={(event) => updateField('horizon', event.target.value)}
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                >
                  {horizons.map((horizon) => (
                    <option key={horizon}>{horizon}</option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2 text-sm font-semibold text-ink">
                Niveau de connaissance
                <select
                  value={form.knowledge}
                  onChange={(event) => updateField('knowledge', event.target.value)}
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                >
                  {knowledgeLevels.map((level) => (
                    <option key={level}>{level}</option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2 text-sm font-semibold text-ink">
                Tolérance au risque
                <select
                  value={form.risk}
                  onChange={(event) => updateField('risk', event.target.value)}
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                >
                  {riskTolerances.map((risk) => (
                    <option key={risk}>{risk}</option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2 text-sm font-semibold text-ink">
                Objectif principal
                <select
                  value={form.objective}
                  onChange={(event) => updateField('objective', event.target.value)}
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                >
                  {objectives.map((objective) => (
                    <option key={objective}>{objective}</option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2 text-sm font-semibold text-ink">
                Pays de résidence
                <input
                  value={form.country}
                  onChange={(event) => updateField('country', event.target.value)}
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                />
              </label>
            </div>

            <fieldset className="mt-6">
              <legend className="text-sm font-semibold text-ink">Produits qui vous intéressent</legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {interests.map((interest) => (
                  <label
                    key={interest}
                    className="flex items-center gap-3 rounded-md border border-mist bg-paper px-4 py-3 text-sm font-semibold text-ink"
                  >
                    <input
                      type="checkbox"
                      checked={form.interests.includes(interest)}
                      onChange={() => toggleInterest(interest)}
                      className="h-4 w-4 accent-gold"
                    />
                    {interest}
                  </label>
                ))}
              </div>
            </fieldset>

            <button
              type="submit"
              className="focus-ring mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-md bg-ink px-6 font-semibold text-white transition hover:bg-midnight"
            >
              Afficher mon résultat
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <aside className="space-y-5">
            <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-md bg-gold/15 text-gold-deep">
                <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-2xl font-semibold text-ink">Résultat fictif</h2>
              <p className="mt-3 text-sm leading-6 text-graphite">
                Le diagnostic aide à choisir un point de départ pédagogique. Il ne constitue pas un conseil en
                investissement personnalisé.
              </p>
            </div>

            {submitted ? (
              <div className="rounded-lg border border-gold bg-ink p-6 text-white shadow-soft">
                <p className="inline-flex items-center gap-2 rounded-md bg-gold px-3 py-1 text-sm font-semibold text-ink">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {result.label}
                </p>
                <h2 className="mt-5 text-2xl font-semibold">Parcours recommandé</h2>
                <p className="mt-3 text-sm leading-6 text-mist">{result.path}</p>

                <div className="mt-5 rounded-md bg-white/10 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-gold">
                    <PieChart className="h-4 w-4" aria-hidden="true" />
                    Portefeuille modèle adapté
                  </p>
                  <p className="mt-2 text-lg font-semibold">{result.portfolio}</p>
                </div>

                <div className="mt-5">
                  <p className="flex items-center gap-2 text-sm font-semibold text-gold">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Modules à suivre en priorité
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-mist">
                    {result.modules.map((module) => (
                      <li key={module} className="rounded-md bg-white/10 px-3 py-2">
                        {module}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6 rounded-lg border border-gold/40 bg-white/10 p-4">
                  <p className="text-sm leading-6 text-mist">
                    Prochaine étape : créez un compte pour sauvegarder votre diagnostic, retrouver vos modules
                    recommandés et accéder au dashboard investisseur.
                  </p>
                  <Link
                    to="/register"
                    className="focus-ring mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-gold px-4 text-sm font-semibold text-ink transition hover:bg-white"
                  >
                    Créer mon compte pour sauvegarder mon diagnostic
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </section>
    </>
  )
}
