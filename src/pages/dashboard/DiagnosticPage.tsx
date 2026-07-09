import { ArrowRight, CheckCircle2, PieChart } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { saveInvestorDiagnostic, type InvestorDiagnosticRecord } from '../../lib/supabase'

const startingAmounts = [
  '50 000 FCFA',
  '100 000 à 500 000 FCFA',
  '500 000 à 2 000 000 FCFA',
  'Plus de 2 000 000 FCFA',
]
const monthlyAmounts = ['0 FCFA', '25 000 FCFA', '50 000 FCFA', '100 000 FCFA et plus']
const horizons = ['Moins de 12 mois', '1 à 3 ans', '3 à 5 ans', 'Plus de 5 ans']
const objectives = [
  'Préserver mon capital',
  'Recevoir des revenus',
  'Faire croître mon capital',
  'Préparer un projet long terme',
]
const riskTolerances = ['Faible', 'Modérée', 'Élevée']
const knowledgeLevels = ['Débutant', 'Intermédiaire', 'Avancé']
const products = ['Actions', 'Obligations', 'OPCVM', 'Portefeuille islamique']

type DiagnosticForm = {
  startingAmount: string
  monthlyAmount: string
  horizon: string
  objective: string
  riskTolerance: string
  knowledgeLevel: string
  country: string
  preferredProducts: string[]
  islamicPortfolio: boolean
}

const initialForm: DiagnosticForm = {
  startingAmount: startingAmounts[0],
  monthlyAmount: monthlyAmounts[1],
  horizon: horizons[1],
  objective: objectives[0],
  riskTolerance: riskTolerances[0],
  knowledgeLevel: knowledgeLevels[0],
  country: 'Sénégal',
  preferredProducts: ['OPCVM'],
  islamicPortfolio: false,
}

function calculateDiagnostic(form: DiagnosticForm) {
  const score =
    (form.horizon === 'Plus de 5 ans' ? 2 : form.horizon === '3 à 5 ans' ? 1 : 0) +
    (form.riskTolerance === 'Élevée' ? 2 : form.riskTolerance === 'Modérée' ? 1 : 0) +
    (form.knowledgeLevel === 'Avancé' ? 2 : form.knowledgeLevel === 'Intermédiaire' ? 1 : 0) +
    (form.objective === 'Faire croître mon capital' ? 1 : 0)

  if (score <= 2) {
    return {
      profile: 'prudent' as const,
      label: 'Profil prudent',
      portfolio: 'Portefeuille Défensif',
      modules: [
        'Comprendre le risque',
        'Comment commencer avec 50 000 FCFA',
        'Qu’est-ce qu’une obligation ?',
      ],
      recommendation:
        'Commencez par une allocation lisible, peu volatile, avec une forte composante OPCVM/obligations et un suivi régulier.',
    }
  }

  if (score <= 5) {
    return {
      profile: 'équilibré' as const,
      label: 'Profil équilibré',
      portfolio: 'Portefeuille Équilibré',
      modules: ['Construire un portefeuille', 'Diversification', 'Lire une fiche valeur'],
      recommendation:
        'Combinez formation, diversification progressive et portefeuilles modèles avec zones de vigilance explicites.',
    }
  }

  return {
    profile: 'dynamique' as const,
    label: 'Profil dynamique',
    portfolio: 'Portefeuille Croissance',
    modules: ['Analyse fondamentale', 'Valorisation d’entreprise', 'Allocation stratégique'],
    recommendation:
      'Approfondissez l’analyse fondamentale, acceptez plus de volatilité et documentez vos zones d’entrée et de sortie.',
  }
}

