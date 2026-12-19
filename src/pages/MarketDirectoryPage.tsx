import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe,
  Landmark,
  Loader2,
  Mail,
  MapPin,
  Minus,
  Phone,
  PieChart,
  Scale,
  Search,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CountryFlag } from '../components/CountryFlag'
import { FUND_MANAGER_WEBSITES } from '../data/fundManagers'
import { PageHero } from '../components/PageHero'
import {
  getFundProfile,
  listFundProfileNames,
  loadAnnuaire,
  normalize,
  type Annuaire,
  type Broker,
  type FundProfile,
  type InvestmentFund,
  type ListedBond,
  type ListedCompany,
} from '../lib/annuaire'
import { formatChange, formatNumber, formatSessionDate } from '../lib/marketClosings'
import { loadSecuritiesIssues, type SecuritiesIssue } from '../lib/umoaTitres'

type Tab = 'actions' | 'obligations' | 'titres' | 'opcvm' | 'sgi'

const TABS: { key: Tab; label: string; icon: typeof Building2 }[] = [
  { key: 'actions', label: 'Actions', icon: Building2 },
  { key: 'obligations', label: 'Obligations', icon: Landmark },
  { key: 'titres', label: 'Titres publics', icon: Scale },
  { key: 'opcvm', label: 'OPCVM / FCP', icon: PieChart },
  { key: 'sgi', label: 'SGI', icon: Users },
]

const INTRO: Record<Tab, string> = {
  actions:
    'Les entreprises dont les actions s’échangent à la BRVM. Acheter une action, c’est devenir copropriétaire de l’entreprise : on peut recevoir des dividendes, et le cours peut monter ou baisser.',
  obligations:
    'Une obligation est un prêt à un État, une organisation ou une entreprise. En échange, on reçoit des intérêts (le coupon, ici le taux annuel) jusqu’à l’échéance, date du remboursement.',
  titres:
    'Les États de l’UEMOA empruntent aussi sur le Marché des Titres Publics, organisé par UMOA-Titres : bons du Trésor (BAT, moins de 2 ans) et obligations du Trésor (OAT, 3 ans et plus), émis par adjudication. Les particuliers y accèdent par une SGI ou une banque agréée.',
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
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-ink">
      {children}
    </span>
  )
}

function CountryTag({ country }: { country: string | null }) {
  if (!country) return null
  return (
    <Tag>
      <CountryFlag country={country} className="h-3 w-[18px]" />
      {country}
    </Tag>
  )
}

function Change({ value }: { value: number | null }) {
  if (value === null) return null
  const Icon = value === 0 ? Minus : value > 0 ? ArrowUpRight : ArrowDownRight
  return (
    <span
      className={[
        'inline-flex items-center gap-0.5 text-sm font-semibold',
        value > 0 ? 'text-emerald-700' : value < 0 ? 'text-red-700' : 'text-graphite',
      ].join(' ')}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {formatChange(value)}
    </span>
  )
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
  const priceDate = items.find((item) => item.price_date)?.price_date
  return (
    <>
      {priceDate ? (
        <p className="mb-3 text-xs text-graphite">
          Cours de clôture de la séance du {formatSessionDate(priceDate)}.
        </p>
      ) : null}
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
          <li key={item.symbol}>
            <Link
              to={`/marches/actions/${item.symbol}`}
              className="focus-ring group flex h-full flex-col rounded-lg border border-mist bg-white p-4 shadow-sm transition hover:border-gold"
            >
              <p className="flex items-start justify-between gap-2">
                <span className="rounded bg-midnight px-2 py-0.5 font-mono text-xs font-bold text-gold">
                  {item.symbol}
                </span>
                {item.last_price !== null ? (
                  <span className="text-right">
                    <span className="block font-bold text-ink">{formatNumber(item.last_price)} F</span>
                    <Change value={item.change} />
                  </span>
                ) : null}
              </p>
              <p className="mt-2 font-semibold leading-snug text-ink">{item.name}</p>
              <p className="mt-2 flex flex-wrap gap-1.5">
                {item.sector ? <Tag>{item.sector}</Tag> : null}
                <CountryTag country={item.country} />
              </p>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-gold-deep">
                Voir la fiche
                <ChevronRight
                  className="h-3.5 w-3.5 transition group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </li>
        ))}
      </Results>
    </>
  )
}

