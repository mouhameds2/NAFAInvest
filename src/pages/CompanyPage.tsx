import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Megaphone,
  Minus,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Donut, PriceChart } from '../components/charts'
import { CountryFlag } from '../components/CountryFlag'
import { CompanyOrderBox } from '../components/virtual/CompanyOrderBox'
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
/** Rendement du dividende ; masqué s'il est invraisemblable (fractionnement non connu). */
function yieldText(amount: number, price: number): string {
  const value = Math.round((amount / price) * 1000) / 10
  return value > 25 ? '—' : `${value.toLocaleString('fr-FR')} %`
}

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

  const { company, profile, reports, history, announcements, dividends, marketValue } = detail
  const tradedValue =
    company.last_price !== null && company.volume !== null ? company.last_price * company.volume : null
  const today = new Date().toISOString().slice(0, 10)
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
          <CompanyOrderBox symbol={company.symbol} name={company.name} sector={company.sector} />
        </div>
      </section>

      <section className="bg-paper">
        {history.length ? (
          <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:px-8">
            <article className="rounded-lg border border-mist bg-white p-6 shadow-sm">
              <h2 className="text-xs font-bold uppercase tracking-wide text-graphite">Historique du cours</h2>
              {history.length > 1 ? (
                <div className="mt-3">
                  <PriceChart points={history} />
                </div>
              ) : (
                <p className="mt-3 text-sm text-graphite">
                  La courbe apparaîtra dès la prochaine séance : NAFA Invest enregistre le cours de clôture de
                  chaque séance depuis le {dateFr(history[0].session_date)}.
                </p>
              )}
              {history.length > 1 && history.length < 20 ? (
                <p className="mt-2 text-xs text-graphite">
                  Historique enregistré depuis le {dateFr(history[0].session_date)}.
                </p>
              ) : null}
            </article>
          </div>
        ) : null}

        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1.4fr_1fr] lg:px-8">
          <div className="grid content-start gap-6">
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

            {company.last_price !== null ? (
              <article className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                <h2 className="text-xs font-bold uppercase tracking-wide text-graphite">
                  Dernière séance{company.price_date ? ` · ${formatSessionDate(company.price_date)}` : ''}
                </h2>
                <div className="mt-4 grid items-center gap-6 sm:grid-cols-[auto_1fr]">
                  {tradedValue !== null && marketValue ? (
                    <Donut
                      value={tradedValue}
                      total={marketValue}
                      label="Part de la valeur échangée à la BRVM ce jour-là"
                    />
                  ) : null}
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    <div>
                      <dt className="text-graphite">Titres échangés</dt>
                      <dd className="mt-0.5 text-lg font-bold text-ink">{formatNumber(company.volume)}</dd>
                    </div>
                    <div>
                      <dt className="text-graphite">Valeur échangée</dt>
                      <dd className="mt-0.5 text-lg font-bold text-ink">
                        {tradedValue !== null ? `${formatNumber(tradedValue)} F` : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-graphite">Cours de la veille</dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {formatNumber(company.previous_price)} F
                      </dd>
                    </div>
                    <div>
                      <dt className="text-graphite">Ouverture</dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {company.open_price ? `${formatNumber(company.open_price)} F` : '—'}
                      </dd>
                    </div>
                  </dl>
                </div>
                {company.volume ? (
                  <p className="mt-4 rounded-md bg-paper p-3 text-xs leading-5 text-graphite">
                    À la Bourse, chaque titre échangé a un acheteur et un vendeur : ce jour-là,{' '}
                    {formatNumber(company.volume)} titres ont été achetés et autant ont été vendus.
                  </p>
                ) : null}
              </article>
            ) : null}

            <article className="rounded-lg border border-mist bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-graphite">
                <CalendarDays className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                Dividendes
              </h2>
              {dividends.length ? (
                <table className="mt-3 w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-graphite">
                      <th className="pb-2 font-medium">Exercice</th>
                      <th className="pb-2 text-right font-medium">Montant net</th>
                      <th className="pb-2 text-right font-medium">Paiement</th>
                      {company.last_price ? (
                        <th className="pb-2 text-right font-medium">Rendement*</th>
                      ) : null}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-mist">
                    {dividends.map((dividend) => {
                      const upcoming = dividend.payment_date !== null && dividend.payment_date >= today
                      return (
                        <tr key={dividend.id} className={upcoming ? 'bg-gold/10' : ''}>
                          <td className="py-2 font-semibold text-ink">{dividend.fiscal_year}</td>
                          <td className="py-2 text-right text-ink">
                            {formatNumber(dividend.amount)} F
                            {dividend.split_ratio && dividend.split_ratio > 1 ? (
                              <span className="block text-xs text-graphite">
                                soit{' '}
                                {formatNumber(
                                  Math.round((dividend.adjusted_amount ?? dividend.amount) * 100) / 100,
                                )}{' '}
                                F par action actuelle†
                              </span>
                            ) : null}
                          </td>
                          <td className="py-2 text-right text-graphite">
                            {dividend.payment_date ? dateFr(dividend.payment_date) : '—'}
                            {upcoming ? (
                              <span className="ml-1 text-xs font-semibold text-gold-deep">à venir</span>
                            ) : null}
                            {dividend.ex_date ? (
                              <span className="block text-xs">détachement le {dateFr(dividend.ex_date)}</span>
                            ) : null}
                            {dividend.notice_url ? (
                              <a
                                href={dividend.notice_url}
                                target="_blank"
                                rel="noreferrer"
                                className="focus-ring block text-xs font-semibold text-gold-deep underline-offset-2 hover:underline"
                              >
                                Avis officiel (PDF)
                              </a>
                            ) : null}
                          </td>
                          {company.last_price ? (
                            <td className="py-2 text-right text-graphite">
                              {yieldText(dividend.adjusted_amount ?? dividend.amount, company.last_price)}
                            </td>
                          ) : null}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              ) : (
                <p className="mt-3 text-sm text-graphite">
                  Les dividendes de cette société seront bientôt renseignés.
                </p>
              )}
              {dividends.some((dividend) => (dividend.split_ratio ?? 1) > 1) ? (
                <p className="mt-2 text-xs text-graphite">
                  † L’action a été fractionnée depuis : une action de l’époque correspond aujourd’hui à
                  plusieurs actions. Le montant est ramené à l’action actuelle pour comparer avec le cours.
                </p>
              ) : null}
              {dividends.length && company.last_price ? (
                <p className="mt-2 text-xs text-graphite">
                  * Dividende net rapporté au dernier cours de clôture. Pour toucher un dividende, il faut
                  détenir l’action avant sa date de détachement. Source : avis de paiement publiés par la
                  BRVM.
                </p>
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
          </div>

          <div className="grid content-start gap-6">
            <article className="rounded-lg border border-mist bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-graphite">
                <Megaphone className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                Dernières actualités
              </h2>
              {announcements.length ? (
                <ul className="mt-3 divide-y divide-mist">
                  {announcements.map((item) => (
                    <li key={item.url} className="py-3">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-ring group block rounded"
                      >
                        <span className="text-xs font-semibold text-gold-deep">
                          {item.category}
                          {item.published_on ? ` · ${dateFr(item.published_on)}` : ''}
                        </span>
                        <span className="block text-sm font-medium text-ink group-hover:underline">
                          {item.title.replace(/^[^:]+:\s*/, '')}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-graphite">Aucune annonce récente.</p>
              )}
              <p className="mt-3 text-xs text-graphite">Annonces officielles publiées sur brvm.org.</p>
            </article>

            <article className="rounded-lg border border-mist bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-graphite">
                <FileText className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                Rapports financiers
              </h2>
              {reports.length ? (
                <ul className="mt-3 divide-y divide-mist">
                  {reports.map((report) => (
                    <li key={report.url} className="py-3">
                      <a
                        href={report.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-ring group block rounded"
                      >
                        <span className="block text-sm font-medium text-ink group-hover:underline">
                          {report.title.replace(/^[^:]+:\s*/, '')}
                        </span>
                        {report.published_on ? (
                          <span className="text-xs text-graphite">{dateFr(report.published_on)} · PDF</span>
                        ) : null}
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
        </div>

        <p className="mx-auto max-w-5xl px-4 pb-10 text-xs leading-5 text-graphite sm:px-6 lg:px-8">
          Information pédagogique : ne constitue pas un conseil en investissement. Investir en Bourse comporte
          un risque de perte en capital. Source des données de marché et des rapports : BRVM.
        </p>
      </section>
    </>
  )
}
