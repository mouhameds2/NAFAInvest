import {
  Building2,
  Globe,
  Landmark,
  Loader2,
  Mail,
  MapPin,
  Phone,
  PieChart,
  Search,
  Users,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import {
  loadAnnuaire,
  normalize,
  type Annuaire,
  type Broker,
  type InvestmentFund,
  type ListedBond,
  type ListedCompany,
} from '../lib/annuaire'
import { formatNumber } from '../lib/marketClosings'

type Tab = 'actions' | 'obligations' | 'opcvm' | 'sgi'

const TABS: { key: Tab; label: string; icon: typeof Building2 }[] = [
  { key: 'actions', label: 'Sociétés cotées', icon: Building2 },
  { key: 'obligations', label: 'Obligations', icon: Landmark },
  { key: 'opcvm', label: 'OPCVM / FCP', icon: PieChart },
  { key: 'sgi', label: 'SGI', icon: Users },
]

const INTRO: Record<Tab, string> = {
  actions:
    'Les entreprises dont les actions s’échangent à la BRVM. Acheter une action, c’est devenir copropriétaire de l’entreprise : on peut recevoir des dividendes, et le cours peut monter ou baisser.',
  obligations:
    'Une obligation est un prêt à un État, une organisation ou une entreprise. En échange, on reçoit des intérêts (le coupon, ici le taux annuel) jusqu’à l’échéance, date du remboursement.',
  opcvm:
    'Un OPCVM (FCP ou SICAV) est un panier de placements géré par des professionnels. On y investit en achetant des parts, dont la valeur (la valeur liquidative) est publiée chaque jour ou chaque semaine.',
  sgi: 'Les SGI sont les seuls intermédiaires agréés pour acheter et vendre des titres à la BRVM. Pour investir, il faut ouvrir un compte-titres auprès de l’une d’elles.',
}

const currentYear = new Date().getFullYear()

const unique = (values: (string | null)[]) =>
  [...new Set(values.filter((value): value is string => Boolean(value)))].sort((a, b) =>
    a.localeCompare(b, 'fr'),
  )

const matches = (query: string, ...fields: (string | null | undefined)[]) => {
  const needle = normalize(query.trim())
  return !needle || fields.some((field) => normalize(field).includes(needle))
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: string[]
}) {
  return (
    <label className="grid gap-1 text-xs font-semibold text-graphite">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="focus-ring h-10 rounded-md border border-mist bg-white px-3 text-sm font-normal text-ink"
      >
        <option value="">Tous</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

function Card({ children }: { children: ReactNode }) {
  return <li className="rounded-lg border border-mist bg-white p-4 shadow-sm">{children}</li>
}

function Tag({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-ink">{children}</span>
}

function CompaniesList({ items, query }: { items: ListedCompany[]; query: string }) {
  const [sector, setSector] = useState('')
  const [country, setCountry] = useState('')
  const shown = items.filter(
    (item) =>
      (!sector || item.sector === sector) &&
      (!country || item.country === country) &&
      matches(query, item.symbol, item.name, item.sector),
  )
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:max-w-xl">
        <Select
          label="Secteur"
          value={sector}
          onChange={setSector}
          options={unique(items.map((item) => item.sector))}
        />
        <Select
          label="Pays"
          value={country}
          onChange={setCountry}
          options={unique(items.map((item) => item.country))}
        />
      </div>
      <Results count={shown.length} noun="société">
        {shown.map((item) => (
          <Card key={item.symbol}>
            <p className="flex items-center gap-2">
              <span className="rounded bg-midnight px-2 py-0.5 font-mono text-xs font-bold text-gold">
                {item.symbol}
              </span>
            </p>
            <p className="mt-2 font-semibold leading-snug text-ink">{item.name}</p>
            <p className="mt-2 flex flex-wrap gap-1.5">
              {item.sector ? <Tag>{item.sector}</Tag> : null}
              {item.country ? <Tag>{item.country}</Tag> : null}
            </p>
          </Card>
        ))}
      </Results>
    </>
  )
}

function BondsList({ items, query }: { items: ListedBond[]; query: string }) {
  const [issuer, setIssuer] = useState('')
  const [includeMatured, setIncludeMatured] = useState(false)
  const shown = items.filter(
    (item) =>
      (includeMatured || item.end_year === null || item.end_year >= currentYear) &&
      (!issuer || item.issuer_type === issuer) &&
      matches(query, item.code, item.name),
  )
  return (
    <>
      <div className="flex flex-wrap items-end gap-4">
        <div className="w-full sm:w-64">
          <Select
            label="Émetteur"
            value={issuer}
            onChange={setIssuer}
            options={unique(items.map((item) => item.issuer_type))}
          />
        </div>
        <label className="flex h-10 items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={includeMatured}
            onChange={(event) => setIncludeMatured(event.target.checked)}
            className="h-4 w-4 accent-gold-deep"
          />
          Afficher aussi les lignes arrivées à échéance
        </label>
      </div>
      <Results count={shown.length} noun="obligation">
        {shown.map((item) => {
          const matured = item.end_year !== null && item.end_year < currentYear
          return (
            <Card key={item.code}>
              <p className="flex items-center justify-between gap-2">
                <span className="rounded bg-midnight px-2 py-0.5 font-mono text-xs font-bold text-sky-300">
                  {item.code}
                </span>
                {item.rate !== null ? (
                  <span className="text-lg font-bold text-ink">{formatNumber(item.rate)} %</span>
                ) : null}
              </p>
              <p className="mt-2 font-semibold leading-snug text-ink">{item.name}</p>
              <p className="mt-2 flex flex-wrap gap-1.5">
                <Tag>{item.issuer_type}</Tag>
                {item.end_year ? (
                  <Tag>
                    {matured ? 'Échue en' : 'Échéance'} {item.end_year}
                  </Tag>
                ) : null}
              </p>
            </Card>
          )
        })}
      </Results>
    </>
  )
}

function FundsList({ items, query }: { items: InvestmentFund[]; query: string }) {
  const [allocation, setAllocation] = useState('')
  const [country, setCountry] = useState('')
  const shown = items.filter(
    (item) =>
      (!allocation || item.allocation === allocation) &&
      (!country || item.fund_country === country) &&
      matches(query, item.name, item.manager, item.depositary),
  )
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:max-w-xl">
        <Select
          label="Catégorie"
          value={allocation}
          onChange={setAllocation}
          options={unique(items.map((item) => item.allocation))}
        />
        <Select
          label="Pays du fonds"
          value={country}
          onChange={setCountry}
          options={unique(items.map((item) => item.fund_country))}
        />
      </div>
      <Results count={shown.length} noun="fonds" invariable>
        {shown.map((item) => (
          <Card key={item.id}>
            <p className="flex flex-wrap gap-1.5">
              <span className="rounded bg-midnight px-2 py-0.5 text-xs font-bold text-violet-300">
                {item.fund_type}
              </span>
              {item.allocation ? <Tag>{item.allocation}</Tag> : null}
            </p>
            <p className="mt-2 font-semibold leading-snug text-ink">{item.name}</p>
            <dl className="mt-2 grid gap-0.5 text-sm text-graphite">
              {item.manager ? (
                <div>
                  <dt className="inline font-medium text-ink">Gestionnaire : </dt>
                  <dd className="inline">{item.manager}</dd>
                </div>
              ) : null}
              {item.depositary ? (
                <div>
                  <dt className="inline font-medium text-ink">Dépositaire : </dt>
                  <dd className="inline">{item.depositary}</dd>
                </div>
              ) : null}
              <div>
                <dt className="inline font-medium text-ink">Valeur liquidative : </dt>
                <dd className="inline">
                  {item.periodicity?.toLowerCase() ?? 'non précisée'}
                  {item.fund_country ? ` · ${item.fund_country}` : ''}
                </dd>
              </div>
            </dl>
          </Card>
        ))}
      </Results>
    </>
  )
}

function BrokersList({ items, query }: { items: Broker[]; query: string }) {
  const [country, setCountry] = useState('')
  const shown = items.filter(
    (item) => (!country || item.country === country) && matches(query, item.name, item.address, item.country),
  )
  return (
    <>
      <div className="w-full sm:w-64">
        <Select
          label="Pays"
          value={country}
          onChange={setCountry}
          options={unique(items.map((item) => item.country))}
        />
      </div>
      <Results count={shown.length} noun="SGI" invariable>
        {shown.map((item) => (
          <Card key={item.id}>
            <p className="font-semibold leading-snug text-ink">{item.name}</p>
            {item.country ? (
              <p className="mt-1">
                <Tag>{item.country}</Tag>
              </p>
            ) : null}
            <ul className="mt-3 grid gap-1.5 text-sm text-graphite">
              {item.address ? (
                <li className="flex gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 flex-none text-gold-deep" aria-hidden="true" />
                  <span>
                    {item.address}
                    {item.po_box ? <span className="block text-xs">{item.po_box}</span> : null}
                  </span>
                </li>
              ) : null}
              {item.phone ? (
                <li className="flex gap-2">
                  <Phone className="mt-0.5 h-4 w-4 flex-none text-gold-deep" aria-hidden="true" />
                  <span>{item.phone}</span>
                </li>
              ) : null}
              {item.email ? (
                <li className="flex gap-2">
                  <Mail className="mt-0.5 h-4 w-4 flex-none text-gold-deep" aria-hidden="true" />
                  <a
                    href={`mailto:${item.email}`}
                    className="break-all text-ink underline-offset-2 hover:underline"
                  >
                    {item.email}
                  </a>
                </li>
              ) : null}
              {item.website ? (
                <li className="flex gap-2">
                  <Globe className="mt-0.5 h-4 w-4 flex-none text-gold-deep" aria-hidden="true" />
                  <a
                    href={item.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all text-ink underline-offset-2 hover:underline"
                  >
                    {item.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                  </a>
                </li>
              ) : null}
            </ul>
          </Card>
        ))}
      </Results>
    </>
  )
}

function Results({
  count,
  noun,
  invariable,
  children,
}: {
  count: number
  noun: string
  invariable?: boolean
  children: ReactNode
}) {
  return (
    <>
      <p className="mt-6 text-sm text-graphite" role="status">
        {count} {noun}
        {count > 1 && !invariable ? 's' : ''}
      </p>
      {count ? (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</ul>
      ) : (
        <p className="mt-3 rounded-lg border border-mist bg-white p-6 text-sm text-graphite">
          Aucun résultat. Essayez un autre mot ou retirez un filtre.
        </p>
      )}
    </>
  )
}

/** Annuaire du marché régional : sociétés cotées, obligations, OPCVM/FCP et SGI. */
export function MarketDirectoryPage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('onglet') as Tab | null
  const tab: Tab = TABS.some((item) => item.key === requested) ? (requested as Tab) : 'actions'
  const [data, setData] = useState<Annuaire | null>(null)
  const [error, setError] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    loadAnnuaire()
      .then(setData)
      .catch(() => setError(true))
  }, [])

  const counts = useMemo<Record<Tab, number>>(
    () => ({
      actions: data?.companies.length ?? 0,
      obligations:
        data?.bonds.filter((bond) => bond.end_year === null || bond.end_year >= currentYear).length ?? 0,
      opcvm: data?.funds.length ?? 0,
      sgi: data?.brokers.length ?? 0,
    }),
    [data],
  )

  const selectTab = (key: Tab) => {
    setQuery('')
    setParams({ onglet: key }, { replace: true })
  }

  return (
    <>
      <PageHero
        eyebrow="Annuaire du marché"
        title="Toutes les valeurs du marché financier régional."
        description="Les sociétés cotées à la BRVM, les obligations, les fonds OPCVM et FCP, et les SGI agréées pour passer vos ordres : une liste de référence pour vous repérer."
      />

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div role="tablist" aria-label="Catégories" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => selectTab(key)}
                className={[
                  'focus-ring inline-flex items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition sm:px-4',
                  tab === key ? 'bg-ink text-white' : 'bg-white text-ink ring-1 ring-mist hover:ring-gold',
                ].join(' ')}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
                {data ? (
                  <span className={tab === key ? 'text-gold' : 'text-graphite'}>{counts[key]}</span>
                ) : null}
              </button>
            ))}
          </div>

          <p className="mt-5 max-w-3xl text-sm leading-6 text-graphite">{INTRO[tab]}</p>

          <label className="relative mt-5 block max-w-xl">
            <span className="sr-only">Rechercher</span>
            <Search
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-graphite"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un nom ou un code…"
              className="focus-ring h-10 w-full rounded-md border border-mist bg-white pl-9 pr-3 text-sm text-ink"
            />
          </label>

          <div className="mt-5">
            {error ? (
              <p className="rounded-lg border border-mist bg-white p-6 text-sm text-graphite">
                L’annuaire n’a pas pu être chargé. Réessayez dans quelques instants.
              </p>
            ) : !data ? (
              <p className="flex items-center gap-2 text-sm text-graphite">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Chargement de l’annuaire…
              </p>
            ) : tab === 'actions' ? (
              <CompaniesList items={data.companies} query={query} />
            ) : tab === 'obligations' ? (
              <BondsList items={data.bonds} query={query} />
            ) : tab === 'opcvm' ? (
              <FundsList items={data.funds} query={query} />
            ) : (
              <BrokersList items={data.brokers} query={query} />
            )}
          </div>

          <p className="mt-10 text-xs leading-5 text-graphite">
            Source : Bourse Régionale des Valeurs Mobilières (brvm.org)
            {data?.updatedAt
              ? `, liste mise à jour le ${new Date(data.updatedAt).toLocaleDateString('fr-FR', { dateStyle: 'long' })}`
              : ''}
            . Informations de référence à visée pédagogique, sans cours ni recommandation d’investissement.
          </p>
        </div>
      </section>
    </>
  )
}
