import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  Lightbulb,
  Loader2,
  Lock,
  RefreshCw,
  ShieldAlert,
  Wallet,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AllocationBar, roleClass } from '../components/PortfolioCard'
import { PremiumContentStatus } from '../components/PremiumContentStatus'
import { useAuth } from '../context/AuthContext'
import type { AssetKind, PortfolioWatch } from '../data/portfolios'
import { GLOBAL_EDUCATIONAL_DISCLAIMER } from '../lib/disclaimers'
import { toFrenchError } from '../lib/errors'
import { usePortfolioModels } from '../lib/usePortfolioModels'
import { addTransactions, createPortfolio } from '../lib/virtualPortfolioApi'

const WATCH: { key: keyof PortfolioWatch; label: string; icon: typeof Lightbulb; className: string }[] = [
  { key: 'keyIdea', label: 'Notion clé', icon: Lightbulb, className: 'border-gold/50 bg-gold/10' },
  { key: 'watch', label: 'À surveiller', icon: Eye, className: 'border-mist bg-paper' },
  {
    key: 'riskSignal',
    label: 'Signal de risque',
    icon: ShieldAlert,
    className: 'border-orange-200 bg-orange-50',
  },
  { key: 'review', label: 'Quand réexaminer', icon: RefreshCw, className: 'border-mist bg-paper' },
]

const KIND_LABEL: Record<AssetKind, string> = {
  actions: 'Actions',
  obligations: 'Obligations',
  opcvm: 'OPCVM',
  liquidites: 'Liquidités',
}

/** Profil utilisé dans « Pistes à étudier » pour ce modèle. */
const IDEAS_PROFILE = { Faible: 'prudent', Modéré: 'équilibré', Élevé: 'dynamique' } as const

const money = (value: number) => `${Math.round(value).toLocaleString('fr-FR')} F`
const today = () => new Date().toISOString().slice(0, 10)