function BondsList({ items, query }: { items: ListedBond[]; query: string }) {
  const [issuer, setIssuer] = useState('')
  const [includeMatured, setIncludeMatured] = useState(false)
  const [open, setOpen] = useState<ListedBond | null>(null)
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
            <li key={item.code}>
              <button
                type="button"
                onClick={() => setOpen(item)}
                className="focus-ring group flex h-full w-full flex-col rounded-lg border border-mist bg-white p-4 text-left shadow-sm transition hover:border-gold"
              >
                <span className="flex w-full items-center justify-between gap-2">
                  <span className="rounded bg-midnight px-2 py-0.5 font-mono text-xs font-bold text-sky-300">
                    {item.code}
                  </span>
                  {item.rate !== null ? (
                    <span className="text-lg font-bold text-ink">{formatNumber(item.rate)} %</span>
                  ) : null}
                </span>
                <span className="mt-2 font-semibold leading-snug text-ink">{item.name}</span>
                <span className="mt-2 flex flex-wrap gap-1.5">
                  <Tag>{item.issuer_type}</Tag>
                  {item.end_year ? (
                    <Tag>
                      {matured ? 'Échue en' : 'Échéance'} {item.end_year}
                    </Tag>
                  ) : null}
                </span>
                <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-gold-deep">
                  Voir le détail
                  <ChevronRight
                    className="h-3.5 w-3.5 transition group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </button>
            </li>
          )
        })}
      </Results>
      {open ? <BondDialog bond={open} onClose={() => setOpen(null)} /> : null}
    </>
  )
}

const ISSUER_NOTES: Record<string, string> = {
  État: 'Emprunt d’un État de l’UEMOA (Trésor public). Le risque dépend de la solidité des finances publiques de cet État.',
  'Organisme régional':
    'Emprunt d’une institution régionale (BOAD, BIDC, CRRH-UEMOA…), qui finance des projets de développement ou l’habitat dans la zone.',
  Titrisation:
    'Obligation émise par un fonds commun de titrisation (FCTC) : elle est remboursée grâce à un ensemble de créances (prêts, factures) mis de côté pour cela.',
  Entreprise: 'Emprunt d’une entreprise. Le risque dépend de la santé financière de cette entreprise.',
}

const fullDate = (iso: string | null) =>
  iso
    ? new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '—'

function BondDialog({ bond, onClose }: { bond: ListedBond; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])

  const years = bond.end_year !== null ? bond.end_year - currentYear : null
  const yearlyCoupon = bond.rate !== null ? (10000 * bond.rate) / 100 : null
  const rows: [string, string][] = [
    ['Taux d’intérêt (coupon)', bond.rate !== null ? `${formatNumber(bond.rate)} % par an` : '—'],
    ['Durée', bond.start_year && bond.end_year ? `${bond.start_year} – ${bond.end_year}` : '—'],
    ['Date d’émission', fullDate(bond.issue_date)],
    [
      'Échéance',
      bond.end_year === null
        ? '—'
        : years === null || years < 0
          ? `${bond.end_year}`
          : years === 0
            ? `${bond.end_year} (cette année)`
            : `${bond.end_year} (dans ${years} an${years > 1 ? 's' : ''})`,
    ],

    [
      'Dernier coupon versé',
      bond.last_coupon !== null
        ? `${formatNumber(bond.last_coupon)} F le ${fullDate(bond.last_coupon_date)}`
        : '—',
    ],
  ]
  if (bond.price !== null) rows.push(['Cours (valeur d’une obligation)', `${formatNumber(bond.price)} F`])
  if (bond.accrued_coupon !== null) rows.push(['Coupon couru', `${formatNumber(bond.accrued_coupon)} F`])

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/60 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bond-title"
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-midnight px-2 py-0.5 font-mono text-xs font-bold text-sky-300">
                {bond.code}
              </span>
              <Tag>{bond.issuer_type}</Tag>
            </p>
            <h2 id="bond-title" className="mt-2 text-xl font-semibold leading-snug text-ink">
              {bond.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="focus-ring rounded-md border border-mist p-1.5 text-graphite hover:text-ink"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-5 divide-y divide-mist rounded-lg border border-mist">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
              <dt className="text-graphite">{label}</dt>
              <dd className="text-right font-semibold text-ink">{value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 text-sm leading-6 text-graphite">{ISSUER_NOTES[bond.issuer_type] ?? ''}</p>
        {yearlyCoupon !== null ? (
          <p className="mt-3 rounded-md bg-gold/10 p-3 text-sm leading-6 text-ink">
            <strong>Exemple :</strong> pour une obligation de 10 000 F (valeur la plus courante), un taux de{' '}
            {formatNumber(bond.rate)} % rapporte {formatNumber(yearlyCoupon)} F d’intérêts par an jusqu’au
            remboursement. Certaines obligations remboursent le capital par tranches : les montants versés
            baissent alors au fil des années.
          </p>
        ) : null}
        <p className="mt-4 text-xs text-graphite">
          Information pédagogique, sans recommandation. Source : BRVM.
        </p>
      </div>
    </div>
  )
}

