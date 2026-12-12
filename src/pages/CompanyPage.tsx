import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Minus,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CountryFlag } from '../components/CountryFlag'
import { loadCompany, type CompanyDetail } from '../lib/annuaire'
import { formatChange, formatNumber, formatSessionDate } from '../lib/marketClosings'

const SECTOR_NOTES: Record<string, string> = {
  'Services financiers':
    'Le secteur financier (banques, assurances, crédit-bail) est le plus représenté à la BRVM. Ses résultats suivent l’activité de crédit et la qualité des prêts.',
  Télécommunications:
    'Les opérateurs télécoms sont parmi les plus grosses capitalisations de la BRVM. Ils versent souvent des dividendes réguliers, mais dépendent de la concurrence et de la réglementation.',
  'Consommation de base':
    'Alimentation, boissons, agro-industrie : des produits achetés en toutes circonstances. Les résultats dépendent souvent des prix des matières premières (cacao, caoutchouc, huile de palme…).',
  'Consommation discrétionnaire':
    'Distribution, automobile, loisirs : des dépenses que les ménages et entreprises peuvent reporter. Le secteur suit de près la conjoncture économique.',
  Énergie:
    'Distribution de carburants, lubrifiants et produits pétroliers. Les marges dépendent des prix du pétrole et des prix fixés par les États.',
  Industriels:
    'Logistique, emballages, câbles, BTP : des entreprises liées à l’investissement et aux échanges commerciaux de la région.',
  'Services publics':
    'Eau et électricité, en concession : une activité régulière, encadrée par l’État, souvent associée à des dividendes stables.',
}

const dateFr = (iso: string | null) =>
  iso
    ? new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : ''