export function PortfolioModelPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const models = usePortfolioModels()
  const model = models.find((item) => item.portfolio.slug === slug)
  const [amount, setAmount] = useState(1_000_000)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!model) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20">
        <h1 className="text-2xl font-semibold text-ink">Portefeuille modèle introuvable</h1>
        <Link to="/portefeuilles" className="mt-4 inline-block font-semibold text-gold-deep underline">
          Voir les portefeuilles modèles
        </Link>
      </section>
    )
  }

  const { portfolio, details, watch, locked, showWatch, contentState, highlighted } = model

  const practice = async () => {
    if (!details) return
    setBusy(true)
    setError('')
    try {
      const created = await createPortfolio({
        name: `Exercice – ${portfolio.name}`,
        started_on: today(),
        fee_rate: 0,
      })
      await addTransactions(created.id, [
        {
          kind: 'versement',
          instrument: null,
          symbol: null,
          label: null,
          quantity: null,
          price: null,
          fees: 0,
          amount,
          trade_date: today(),
          note: `Exercice à partir du ${portfolio.name} : ${details.allocation
            .map((line) => `${line.weight} % ${line.label.toLowerCase()}`)
            .join(', ')}`,
        },
      ])
      const params = new URLSearchParams({
        portefeuille: created.id,
        onglet: 'pistes',
        profil: IDEAS_PROFILE[portfolio.risk],
      })
      if (portfolio.slug === 'islamique') params.set('islamique', '1')
      navigate(`/dashboard/portefeuilles-virtuels?${params.toString()}`)
    } catch (caught) {
      setError(toFrenchError(caught))
      setBusy(false)
    }
  }

  return (
    <>
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            to="/portefeuilles"
            className="focus-ring inline-flex items-center gap-2 rounded text-sm font-semibold text-gold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Portefeuilles modèles
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span
              className={['rounded-md px-3 py-1 text-xs font-semibold', riskClass[portfolio.risk]].join(' ')}
            >
              Risque {portfolio.risk.toLowerCase()}
            </span>
            <span className="text-sm text-mist">Horizon : {portfolio.horizon}</span>
            {highlighted ? (
              <span className="rounded-full bg-gold px-3 py-1 text-xs font-semibold text-ink">
                {highlighted === 'principal'
                  ? 'Le plus proche de ton profil'
                  : 'À étudier aussi pour ton profil'}
              </span>
            ) : null}
          </div>
          <h1 className="mt-4 text-3xl font-semibold md:text-4xl">{portfolio.name}</h1>
          <p className="mt-2 font-semibold text-gold">{portfolio.subtitle}</p>
          <p className="mt-4 max-w-2xl leading-7 text-mist">{portfolio.objective}</p>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-10 sm:px-6 lg:px-8">
          <p className="flex gap-3 rounded-lg border border-gold/50 bg-gold/10 p-4 text-sm leading-6 text-ink">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
            {GLOBAL_EDUCATIONAL_DISCLAIMER}
          </p>

          {locked ? (
            <div className="rounded-lg border border-gold/50 bg-white p-6">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <Lock className="h-5 w-5 text-gold-deep" aria-hidden="true" />
                Le détail de ce modèle est réservé au plan {locked.label}.
              </p>
              <p className="mt-2 text-sm leading-6 text-graphite">
                Répartition entre actions, obligations, OPCVM et liquidités, rôle de chaque famille de
                produits et points d’attention.
              </p>
              <Link
                to="/dashboard/abonnement"
                className="focus-ring mt-4 inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-midnight"
              >
                Voir les accès {locked.label}
              </Link>
            </div>
          ) : !details ? (
            contentState ? (
              <PremiumContentStatus state={contentState} />
            ) : null
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-semibold text-ink">Répartition type</h2>
                  <div className="mt-4">
                    <AllocationBar allocation={details.allocation} />
                  </div>
                </div>
                <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-semibold text-ink">Familles de produits et leur rôle</h2>
                  <ul className="mt-4 grid gap-2">
                    {details.products.map((product) => (
                      <li
                        key={product.name}
                        className="flex items-center justify-between gap-3 rounded-md bg-paper px-3 py-2 text-sm"
                      >
                        <span className="text-graphite">{product.name}</span>
                        <span
                          className={[
                            'rounded-md px-2 py-1 text-xs font-semibold',
                            roleClass[product.role] ?? '',
                          ].join(' ')}
                        >
                          {product.role}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs leading-5 text-graphite">
                    Socle : stabilité. Rendement : revenus réguliers. Croissance : progression à long terme.
                    Diversification : répartir les risques. Liquidité : argent disponible.
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-ink">Points d’attention</h2>
                {showWatch && watch ? (
                  <dl className="mt-4 grid gap-3 md:grid-cols-2">
                    {WATCH.map((item) => {
                      const Icon = item.icon
                      return (
                        <div key={item.key} className={['rounded-lg border p-4', item.className].join(' ')}>
                          <dt className="flex items-center gap-2 text-sm font-semibold text-ink">
                            <Icon className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                            {item.label}
                          </dt>
                          <dd className="mt-2 text-sm leading-6 text-graphite">{watch[item.key]}</dd>
                        </div>
                      )
                    })}
                  </dl>
                ) : (
                  <p className="mt-3 flex items-start gap-2 text-sm text-graphite">
                    <Lock className="mt-0.5 h-4 w-4 flex-none text-gold-deep" aria-hidden="true" />
                    Les points d’attention sont réservés aux plans Investisseur et Premium.
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-ink">Exemple chiffré</h2>
                <label className="mt-3 flex flex-wrap items-center gap-3 text-sm text-ink">
                  Pour un montant de
                  <input
                    type="number"
                    min={10000}
                    step={10000}
                    value={amount}
                    onChange={(event) => setAmount(Math.max(0, Number(event.target.value) || 0))}
                    className="focus-ring w-40 rounded-md border border-mist px-3 py-2 text-right tabular-nums"
                  />
                  FCFA, la répartition type donne :
                </label>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {details.allocation.map((line) => (
                    <li
                      key={line.label}
                      className="flex justify-between rounded-md bg-paper px-3 py-2 text-sm"
                    >
                      <span className="text-graphite">
                        {line.label.toLowerCase().startsWith(KIND_LABEL[line.kind].toLowerCase())
                          ? line.label
                          : `${KIND_LABEL[line.kind]} · ${line.label}`}
                      </span>
                      <span className="font-semibold tabular-nums text-ink">
                        {money((amount * line.weight) / 100)}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-graphite">
                  Simple calcul de répartition, sans frais ni impôts : ce n’est pas un montant à investir.
                </p>

                {isAuthenticated ? (
                  <div className="mt-5 border-t border-mist pt-5">
                    <p className="text-sm text-graphite">
                      Crée un portefeuille virtuel crédité de ce montant pour t’exercer à construire cette
                      répartition avec des titres cotés, sans argent réel.
                    </p>
                    <button
                      type="button"
                      onClick={() => void practice()}
                      disabled={busy || amount <= 0}
                      className="focus-ring mt-3 inline-flex h-11 items-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-midnight disabled:opacity-60"
                    >
                      {busy ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Wallet className="h-4 w-4" aria-hidden="true" />
                      )}
                      S’exercer dans un portefeuille virtuel
                    </button>
                    {error ? (
                      <p role="alert" className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-700">
                        {error}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  )
}