// Ce que recouvre chaque catégorie d'OPCVM (explication pédagogique).
const FUND_CATEGORY_NOTES: Record<string, string> = {
  Actions:
    'Fonds investi surtout en actions cotées à la BRVM. Il peut rapporter davantage sur le long terme, mais sa valeur varie fortement d’une semaine à l’autre : à réserver à un horizon de 5 ans ou plus.',
  Obligataire:
    'Fonds investi surtout en obligations (emprunts d’États et d’entreprises de l’UEMOA). Sa valeur progresse en général régulièrement grâce aux intérêts, avec des variations plus faibles qu’un fonds actions.',
  Monétaire:
    'Fonds placé en titres à très court terme et en liquidités. C’est le moins risqué : il sert surtout à placer une épargne de précaution ou une somme dont on aura besoin bientôt.',
  Diversifié:
    'Fonds qui mélange actions, obligations et liquidités selon les choix du gestionnaire. C’est un compromis entre le rendement des actions et la régularité des obligations.',
}

const RISK_LABELS = ['', 'Très faible', 'Faible', 'Modéré', 'Moyen', 'Assez élevé', 'Élevé', 'Très élevé']

function percent(value: number | null) {
  return value === null ? '—' : formatChange(value)
}

/** SGI dépositaire du fonds dans l'annuaire des SGI (pour son site internet). */
function findDepositary(name: string | null, brokers: Broker[]): Broker | null {
  if (!name) return null
  const key = normalize(name.replace(/^SGI[- ]*/i, '').replace(/\s*S\.?A\.?$/i, ''))
  if (key.length < 3) return null
  return brokers.find((broker) => broker.website && normalize(broker.name).includes(key)) ?? null
}

