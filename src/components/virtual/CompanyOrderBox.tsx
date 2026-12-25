import { ArrowDownRight, ArrowUpRight, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { islamicIssue, wantsIslamicFinance } from '../../lib/islamicScreening'
import { loadSymbolHoldings, type SymbolHolding } from '../../lib/virtualPortfolioApi'
import { IslamicWarning } from './IslamicWarning'

const PAGE = '/dashboard/portefeuilles-virtuels'

const orderLink = (kind: 'achat' | 'vente', symbol: string, portfolioId?: string) => {
  const params = new URLSearchParams({ ordre: kind, titre: symbol })
  if (portfolioId) params.set('portefeuille', portfolioId)
  return `${PAGE}?${params.toString()}`
}

const qty = (value: number) => value.toLocaleString('fr-FR', { maximumFractionDigits: 4 })

/** Sur une fiche société : passer un ordre dans un portefeuille virtuel (personne connectée). */
export function CompanyOrderBox({
  symbol,
  name,
  sector,
}: {
  symbol: string
  name: string
  sector: string | null
}) {
  const { isAuthenticated, latestDiagnostic } = useAuth()
  const [holdings, setHoldings] = useState<SymbolHolding[] | null>(null)

  useEffect(() => {
    if (!isAuthenticated) return
    let active = true
    loadSymbolHoldings(symbol)
      .then((result) => active && setHoldings(result))
      .catch(() => active && setHoldings([]))
    return () => {
      active = false
    }
  }, [isAuthenticated, symbol])

  if (!isAuthenticated || holdings === null) return null

  const held = holdings.filter((holding) => holding.quantity > 1e-9)
  const islamic = wantsIslamicFinance(latestDiagnostic)
    ? islamicIssue({ instrument: 'action', symbol, sector, name })
    : null
  const first = holdings[0]?.portfolio.id

  return (
    <div className="mt-6 rounded-lg border border-white/15 bg-white/5 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-white">
        <Wallet className="h-4 w-4 text-gold" aria-hidden="true" />
        Mes portefeuilles virtuels
      </p>
      {held.length ? (
        <ul className="mt-2 grid gap-1 text-sm text-mist">
          {held.map((holding) => (
            <li key={holding.portfolio.id}>
              {qty(holding.quantity)} action{holding.quantity > 1 ? 's' : ''} dans « {holding.portfolio.name}{' '}
              »
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-mist">
          {holdings.length
            ? 'Tu ne détiens pas encore cette action dans tes portefeuilles virtuels.'
            : 'Crée un portefeuille virtuel pour simuler tes ordres sur cette action.'}
        </p>
      )}
      {islamic ? (
        <div className="mt-3">
          <IslamicWarning reason={`${islamic} Tu as choisi la finance islamique dans ton diagnostic.`} />
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          to={orderLink('achat', symbol, held[0]?.portfolio.id ?? first)}
          className="focus-ring inline-flex h-10 items-center gap-1.5 rounded-md bg-gold px-4 text-sm font-semibold text-ink hover:bg-white"
        >
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          Acheter
        </Link>
        {held.length ? (
          <Link
            to={orderLink('vente', symbol, held[0].portfolio.id)}
            className="focus-ring inline-flex h-10 items-center gap-1.5 rounded-md border border-white/40 px-4 text-sm font-semibold text-white hover:bg-white/10"
          >
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            Vendre
          </Link>
        ) : null}
      </div>
      <p className="mt-2 text-xs text-mist">
        Ordre simulé dans ton portefeuille virtuel NAFA Invest, au dernier cours connu. Aucun ordre n’est
        transmis à une SGI.
      </p>
    </div>
  )
}