export function DiagnosticPage() {
  const { profile } = useAuth()
  const [form, setForm] = useState<DiagnosticForm>(initialForm)
  const [savedDiagnostic, setSavedDiagnostic] = useState<InvestorDiagnosticRecord | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const result = useMemo(() => calculateDiagnostic(form), [form])

  const updateField = (field: keyof DiagnosticForm, value: string | boolean | string[]) => {
    setForm((current) => ({ ...current, [field]: value }))
    setSavedDiagnostic(null)
  }

  const toggleProduct = (product: string) => {
    const nextProducts = form.preferredProducts.includes(product)
      ? form.preferredProducts.filter((item) => item !== product)
      : [...form.preferredProducts, product]
    updateField('preferredProducts', nextProducts)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const diagnostic = await saveInvestorDiagnostic({
        user_id: profile?.id ?? 'demo-user',
        starting_amount: form.startingAmount,
        monthly_amount: form.monthlyAmount,
        horizon: form.horizon,
        knowledge_level: form.knowledgeLevel,
        risk_tolerance: form.riskTolerance,
        objective: form.objective,
        country: form.country,
        preferred_products: form.preferredProducts,
        islamic_portfolio: form.islamicPortfolio,
        result_profile: result.profile,
      })
      setSavedDiagnostic(diagnostic)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Diagnostic impossible à sauvegarder.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.75fr]">
      <form onSubmit={handleSubmit} className="rounded-lg border border-mist bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase text-gold-deep">Diagnostic connecté</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">Mettre à jour mon profil investisseur.</h1>
        <p className="mt-4 text-sm leading-6 text-graphite">
          Cette proposition est fournie à titre éducatif. Elle ne constitue pas un conseil en investissement
          personnalisé.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {[
            ['startingAmount', 'Montant de départ', startingAmounts],
            ['monthlyAmount', 'Montant mensuel', monthlyAmounts],
            ['horizon', 'Horizon', horizons],
            ['objective', 'Objectif', objectives],
            ['riskTolerance', 'Tolérance au risque', riskTolerances],
            ['knowledgeLevel', 'Niveau de connaissance', knowledgeLevels],
          ].map(([field, label, options]) => (
            <label key={field as string} className="grid gap-2 text-sm font-semibold text-ink">
              {label as string}
              <select
                value={form[field as keyof DiagnosticForm] as string}
                onChange={(event) => updateField(field as keyof DiagnosticForm, event.target.value)}
                className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
              >
                {(options as string[]).map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
          ))}

          <label className="grid gap-2 text-sm font-semibold text-ink md:col-span-2">
            Pays
            <input
              value={form.country}
              onChange={(event) => updateField('country', event.target.value)}
              className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
            />
          </label>
        </div>

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-ink">Produits préférés</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {products.map((product) => (
              <label
                key={product}
                className="flex items-center gap-3 rounded-md border border-mist bg-paper px-4 py-3 text-sm font-semibold text-ink"
              >
                <input
                  type="checkbox"
                  checked={form.preferredProducts.includes(product)}
                  onChange={() => toggleProduct(product)}
                  className="h-4 w-4 accent-gold"
                />
                {product}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="mt-5 flex items-center gap-3 rounded-md border border-mist bg-paper px-4 py-3 text-sm font-semibold text-ink">
          <input
            type="checkbox"
            checked={form.islamicPortfolio}
            onChange={(event) => updateField('islamicPortfolio', event.target.checked)}
            className="h-4 w-4 accent-gold"
          />
          Préférence portefeuille islamique oui/non
        </label>

        {error ? <p className="mt-5 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="focus-ring mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-md bg-ink px-6 font-semibold text-white transition hover:bg-midnight disabled:opacity-60"
        >
          {loading ? 'Sauvegarde...' : 'Sauvegarder mon diagnostic'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      <aside className="rounded-lg border border-gold bg-ink p-6 text-white shadow-soft">
        <p className="inline-flex items-center gap-2 rounded-md bg-gold px-3 py-1 text-sm font-semibold text-ink">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          {result.label}
        </p>
        <h2 className="mt-5 text-2xl font-semibold">Recommandation pédagogique</h2>
        <p className="mt-3 text-sm leading-6 text-mist">{result.recommendation}</p>
        <div className="mt-5 rounded-md bg-white/10 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-gold">
            <PieChart className="h-4 w-4" aria-hidden="true" />
            Portefeuille modèle adapté
          </p>
          <p className="mt-2 text-lg font-semibold">{result.portfolio}</p>
        </div>
        <div className="mt-5">
          <p className="text-sm font-semibold text-gold">Modules prioritaires</p>
          <ul className="mt-3 space-y-2 text-sm text-mist">
            {result.modules.map((module) => (
              <li key={module} className="rounded-md bg-white/10 px-3 py-2">
                {module}
              </li>
            ))}
          </ul>
        </div>
        {savedDiagnostic ? (
          <p className="mt-5 rounded-md bg-sage/20 p-3 text-sm text-white">
            Diagnostic sauvegardé le {new Date(savedDiagnostic.created_at).toLocaleDateString('fr-FR')}.
          </p>
        ) : null}
      </aside>
    </div>
  )
}