/** Fiche d'une société cotée : dernier cours, présentation, site, rapports publiés. */
export function CompanyPage() {
  const { symbol = '' } = useParams()
  const [detail, setDetail] = useState<CompanyDetail | null | undefined>(undefined)

  useEffect(() => {
    setDetail(undefined)
    loadCompany(symbol.toUpperCase())
      .then(setDetail)
      .catch(() => setDetail(null))
  }, [symbol])

  if (detail === undefined) {
    return (
      <section className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-20 text-sm text-graphite">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Chargement de la fiche…
      </section>
    )
  }

  if (!detail) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-20">
        <p className="text-lg font-semibold text-ink">Société introuvable.</p>
        <Link
          to="/marches?onglet=actions"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gold-deep"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour à la liste des sociétés cotées
        </Link>
      </section>
    )
  }

  const { company, profile, reports } = detail
  const change = company.change
  const trend = change === null || change === 0 ? 'flat' : change > 0 ? 'up' : 'down'
  const TrendIcon = trend === 'flat' ? Minus : trend === 'up' ? ArrowUpRight : ArrowDownRight

  return (
    <>
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            to="/marches?onglet=actions"
            className="focus-ring inline-flex items-center gap-2 rounded text-sm font-semibold text-gold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Sociétés cotées
          </Link>
          <div className="mt-6 flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="flex flex-wrap items-center gap-2 text-sm">
                <span className="rounded bg-white/10 px-2 py-0.5 font-mono font-bold text-gold">
                  {company.symbol}
                </span>
                {company.country ? (
                  <span className="inline-flex items-center gap-1.5 text-mist">
                    <CountryFlag country={company.country} />
                    {company.country}
                  </span>
                ) : null}
                {company.sector ? <span className="text-mist">· {company.sector}</span> : null}
              </p>
              <h1 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight md:text-4xl">
                {company.name}
              </h1>
            </div>

            {company.last_price !== null ? (
              <div
                className={[
                  'rounded-lg border px-5 py-4 text-right',
                  trend === 'up'
                    ? 'border-emerald-400/50 bg-emerald-400/10'
                    : trend === 'down'
                      ? 'border-red-400/50 bg-red-400/10'
                      : 'border-white/20 bg-white/5',
                ].join(' ')}
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-mist">Cours de clôture</p>
                <p className="mt-1 text-3xl font-bold">
                  {formatNumber(company.last_price)}{' '}
                  <span className="text-sm font-medium text-mist">FCFA</span>
                </p>
                {change !== null ? (
                  <p
                    className={[
                      'mt-1 inline-flex items-center gap-1 font-semibold',
                      trend === 'up' ? 'text-emerald-300' : trend === 'down' ? 'text-red-300' : 'text-mist',
                    ].join(' ')}
                  >
                    <TrendIcon className="h-4 w-4" aria-hidden="true" />
                    {formatChange(change)}
                  </p>
                ) : null}
                {company.price_date ? (
                  <p className="mt-1 text-xs text-mist">Séance du {formatSessionDate(company.price_date)}</p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1.4fr_1fr] lg:px-8">
          <div className="grid gap-6">
            <article className="rounded-lg border border-mist bg-white p-6 shadow-sm">
              <h2 className="text-xs font-bold uppercase tracking-wide text-graphite">Activité</h2>
              <p className="mt-3 leading-7 text-ink">
                {profile?.description ?? 'Présentation en cours de rédaction par l’équipe NAFA Invest.'}
              </p>
              {profile?.website ? (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring mt-4 inline-flex items-center gap-2 rounded-md border border-mist px-3 py-2 text-sm font-semibold text-ink hover:border-gold"
                >
                  <Globe className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                  Site officiel : {profile.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                  <ExternalLink className="h-3.5 w-3.5 text-graphite" aria-hidden="true" />
                </a>
              ) : null}
            </article>

            {company.sector && SECTOR_NOTES[company.sector] ? (
              <article className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                <h2 className="text-xs font-bold uppercase tracking-wide text-graphite">
                  Secteur · {company.sector}
                </h2>
                <p className="mt-3 text-sm leading-6 text-graphite">{SECTOR_NOTES[company.sector]}</p>
              </article>
            ) : null}

            {company.last_price !== null ? (
              <article className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                <h2 className="text-xs font-bold uppercase tracking-wide text-graphite">Dernière séance</h2>
                <dl className="mt-3 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-graphite">Cours de la veille</dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      {formatNumber(company.previous_price)} FCFA
                    </dd>
                  </div>
                  <div>
                    <dt className="text-graphite">Titres échangés</dt>
                    <dd className="mt-0.5 font-semibold text-ink">{formatNumber(company.volume)}</dd>
                  </div>
                </dl>
              </article>
            ) : null}
          </div>

          <article className="rounded-lg border border-mist bg-white p-6 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wide text-graphite">
              Dernières publications
            </h2>
            {reports.length ? (
              <ul className="mt-3 divide-y divide-mist">
                {reports.map((report) => (
                  <li key={report.url} className="py-3">
                    <a
                      href={report.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-ring group flex gap-3 rounded"
                    >
                      <FileText className="mt-0.5 h-4 w-4 flex-none text-gold-deep" aria-hidden="true" />
                      <span>
                        <span className="block text-sm font-medium text-ink group-hover:underline">
                          {report.title.replace(/^[^:]+:\s*/, '')}
                        </span>
                        {report.published_on ? (
                          <span className="text-xs text-graphite">{dateFr(report.published_on)} · PDF</span>
                        ) : null}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-graphite">Aucune publication récente.</p>
            )}
            <p className="mt-3 text-xs text-graphite">
              États financiers et rapports d’activité publiés sur brvm.org.
            </p>
          </article>
        </div>

        <p className="mx-auto max-w-5xl px-4 pb-10 text-xs leading-5 text-graphite sm:px-6 lg:px-8">
          Information pédagogique : ne constitue pas un conseil en investissement. Investir en Bourse comporte
          un risque de perte en capital. Source des données de marché et des rapports : BRVM.
        </p>
      </section>
    </>
  )
}
