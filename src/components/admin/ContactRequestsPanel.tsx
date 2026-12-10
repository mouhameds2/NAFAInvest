import { CheckCircle2, Inbox, Loader2, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { listContactRequests, setContactRequestStatus, type ContactRequest } from '../../lib/contactRequests'
import { toFrenchError } from '../../lib/errors'

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })

/** Demandes reçues par le formulaire de contact / liste d'attente (admin et support). */
export function ContactRequestsPanel() {
  const [requests, setRequests] = useState<ContactRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showDone, setShowDone] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setRequests(await listContactRequests())
      setError('')
    } catch (caughtError) {
      setError(toFrenchError(caughtError, 'Impossible de charger les demandes.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const toggleStatus = async (request: ContactRequest) => {
    const next = request.status === 'nouveau' ? 'traité' : 'nouveau'
    try {
      await setContactRequestStatus(request.id, next)
      setRequests((current) =>
        current.map((item) => (item.id === request.id ? { ...item, status: next } : item)),
      )
    } catch (caughtError) {
      setError(toFrenchError(caughtError, 'Le statut n’a pas pu être modifié.'))
    }
  }

  const pending = requests.filter((request) => request.status === 'nouveau')
  const visible = showDone ? requests : pending

  return (
    <div className="mt-6 rounded-lg border border-mist bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-2xl font-semibold text-ink">
          <Inbox className="h-6 w-6 text-gold-deep" aria-hidden="true" />
          Demandes de contact
          <span className="rounded-md bg-gold/15 px-2 py-0.5 text-sm text-gold-deep">
            {pending.length} à traiter
          </span>
        </h2>
        <label className="flex items-center gap-2 text-sm text-graphite">
          <input
            type="checkbox"
            checked={showDone}
            onChange={(event) => setShowDone(event.target.checked)}
            className="h-4 w-4 accent-gold"
          />
          Afficher aussi les demandes traitées
        </label>
      </div>

      {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

      {loading ? (
        <p className="mt-5 flex items-center gap-2 text-sm text-graphite">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Chargement…
        </p>
      ) : visible.length === 0 ? (
        <p className="mt-5 text-sm text-graphite">
          Aucune demande {showDone ? '' : 'à traiter '}pour l’instant.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-mist">
          {visible.map((request) => (
            <li key={request.id} className="grid gap-2 py-4 md:grid-cols-[1fr_auto] md:items-start">
              <div>
                <p className="font-semibold text-ink">
                  {request.full_name}{' '}
                  <span className="text-sm font-normal text-graphite">
                    · {request.profile}
                    {request.country ? ` · ${request.country}` : ''} ·{' '}
                    {dateFormat.format(new Date(request.created_at))}
                  </span>
                </p>
                <p className="text-sm text-graphite">
                  <a className="font-semibold text-gold-deep hover:text-ink" href={`mailto:${request.email}`}>
                    {request.email}
                  </a>
                  {request.phone ? ` · ${request.phone}` : ''}
                </p>
                {request.message ? (
                  <p className="mt-2 whitespace-pre-line rounded-md bg-paper p-3 text-sm leading-6 text-ink">
                    {request.message}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => void toggleStatus(request)}
                className="focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-md border border-mist px-3 text-sm font-semibold text-ink transition hover:border-gold"
              >
                {request.status === 'nouveau' ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-sage" aria-hidden="true" />
                    Marquer comme traitée
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Remettre à traiter
                  </>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