function FundDialog({
  fund,
  brokers,
  onClose,
}: {
  fund: InvestmentFund
  brokers: Broker[]
  onClose: () => void
}) {
  const [profile, setProfile] = useState<FundProfile | null | undefined>(undefined)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])

  useEffect(() => {
    getFundProfile(fund.name)
      .then(setProfile)
      .catch(() => setProfile(null))
  }, [fund.name])

  const rows: [string, string][] = [
    ['Forme', fund.fund_type === 'FCP' ? 'FCP (fonds commun de placement)' : fund.fund_type],
    ['Catégorie', fund.allocation ?? '—'],
    ['Société de gestion', fund.manager || '—'],
    ['Dépositaire', fund.depositary ?? '—'],
    ['Pays du fonds', fund.fund_country ?? '—'],
    [
      'Valeur liquidative calculée',
      fund.periodicity
        ? fund.periodicity
            .toLowerCase()
            .replace('journalier', 'chaque jour')
            .replace('hebdomadaire', 'chaque semaine')
        : '—',
    ],
  ]
  if (profile) {
    if (profile.horizon_years !== null)
      rows.push(['Durée de placement conseillée', `${profile.horizon_years} ans minimum`])
    if (profile.income_policy)
      rows.push([
        'Revenus du fonds',
        profile.income_policy === 'Capitalisation'
          ? 'Réinvestis (capitalisation)'
          : profile.income_policy === 'Distribution'
            ? 'Versés aux porteurs (distribution)'
            : 'Capitalisation et distribution',
      ])
    if (profile.order_cutoff) rows.push(['Souscription et rachat', profile.order_cutoff])
    if (profile.approval) rows.push(['Agrément', profile.approval])
  }
  const fees: [string, number | null][] = profile
    ? [
        ['Frais d’entrée (maximum)', profile.entry_fee],
        ['Frais de sortie (maximum)', profile.exit_fee],
        ['Frais courants par an', profile.ongoing_fee],
      ]
    : []
  const example = profile?.nav ? Math.floor(100000 / profile.nav) : null

  // Où trouver les informations officielles du fonds.
  const managerSite = profile?.website ?? FUND_MANAGER_WEBSITES[fund.manager] ?? null
  const depositary = findDepositary(fund.depositary, brokers)
  const links: { label: string; href: string; primary?: boolean }[] = []
  if (profile?.document_url) {
    links.push({ label: 'Document d’information du fonds (DICI)', href: profile.document_url, primary: true })
  }
  if (managerSite) {
    links.push({ label: `Site de la société de gestion (${fund.manager})`, href: managerSite })
  }
  if (depositary?.website && depositary.website !== managerSite) {
    links.push({ label: `Site de la SGI dépositaire (${fund.depositary})`, href: depositary.website })
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/60 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="fund-title"
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex flex-wrap items-center gap-1.5">
              <span className="rounded bg-midnight px-2 py-0.5 text-xs font-bold text-violet-300">
                {fund.fund_type}
              </span>
              {fund.allocation ? <Tag>{fund.allocation}</Tag> : null}
              <CountryTag country={fund.fund_country} />
            </p>
            <h2 id="fund-title" className="mt-2 text-xl font-semibold leading-snug text-ink">
              {fund.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="focus-ring rounded-md border border-mist p-1.5 text-graphite hover:text-ink"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {profile?.nav ? (
          <div className="mt-5 rounded-lg bg-ink p-4 text-white">
            <p className="text-xs font-semibold uppercase text-gold">Valeur liquidative (prix d’une part)</p>
            <p className="mt-1 text-2xl font-semibold">{formatNumber(profile.nav)} F</p>
            {profile.nav_date ? <p className="text-xs text-mist">au {fullDate(profile.nav_date)}</p> : null}
            {profile.perf_ytd !== null || profile.perf_1y !== null || profile.perf_3y !== null ? (
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                {(
                  [
                    ['Depuis janvier', profile.perf_ytd],
                    ['1 an', profile.perf_1y],
                    ['3 ans', profile.perf_3y],
                  ] as [string, number | null][]
                ).map(([label, value]) => (
                  <div key={label} className="rounded-md bg-white/10 p-2">
                    <dt className="text-[11px] text-mist">{label}</dt>
                    <dd
                      className={[
                        'text-sm font-semibold',
                        value === null ? 'text-mist' : value >= 0 ? 'text-emerald-300' : 'text-red-300',
                      ].join(' ')}
                    >
                      {percent(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        ) : null}

        {profile?.objective ? (
          <section className="mt-5">
            <h3 className="text-sm font-semibold text-ink">Objectif et stratégie</h3>
            <p className="mt-1 text-sm leading-6 text-graphite">{profile.objective}</p>
            {profile.benchmark ? (
              <p className="mt-2 text-xs text-graphite">
                <strong className="text-ink">Indicateur de référence :</strong> {profile.benchmark}
              </p>
            ) : null}
          </section>
        ) : null}

        {profile?.risk_level ? (
          <section className="mt-5">
            <h3 className="text-sm font-semibold text-ink">
              Niveau de risque : {profile.risk_level}/7 · {RISK_LABELS[profile.risk_level]}
            </h3>
            <div className="mt-2 grid grid-cols-7 gap-1" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6, 7].map((level) => (
                <span
                  key={level}
                  className={[
                    'rounded py-1 text-center text-xs font-semibold',
                    level === profile.risk_level ? 'bg-gold text-ink' : 'bg-paper text-graphite',
                  ].join(' ')}
                >
                  {level}
                </span>
              ))}
            </div>
            <p className="mt-1 flex justify-between text-[11px] text-graphite">
              <span>Risque et rendement plus faibles</span>
              <span>plus élevés</span>
            </p>
          </section>
        ) : null}

        <dl className="mt-5 divide-y divide-mist rounded-lg border border-mist">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
              <dt className="text-graphite">{label}</dt>
              <dd className="text-right font-semibold text-ink">{value}</dd>
            </div>
          ))}
          {fees
            .filter(([, value]) => value !== null)
            .map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                <dt className="text-graphite">{label}</dt>
                <dd className="text-right font-semibold text-ink">{formatNumber(value)} %</dd>
              </div>
            ))}
        </dl>

        {fund.allocation && FUND_CATEGORY_NOTES[fund.allocation] ? (
          <p className="mt-4 text-sm leading-6 text-graphite">{FUND_CATEGORY_NOTES[fund.allocation]}</p>
        ) : null}
        <p className="mt-3 rounded-md bg-gold/10 p-3 text-sm leading-6 text-ink">
          <strong>Comment ça marche :</strong> on achète des « parts » du fonds au prix de la valeur
          liquidative, auprès de la société de gestion ou d’une SGI.
          {example
            ? ` Avec 100 000 F, on obtient environ ${formatNumber(example)} part${example > 1 ? 's' : ''} à ce prix (hors frais).`
            : ''}{' '}
          Si la valeur des placements du fonds monte, la valeur de chaque part monte aussi, et inversement.
        </p>

        {profile === null ? (
          <p className="mt-3 text-sm leading-6 text-graphite">
            Les frais, le niveau de risque et la stratégie figurent dans le document d’information clé (DICI)
            du fonds, disponible auprès de la société de gestion ou de la SGI dépositaire.
          </p>
        ) : null}

        {links.length ? (
          <div className="mt-4 grid gap-2">
            {links.map((link) => (
              <a
                key={link.href + link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className={[
                  'focus-ring inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-center text-sm font-semibold',
                  link.primary
                    ? 'bg-ink text-white hover:bg-midnight'
                    : 'border border-mist text-ink hover:border-gold',
                ].join(' ')}
              >
                {link.primary ? (
                  <FileText className="h-4 w-4 flex-none" aria-hidden="true" />
                ) : (
                  <ExternalLink className="h-4 w-4 flex-none" aria-hidden="true" />
                )}
                {link.label}
              </a>
            ))}
          </div>
        ) : null}

        <p className="mt-4 text-xs text-graphite">
          Information pédagogique, sans recommandation. Les performances passées ne préjugent pas des
          performances futures. Sources : BRVM{profile ? ', document d’information du fonds' : ''}.
        </p>
      </div>
    </div>
  )
}

function FundsList({ items, brokers, query }: { items: InvestmentFund[]; brokers: Broker[]; query: string }) {
  const [allocation, setAllocation] = useState('')
  const [country, setCountry] = useState('')
  const [open, setOpen] = useState<InvestmentFund | null>(null)
  const [detailed, setDetailed] = useState<Set<string>>(new Set())

  useEffect(() => {
    listFundProfileNames()
      .then(setDetailed)
      .catch(() => undefined)
  }, [])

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
          <li key={item.id}>
            <button
              type="button"
              onClick={() => setOpen(item)}
              className="focus-ring group flex h-full w-full flex-col rounded-lg border border-mist bg-white p-4 text-left shadow-sm transition hover:border-gold"
            >
              <span className="flex flex-wrap gap-1.5">
                <span className="rounded bg-midnight px-2 py-0.5 text-xs font-bold text-violet-300">
                  {item.fund_type}
                </span>
                {item.allocation ? <Tag>{item.allocation}</Tag> : null}
                <CountryTag country={item.fund_country} />
              </span>
              <span className="mt-2 font-semibold leading-snug text-ink">{item.name}</span>
              <span className="mt-2 grid gap-0.5 text-sm text-graphite">
                {item.manager ? (
                  <span>
                    <span className="font-medium text-ink">Gestionnaire : </span>
                    {item.manager}
                  </span>
                ) : null}
                <span>
                  <span className="font-medium text-ink">Valeur liquidative : </span>
                  {item.periodicity?.toLowerCase() ?? 'non précisée'}
                </span>
              </span>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-gold-deep">
                {detailed.has(item.name) ? 'Voir la fiche détaillée' : 'Voir le détail'}
                <ChevronRight
                  className="h-3.5 w-3.5 transition group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </button>
          </li>
        ))}
      </Results>
      {open ? <FundDialog fund={open} brokers={brokers} onClose={() => setOpen(null)} /> : null}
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
                <CountryTag country={item.country} />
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

