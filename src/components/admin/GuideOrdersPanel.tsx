import { BookOpen, Loader2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toFrenchError } from '../../lib/errors'
import {
  listGuideOrders,
  setGuideOrderStatus,
  type GuideOrderStatus,
  type GuideOrderWithBuyer,
} from '../../lib/guide'

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
const statusLabels: Record<GuideOrderStatus, string> = {
  en_attente: 'À vérifier',
  payee: 'Payée',
  refusee: 'Refusée',
  remboursee: 'Remboursée',
}
const methodLabels = { wave: 'Wave', orange_money: 'Orange Money', agregateur: 'Paiement en ligne' }

/** Commandes du guide : l'admin valide après avoir vu l'argent sur le compte marchand. */
export function GuideOrdersPanel({ isAdmin }: { isAdmin: boolean }) {
  const [orders, setOrders] = useState<GuideOrderWithBuyer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    try {
      setOrders(await listGuideOrders())
      setError('')
    } catch (caught) {
      setError(toFrenchError(caught, 'Impossible de charger les commandes.'))
    } finally {
      setLoading(false)
    }
  }, [])
  useEffect(() => {
    void load()
  }, [load])
  const change = async (id: string, status: GuideOrderStatus) => {
    try {
      await setGuideOrderStatus(id, status)
      await load()
    } catch (caught) {
      setError(toFrenchError(caught, 'La commande n’a pas pu être modifiée.'))
    }
  }
  const action = (order: GuideOrderWithBuyer, status: GuideOrderStatus, label: string) => (
    <button
      type="button"
      onClick={() => void change(order.id, status)}
      className="focus-ring min-h-11 rounded-md border border-mist px-3 text-sm font-semibold text-ink hover:border-gold"
    >
      {label}
    </button>
  )

  return (
    <div className="mt-6 rounded-lg border border-mist bg-white p-6 shadow-sm">
      <h2 className="flex flex-wrap items-center gap-2 text-2xl font-semibold text-ink">
        <BookOpen className="h-6 w-6 text-gold-deep" aria-hidden="true" />
        Ventes du guide
        <span className="rounded-md bg-gold/15 px-2 py-0.5 text-sm text-gold-deep">
          {orders.filter((order) => order.status === 'en_attente').length} à vérifier
        </span>
      </h2>
      <p className="mt-2 text-sm text-graphite">
        Validez seulement après avoir vu le paiement sur votre compte Wave ou Orange Money.
      </p>
      {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      {loading ? (
        <Loader2 className="mt-5 h-5 w-5 animate-spin text-graphite" aria-label="Chargement" />
      ) : orders.length === 0 ? (
        <p className="mt-5 text-sm text-graphite">Aucune commande pour l’instant.</p>
      ) : (
        <ul className="mt-5 divide-y divide-mist">
          {orders.map((order) => (
            <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0">
                <p className="font-semibold text-ink">
                  {order.buyer?.full_name ?? 'Membre'} · {order.amount_fcfa.toLocaleString('fr-FR')} FCFA ·{' '}
                  {statusLabels[order.status]}
                </p>
                <p className="break-words text-sm text-graphite">
                  {methodLabels[order.payment_method]} {order.payment_reference} · {order.buyer?.email} ·{' '}
                  {dateFormat.format(new Date(order.created_at))}
                </p>
              </div>
              {isAdmin ? (
                <div className="flex flex-wrap gap-2">
                  {order.status === 'en_attente' ? (
                    <>
                      {action(order, 'payee', 'Paiement reçu')}
                      {action(order, 'refusee', 'Refuser')}
                    </>
                  ) : null}
                  {order.status === 'payee' ? action(order, 'remboursee', 'Marquer remboursée') : null}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
