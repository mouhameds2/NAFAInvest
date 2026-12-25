import { Check, ExternalLink, Info, Lightbulb, Lock, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { computeDiagnostic, type DiagnosticAnswers } from '../../lib/diagnostic'
import {
  BOND_ISSUERS,
  buildIdeas,
  FUND_ALLOCATIONS,
  PROFILE_LABELS,
  STOCK_CRITERIA,
  type IdeaProfile,
  type IdeasData,
  type StockIdea,
} from '../../lib/investmentIdeas'
import type { Market, PortfolioSummary } from '../../lib/virtualPortfolio'
import { IslamicWarning } from './IslamicWarning'
import { loadIdeasData } from '../../lib/virtualPortfolioApi'
import { dateFr, money, Panel } from './shared'

const PROFILES: IdeaProfile[] = ['prudent', 'équilibré', 'dynamique', 'horizon court']
const STEP = 8

const number = (value: number | null, digits = 2) =>
  value === null ? '—' : value.toLocaleString('fr-FR', { maximumFractionDigits: digits })

const today = () => new Date().toISOString().slice(0, 10)

function Badge({ children, tone = 'mist' }: { children: string; tone?: 'mist' | 'gold' }) {
  return (
    <span
      className={[
        'rounded-full px-2 py-0.5 text-[11px] font-semibold',
        tone === 'gold' ? 'bg-gold/20 text-ink' : 'bg-cloud text-graphite',
      ].join(' ')}
    >
      {children}
    </span>
  )
}

function StockCard({ idea }: { idea: StockIdea }) {
  return (
    <article className="min-w-0 rounded-lg border border-mist bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="truncate font-semibold text-ink">{idea.name}</h4>
          <p className="text-xs text-graphite">
            {idea.symbol} · {idea.sector}
            {idea.country ? ` · ${idea.country}` : ''}
          </p>
        </div>
        <Link
          to={`/marches/actions/${idea.symbol}`}
          className="focus-ring inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-gold-deep hover:text-ink"
        >
          Fiche
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {idea.held ? <Badge tone="gold">Déjà dans ce portefeuille</Badge> : null}
        {!idea.held && idea.newSector ? <Badge>Secteur absent du portefeuille</Badge> : null}
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-md bg-paper p-2">
          <dt className="text-[11px] text-graphite">PER</dt>
          <dd className="font-semibold text-ink">{number(idea.per)}</dd>
        </div>
        <div className="rounded-md bg-paper p-2">
          <dt className="text-[11px] text-graphite">Rdt net</dt>
          <dd className="font-semibold text-ink">
            {idea.netYield === null ? '—' : `${number(idea.netYield)} %`}
          </dd>
        </div>
        <div className="rounded-md bg-paper p-2">
          <dt className="text-[11px] text-graphite">Dividende</dt>
          <dd className="font-semibold text-ink">{idea.dividendYears}/5 ans</dd>
        </div>
      </dl>
      {idea.islamicIssue ? <IslamicWarning reason={idea.islamicIssue} compact /> : null}
      <ul className="mt-3 grid gap-1 text-xs">
        {idea.checks.map((check) => (
          <li
            key={check.label}
            className={['flex items-start gap-1.5', check.ok ? 'text-emerald-800' : 'text-red-700'].join(' ')}
          >
            {check.ok ? (
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <X className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              <span className="sr-only">{check.ok ? 'Critère rempli : ' : 'Critère non rempli : '}</span>
              {check.label}
            </span>
          </li>
        ))}
      </ul>
    </article>
  )
}

type IdeasProps = {
  market: Market
  summary: PortfolioSummary | null
  diagnostic: DiagnosticAnswers | null | undefined
  /** Réservé aux abonnés et à l'équipe. */
  allowed: boolean
  /** Réglages de départ (arrivée depuis un portefeuille modèle). */
  initialProfile?: IdeaProfile
  initialIslamic?: boolean
}

export function IdeasTab({ allowed, ...props }: IdeasProps) {
  if (!allowed) {
    return (
      <div className="rounded-lg border border-gold/40 bg-gold/10 p-6">
        <p className="flex items-center gap-2 font-semibold text-ink">
          <Lock className="h-5 w-5 text-gold-deep" aria-hidden="true" />
          Les pistes à étudier sont réservées aux abonnés.
        </p>
        <p className="mt-2 text-sm leading-6 text-graphite">
          Avec un abonnement, retrouve les actions, obligations et OPCVM de la BRVM qui correspondent aux
          critères de ton profil : PER, rendement net, régularité du dividende, échéance et catégorie de
          fonds, mis à jour chaque soir de séance.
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
  return <IdeasContent {...props} />
}

function IdeasContent({
  market,
  summary,
  diagnostic,
  initialProfile,
  initialIslamic,
}: Omit<IdeasProps, 'allowed'>) {
  const declared = useMemo<IdeaProfile | null>(
    () => (diagnostic ? computeDiagnostic(diagnostic).profile : null),
    [diagnostic],
  )
  const [profile, setProfile] = useState<IdeaProfile>(initialProfile ?? declared ?? 'équilibré')
  const [islamicOnly, setIslamicOnly] = useState(
    initialIslamic ?? Boolean(diagnostic?.products.includes('Portefeuille islamique')),
  )
  const [data, setData] = useState<IdeasData | null>(null)
  const [failed, setFailed] = useState(false)
  const [showStocks, setShowStocks] = useState(STEP)
  const [showBonds, setShowBonds] = useState(STEP)
  const [showFunds, setShowFunds] = useState(STEP)
  const [showNear, setShowNear] = useState(false)
  const [showExcluded, setShowExcluded] = useState(false)

  useEffect(() => {
    if (declared && !initialProfile) setProfile(declared)
  }, [declared, initialProfile])

  useEffect(() => {
    loadIdeasData()
      .then(setData)
      .catch(() => setFailed(true))
  }, [])

  const ideas = useMemo(
    () =>
      data
        ? buildIdeas({
            profile,
            horizon: diagnostic?.horizon,
            islamicOnly,
            market,
            data,
            summary,
            today: today(),
          })
        : null,
    [data, diagnostic?.horizon, islamicOnly, market, profile, summary],
  )

  if (failed) return <p className="text-sm text-red-700">Les données de marché n’ont pas pu être chargées.</p>
  if (!ideas) return <p className="text-sm text-graphite">Chargement des données de marché…</p>

  const criteria = profile === 'horizon court' ? null : STOCK_CRITERIA[profile]
  const cash = summary?.cash ?? 0

  return (
    <div className="grid gap-5">
      <div className="rounded-lg border border-gold/60 bg-gold/10 p-4 text-sm leading-6 text-ink">
        <p className="flex items-center gap-2 font-semibold">
          <Lightbulb className="h-4 w-4 text-gold-deep" aria-hidden="true" />
          Pistes à étudier, pas des conseils
        </p>
        <p className="mt-1">
          Cette liste montre les titres cotés à la BRVM qui remplissent des critères publics, choisis selon
          ton profil. Elle ne dit pas quoi acheter ni combien : NAFA Invest n’est pas un conseiller en
          investissement agréé. Avant toute décision, lis les comptes et la note d’information du titre et, si
          besoin, parles-en à ta SGI.
        </p>
        {cash > 0 ? (
          <p className="mt-2 text-graphite">
            Liquidités disponibles dans ce portefeuille : <strong className="text-ink">{money(cash)}</strong>.
          </p>
        ) : null}
      </div>

      <Panel title="Ton profil et les critères" eyebrow="Réglages">
        <div className="grid gap-4">
          <div>
            <p className="text-sm text-graphite">
              {declared ? (
                <>
                  Profil issu de ton diagnostic :{' '}
                  <strong className="text-ink">{PROFILE_LABELS[declared]}</strong>. Tu peux en essayer un
                  autre pour comparer.
                </>
              ) : (
                <>
                  Tu n’as pas encore fait le{' '}
                  <Link to="/diagnostic-investisseur" className="font-semibold text-gold-deep underline">
                    diagnostic investisseur
                  </Link>{' '}
                  : le profil « Équilibré » est utilisé par défaut.
                </>
              )}
            </p>
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Profil utilisé">
              {PROFILES.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={profile === item}
                  onClick={() => setProfile(item)}
                  className={[
                    'focus-ring rounded-full border px-3 py-1.5 text-sm font-semibold',
                    profile === item
                      ? 'border-midnight bg-midnight text-white'
                      : 'border-mist bg-white text-ink hover:border-midnight',
                  ].join(' ')}
                >
                  {PROFILE_LABELS[item]}
                </button>
              ))}
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={islamicOnly}
                onChange={(event) => setIslamicOnly(event.target.checked)}
                className="h-4 w-4 accent-midnight"
              />
              Finance islamique uniquement
            </label>
          </div>
          <ul className="grid gap-1.5 text-sm text-graphite">
            {criteria ? (
              <li>
                <strong className="text-ink">Actions :</strong> PER entre 3 et {criteria.maxPer}, dividende
                versé au moins {criteria.minDividendYears} années sur les 5 derniers exercices
                {criteria.minYield > 0 ? `, rendement net d’au moins ${criteria.minYield} %` : ''}. Les
                rendements supérieurs à 15 % (dividende exceptionnel) sont écartés.
              </li>
            ) : (
              <li>
                <strong className="text-ink">Actions :</strong> écartées. Sur moins d’un an, une baisse de
                cours n’a pas le temps d’être rattrapée.
              </li>
            )}
            <li>
              <strong className="text-ink">Obligations :</strong>{' '}
              {islamicOnly
                ? 'sukuk uniquement'
                : `émetteurs ${BOND_ISSUERS[profile].join(', ').toLowerCase()}`}
              , échéance compatible avec ton horizon
              {diagnostic?.horizon ? ` (${diagnostic.horizon.toLowerCase()})` : ''}.
            </li>
            <li>
              <strong className="text-ink">OPCVM :</strong>{' '}
              {islamicOnly
                ? 'fonds islamiques (Al Baraka, Salam…)'
                : `catégories ${FUND_ALLOCATIONS[profile].join(' et ').toLowerCase()}`}
              .
            </li>
            {islamicOnly ? (
              <li className="flex gap-1.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                Filtre simplifié : banques, assurances, crédit, tabac, alcool et jeux de hasard écartés. La
                conformité d’une action à la charia se vérifie auprès d’un comité spécialisé.
              </li>
            ) : null}
          </ul>
        </div>
      </Panel>

      <Panel
        title={`Actions (${ideas.stocks.length})`}
        eyebrow={ideas.sessionDate ? `PER et rendement du BOC du ${dateFr(ideas.sessionDate)}` : 'Actions'}
      >
        {profile === 'horizon court' ? (
          <p className="text-sm text-graphite">Aucune action pour un horizon de moins d’un an.</p>
        ) : !ideas.sessionDate ? (
          <p className="text-sm text-graphite">
            Les ratios du Bulletin officiel de la cote ne sont pas encore disponibles.
          </p>
        ) : ideas.stocks.length ? (
          <>
            <p className="mb-4 text-xs text-graphite">
              Classées par rendement net puis par PER. Le PER compare le cours au bénéfice par action : bas,
              il peut signaler un titre peu cher… ou une société dont les bénéfices vont baisser.
            </p>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
              {ideas.stocks.slice(0, showStocks).map((idea) => (
                <StockCard key={idea.symbol} idea={idea} />
              ))}
            </div>
            {ideas.stocks.length > showStocks ? (
              <button
                type="button"
                onClick={() => setShowStocks((value) => value + STEP)}
                className="focus-ring mt-4 text-sm font-semibold text-gold-deep hover:text-ink"
              >
                Voir plus d’actions
              </button>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-graphite">Aucune action ne remplit tous les critères aujourd’hui.</p>
        )}
        {ideas.nearMisses.length ? (
          <div className="mt-5 border-t border-mist pt-4">
            <button
              type="button"
              onClick={() => setShowNear((value) => !value)}
              aria-expanded={showNear}
              className="focus-ring text-sm font-semibold text-ink hover:text-gold-deep"
            >
              {showNear ? 'Masquer' : 'Voir'} les {ideas.nearMisses.length} actions à un critère près
            </button>
            {showNear ? (
              <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
                {ideas.nearMisses.map((idea) => (
                  <StockCard key={idea.symbol} idea={idea} />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
        {ideas.islamicExcluded.length ? (
          <div className="mt-5 border-t border-mist pt-4">
            <button
              type="button"
              onClick={() => setShowExcluded((value) => !value)}
              aria-expanded={showExcluded}
              className="focus-ring text-sm font-semibold text-ink hover:text-gold-deep"
            >
              {showExcluded ? 'Masquer' : 'Voir'} les {ideas.islamicExcluded.length} actions écartées par le
              filtre islamique
            </button>
            {showExcluded ? (
              <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
                {ideas.islamicExcluded.map((idea) => (
                  <StockCard key={idea.symbol} idea={idea} />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </Panel>

      <Panel title={`Obligations cotées (${ideas.bonds.length})`} eyebrow="Taux et échéance">
        {ideas.bonds.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="text-xs uppercase text-graphite">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Obligation</th>
                    <th className="py-2 pr-3 font-semibold">Émetteur</th>
                    <th className="py-2 pr-3 text-right font-semibold">Taux</th>
                    <th className="py-2 pr-3 text-right font-semibold">Échéance</th>
                    <th className="py-2 text-right font-semibold">Dernier cours</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mist">
                  {ideas.bonds.slice(0, showBonds).map((bond) => (
                    <tr key={bond.code}>
                      <td className="py-2 pr-3">
                        <span className="font-semibold text-ink">{bond.name}</span>
                        <span className="block text-xs text-graphite">
                          {bond.code}
                          {bond.held ? ' · déjà détenue' : ''}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-graphite">{bond.issuerType}</td>
                      <td className="py-2 pr-3 text-right font-semibold text-ink">{number(bond.rate)} %</td>
                      <td className="py-2 pr-3 text-right">{bond.endYear}</td>
                      <td className="py-2 text-right">{bond.price === null ? '—' : number(bond.price, 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-graphite">
              Le taux est celui de l’émission (coupon). Une obligation peut s’échanger au-dessus ou en dessous
              de sa valeur nominale, et certaines sont amorties chaque année : vérifie le tableau
              d’amortissement avant de comparer.
            </p>
            {ideas.bonds.length > showBonds ? (
              <button
                type="button"
                onClick={() => setShowBonds((value) => value + STEP)}
                className="focus-ring mt-3 text-sm font-semibold text-gold-deep hover:text-ink"
              >
                Voir plus d’obligations
              </button>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-graphite">Aucune obligation cotée ne correspond à ces critères.</p>
        )}
      </Panel>

      <Panel title={`OPCVM (${ideas.funds.length})`} eyebrow="Fonds communs et SICAV">
        {ideas.funds.length ? (
          <>
            <ul className="grid gap-2 md:grid-cols-2">
              {ideas.funds.slice(0, showFunds).map((fund) => (
                <li key={fund.name} className="min-w-0 rounded-md border border-mist p-3 text-sm">
                  <p className="truncate font-semibold text-ink">{fund.name}</p>
                  <p className="text-xs text-graphite">
                    {fund.allocation} · {fund.manager}
                    {fund.held ? ' · déjà détenu' : ''}
                  </p>
                  {fund.nav ? (
                    <p className="mt-1 text-xs text-ink">
                      Valeur liquidative : {number(fund.nav.nav)} F au {dateFr(fund.nav.nav_date)}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              {ideas.funds.length > showFunds ? (
                <button
                  type="button"
                  onClick={() => setShowFunds((value) => value + STEP)}
                  className="focus-ring text-sm font-semibold text-gold-deep hover:text-ink"
                >
                  Voir plus de fonds
                </button>
              ) : null}
              <Link to="/marches" className="text-sm font-semibold text-gold-deep underline hover:text-ink">
                Fiches détaillées dans l’annuaire du marché
              </Link>
            </div>
          </>
        ) : (
          <p className="text-sm text-graphite">Aucun fonds de cette catégorie dans l’annuaire.</p>
        )}
      </Panel>

      <p className="text-xs leading-5 text-graphite">
        Sources : Bulletin officiel de la cote de la BRVM (PER, rendement net, valeurs liquidatives), avis de
        paiement de dividendes publiés par la BRVM, annuaire NAFA Invest. Les performances passées ne
        préjugent pas des performances futures. Investir en Bourse comporte un risque de perte en capital.
      </p>
    </div>
  )
}