const monthsLabel = (months: number | null) =>
  months === null ? '' : months < 24 ? `${months} mois` : `${Math.round(months / 12)} ans`

function IssueCard({ issue }: { issue: SecuritiesIssue }) {
  const cancelled = issue.status !== 'Planifiée'
  return (
    <Card>
      <p className="flex flex-wrap items-center justify-between gap-2">
        <CountryTag country={issue.country} />
        {cancelled ? (
          <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
            {issue.status}
          </span>
        ) : null}
      </p>
      <p className="mt-2 font-semibold leading-snug text-ink">
        {issue.auction_date ? `Adjudication du ${formatSessionDate(issue.auction_date)}` : issue.title}
      </p>
      {issue.amount !== null ? (
        <p className="text-sm text-graphite">
          Montant recherché : {formatNumber(issue.amount / 1000)} milliard{issue.amount >= 2000 ? 's' : ''} de
          FCFA
        </p>
      ) : null}
      {issue.instruments.length ? (
        <p className="mt-2 flex flex-wrap gap-1.5">
          {issue.instruments.map((instrument, index) => (
            <Tag key={index}>
              {instrument.type} {monthsLabel(instrument.months)}
              {instrument.rate !== null ? ` · ${formatNumber(instrument.rate)} %` : ''}
            </Tag>
          ))}
        </p>
      ) : null}
      {issue.results.length ? (
        <ul className="mt-3 grid gap-1 rounded-md bg-paper p-2 text-sm">
          {issue.results.map((result, index) => (
            <li key={index} className="flex justify-between gap-2">
              <span className="text-graphite">{result.type}</span>
              <span className="font-semibold text-ink">
                {result.yield !== null ? `rendement ${formatNumber(result.yield)} %` : '—'}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {issue.link ? (
        <a
          href={issue.link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-gold-deep hover:underline"
        >
          Détails sur UMOA-Titres
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      ) : null}
    </Card>
  )
}

function SecuritiesList({ query }: { query: string }) {
  const [issues, setIssues] = useState<SecuritiesIssue[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [country, setCountry] = useState('')

  useEffect(() => {
    loadSecuritiesIssues()
      .then(setIssues)
      .catch(() => setFailed(true))
  }, [])

  if (failed) {
    return (
      <p className="rounded-lg border border-mist bg-white p-6 text-sm text-graphite">
        Le calendrier d’UMOA-Titres n’a pas pu être chargé. Consultez-le directement sur{' '}
        <a
          href="https://umoatitres.org/emissions/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          umoatitres.org
        </a>
        .
      </p>
    )
  }
  if (!issues) {
    return (
      <p className="flex items-center gap-2 text-sm text-graphite">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Chargement du calendrier UMOA-Titres…
      </p>
    )
  }

  const today = new Date().toISOString().slice(0, 10)
  const filtered = issues.filter(
    (issue) => (!country || issue.country === country) && matches(query, issue.title, issue.country),
  )
  const upcoming = filtered
    .filter((issue) => (issue.auction_date ?? '') >= today)
    .sort((a, b) => (a.auction_date ?? '').localeCompare(b.auction_date ?? ''))
  const done = filtered
    .filter((issue) => (issue.auction_date ?? '') < today && issue.results.length)
    .slice(0, 12)

  return (
    <>
      <div className="w-full sm:w-64">
        <Select
          label="Pays"
          value={country}
          onChange={setCountry}
          options={unique(issues.map((issue) => issue.country))}
        />
      </div>
      <h2 className="mt-6 text-lg font-semibold text-ink">Prochaines émissions</h2>
      <Results count={upcoming.length} noun="émission">
        {upcoming.map((issue) => (
          <IssueCard key={issue.id} issue={issue} />
        ))}
      </Results>
      <h2 className="mt-10 text-lg font-semibold text-ink">Résultats récents</h2>
      <p className="mt-1 text-sm text-graphite">
        Le rendement moyen indique ce que les investisseurs ont obtenu lors de l’adjudication.
      </p>
      <Results count={done.length} noun="adjudication">
        {done.map((issue) => (
          <IssueCard key={issue.id} issue={issue} />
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

  const counts = useMemo<Record<Tab, number | null>>(
    () => ({
      actions: data?.companies.length ?? 0,
      obligations:
        data?.bonds.filter((bond) => bond.end_year === null || bond.end_year >= currentYear).length ?? 0,
      titres: null,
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
                {data && counts[key] !== null ? (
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
            ) : tab === 'titres' ? (
              <SecuritiesList query={query} />
            ) : tab === 'opcvm' ? (
              <FundsList items={data.funds} brokers={data.brokers} query={query} />
            ) : (
              <BrokersList items={data.brokers} query={query} />
            )}
          </div>

          <p className="mt-10 text-xs leading-5 text-graphite">
            {tab === 'titres'
              ? 'Source : UMOA-Titres (umoatitres.org), données lues en direct.'
              : `Source : Bourse Régionale des Valeurs Mobilières (brvm.org)${
                  data?.updatedAt
                    ? `, liste mise à jour le ${new Date(data.updatedAt).toLocaleDateString('fr-FR', { dateStyle: 'long' })}`
                    : ''
                }.`}{' '}
            Informations à visée pédagogique, sans recommandation d’investissement.
          </p>
        </div>
      </section>
    </>
  )
}
