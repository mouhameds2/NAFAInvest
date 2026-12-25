import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatSessionDate } from '../lib/marketClosings'
import { supabase } from '../lib/supabase'

type IndexCode = 'composite' | 'brvm30' | 'prestige'

const INDICES: { code: IndexCode; label: string; note: string }[] = [
  { code: 'composite', label: 'BRVM Composite', note: 'Toutes les sociétés cotées à la BRVM.' },
  { code: 'brvm30', label: 'BRVM 30', note: 'Les 30 valeurs les plus liquides, révisées chaque trimestre.' },
  { code: 'prestige', label: 'BRVM Prestige', note: 'Les valeurs du compartiment Prestige.' },
]

type Row = {
  symbol: string
  name: string
  price: number | null
  change: number | null
  ytd: number | null
  per: number | null
  capitalisation: number | null
  priceDate: string | null
}

type SortKey = 'symbol' | 'name' | 'price' | 'change' | 'ytd' | 'per' | 'capitalisation'

const COLUMNS: { key: SortKey; label: string; numeric: boolean; className?: string }[] = [
  { key: 'symbol', label: 'Symbole', numeric: false },
  { key: 'name', label: 'Émetteur', numeric: false, className: 'min-w-[12rem]' },
  { key: 'price', label: 'Cours', numeric: true },
  { key: 'change', label: 'Var. jour', numeric: true },
  { key: 'ytd', label: 'Var. annuelle', numeric: true },
  { key: 'per', label: 'PER', numeric: true },
  { key: 'capitalisation', label: 'Capitalisation', numeric: true },
]

const n = (value: unknown) => (value === null || value === undefined ? null : Number(value))
const fmt = (value: number | null, digits = 0) =>
  value === null
    ? '—'
    : value.toLocaleString('fr-FR', { maximumFractionDigits: digits, minimumFractionDigits: digits })
const percent = (value: number | null) =>
  value === null
    ? '—'
    : `${value > 0 ? '+' : ''}${value.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`
const tone = (value: number | null) =>
  value === null || value === 0
    ? 'bg-cloud text-graphite'
    : value > 0
      ? 'bg-emerald-50 text-emerald-800'
      : 'bg-red-50 text-red-700'

/** Liste des sociétés par indice (BRVM Composite, BRVM 30, BRVM Prestige). */
export function IndexCompanies() {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [members, setMembers] = useState<Record<'brvm30' | 'prestige', Set<string>>>({
    brvm30: new Set(),
    prestige: new Set(),
  })
  const [index, setIndex] = useState<IndexCode>('composite')
  const [sort, setSort] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({
    key: 'capitalisation',
    direction: 'desc',
  })
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!supabase) {
      setFailed(true)
      return
    }
    const db = supabase
    Promise.all([
      db.from('listed_companies').select('symbol, name, last_price, change, price_date, shares'),
      db.from('company_ratios').select('symbol, per, ytd'),
      db.from('index_members').select('index_code, symbol'),
    ])
      .then(([companies, ratios, composition]) => {
        if (companies.error) throw companies.error
        const ratioBySymbol = new Map((ratios.data ?? []).map((row) => [row.symbol, row]))
        setRows(
          (companies.data ?? []).map((company) => {
            const ratio = ratioBySymbol.get(company.symbol)
            const price = n(company.last_price)
            const shares = n(company.shares)
            return {
              symbol: company.symbol,
              name: company.name,
              price,
              change: n(company.change),
              ytd: n(ratio?.ytd),
              per: n(ratio?.per),
              capitalisation: price !== null && shares !== null ? price * shares : null,
              priceDate: company.price_date,
            }
          }),
        )
        const next = { brvm30: new Set<string>(), prestige: new Set<string>() }
        for (const row of composition.data ?? []) {
          if (row.index_code === 'brvm30' || row.index_code === 'prestige')
            next[row.index_code as 'brvm30' | 'prestige'].add(row.symbol)
        }
        setMembers(next)
      })
      .catch(() => setFailed(true))
  }, [])

  const visible = useMemo(() => {
    if (!rows) return []
    const list = index === 'composite' ? rows : rows.filter((row) => members[index].has(row.symbol))
    const factor = sort.direction === 'asc' ? 1 : -1
    return [...list].sort((a, b) => {
      const left = a[sort.key]
      const right = b[sort.key]
      if (left === null && right === null) return 0
      if (left === null) return 1
      if (right === null) return -1
      if (typeof left === 'string' && typeof right === 'string') return left.localeCompare(right) * factor
      return ((left as number) - (right as number)) * factor
    })
  }, [index, members, rows, sort])

  const sessionDate =
    rows
      ?.map((row) => row.priceDate)
      .filter(Boolean)
      .sort()
      .at(-1) ?? null
  const current = INDICES.find((item) => item.code === index)!

  const toggleSort = (key: SortKey, numeric: boolean) =>
    setSort((previous) =>
      previous.key === key
        ? { key, direction: previous.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: numeric ? 'desc' : 'asc' },
    )

  return (
    <section className="bg-paper" aria-labelledby="index-companies-title">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="mb-3 text-sm font-semibold uppercase text-gold-deep">Marché des actions</p>
        <h2 id="index-companies-title" className="text-3xl font-semibold text-ink md:text-4xl">
          Les sociétés par indice
        </h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-graphite">
          Cours, variations, PER et capitalisation des sociétés qui composent les indices de la BRVM.
        </p>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Indice">
          {INDICES.map((item) => {
            const count = item.code === 'composite' ? (rows?.length ?? 0) : members[item.code].size
            return (
              <button
                key={item.code}
                type="button"
                role="tab"
                aria-selected={index === item.code}
                onClick={() => setIndex(item.code)}
                className={[
                  'focus-ring rounded-full border px-4 py-2 text-sm font-semibold',
                  index === item.code
                    ? 'border-ink bg-ink text-white'
                    : 'border-mist bg-white text-ink hover:border-ink',
                ].join(' ')}
              >
                {item.label}
                {rows ? <span className="ml-1.5 opacity-70">({count})</span> : null}
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-sm text-graphite">
          {current.note}
          {sessionDate ? ` Séance du ${formatSessionDate(sessionDate)}.` : ''}
        </p>

        <div className="mt-5 overflow-hidden rounded-lg border border-mist bg-white shadow-sm">
          {failed ? (
            <p className="p-6 text-sm text-red-700">La liste des sociétés n’a pas pu être chargée.</p>
          ) : !rows ? (
            <p className="p-6 text-sm text-graphite">Chargement…</p>
          ) : visible.length === 0 ? (
            <p className="p-6 text-sm text-graphite">
              La composition de cet indice n’est pas encore disponible.
            </p>
          ) : (
            <div className="max-h-[36rem] overflow-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="sticky top-0 z-10 bg-ink text-left text-xs uppercase tracking-wide text-gold">
                  <tr>
                    {COLUMNS.map((column) => {
                      const active = sort.key === column.key
                      const Icon = !active ? ArrowUpDown : sort.direction === 'asc' ? ArrowUp : ArrowDown
                      return (
                        <th
                          key={column.key}
                          scope="col"
                          aria-sort={
                            active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'
                          }
                          className={[
                            'px-3 py-3 font-semibold',
                            column.numeric ? 'text-right' : '',
                            column.className ?? '',
                          ].join(' ')}
                        >
                          <button
                            type="button"
                            onClick={() => toggleSort(column.key, column.numeric)}
                            className="focus-ring inline-flex items-center gap-1 whitespace-nowrap rounded uppercase"
                          >
                            {column.label}
                            <Icon className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                          </button>
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-mist">
                  {visible.map((row) => (
                    <tr key={row.symbol} className="hover:bg-paper">
                      <td className="px-3 py-2.5 font-mono font-bold text-ink">
                        <Link
                          to={`/marches/actions/${row.symbol}`}
                          className="focus-ring rounded hover:text-gold-deep"
                        >
                          {row.symbol}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 text-ink">
                        <Link
                          to={`/marches/actions/${row.symbol}`}
                          className="focus-ring rounded hover:text-gold-deep"
                        >
                          {row.name}
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-ink">
                        {fmt(row.price)}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <span
                          className={[
                            'inline-block whitespace-nowrap rounded px-2 py-0.5 font-semibold tabular-nums',
                            tone(row.change),
                          ].join(' ')}
                        >
                          {percent(row.change)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <span
                          className={[
                            'inline-block whitespace-nowrap rounded px-2 py-0.5 font-semibold tabular-nums',
                            tone(row.ytd),
                          ].join(' ')}
                        >
                          {percent(row.ytd)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-ink">
                        {fmt(row.per, 2)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-ink">
                        {fmt(row.capitalisation)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <p className="mt-3 text-xs leading-5 text-graphite">
          Cours en FCFA. Var. annuelle : depuis le 1er janvier. PER et variation annuelle : Bulletin officiel
          de la cote de la BRVM. Capitalisation = cours × nombre de titres. Ces données sont publiées à titre
          d’information et ne constituent pas un conseil en investissement.
        </p>
      </div>
    </section>
  )
}
