import { Check, Lock } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { useAuth } from '../context/AuthContext'
import { GUIDE_PAYMENT_ACCOUNTS, GUIDE_PRICE_FCFA, guideOutline, guideSalesOpen } from '../data/guide'
import { sendContactRequest } from '../lib/contactRequests'
import { toFrenchError } from '../lib/errors'
import { hasRole } from '../lib/roles'
import { hasPlanAccess } from '../lib/subscription'
import { declareGuidePayment, getMyGuideOrder, type GuideOrder } from '../lib/guide'

const price = `${GUIDE_PRICE_FCFA.toLocaleString('fr-FR')} FCFA`
const fieldClass =
  'focus-ring mt-1 h-12 w-full rounded-md border border-mist bg-white px-3 text-base text-ink'
const buttonClass =
  'focus-ring inline-flex min-h-12 w-full items-center justify-center rounded-md bg-gold px-5 text-center font-semibold text-ink transition hover:bg-gold/90 disabled:opacity-60'

function WaitingList() {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setState('sending')
    setError('')
    try {
      await sendContactRequest({
        full_name: String(form.get('name')),
        email: String(form.get('email')),
        profile: 'débutant',
        message: 'Liste d’attente du guide BRVM',
      })
      setState('done')
    } catch (caught) {
      setError(toFrenchError(caught, 'L’inscription n’a pas pu être envoyée. Réessayez.'))
      setState('idle')
    }
  }
  if (state === 'done') {
    return <p className="font-semibold text-sage">C’est noté. Vous serez prévenu à la sortie du guide.</p>
  }
  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-4">
      <p className="text-graphite">Le guide sort bientôt. Laissez votre e-mail pour être prévenu.</p>
      <label className="text-sm font-semibold text-ink">
        Prénom
        <input name="name" required maxLength={120} autoComplete="given-name" className={fieldClass} />
      </label>
      <label className="text-sm font-semibold text-ink">
        E-mail
        <input
          name="email"
          type="email"
          required
          maxLength={200}
          autoComplete="email"
          className={fieldClass}
        />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <button disabled={state === 'sending'} className={buttonClass}>
        {state === 'sending' ? 'Envoi…' : 'Rejoindre la liste d’attente'}
      </button>
    </form>
  )
}

function Checkout({ userId }: { userId: string }) {
  const [order, setOrder] = useState<GuideOrder | null | undefined>(undefined)
  const [method, setMethod] = useState(GUIDE_PAYMENT_ACCOUNTS[0]?.method ?? 'wave')
  const [reference, setReference] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    try {
      setOrder(await getMyGuideOrder(userId))
    } catch (caught) {
      setError(toFrenchError(caught, 'Votre commande n’a pas pu être chargée.'))
    }
  }, [userId])
  useEffect(() => {
    void load()
  }, [load])

  if (order === undefined) return <p className="text-graphite">{error || 'Chargement…'}</p>
  if (order?.status === 'payee') {
    return (
      <Link to="/dashboard/guide" className={buttonClass}>
        Lire mon guide
      </Link>
    )
  }
  if (order?.status === 'en_attente') {
    return (
      <p className="text-graphite">
        <strong className="text-ink">Paiement en cours de vérification.</strong> Référence envoyée :{' '}
        {order.payment_reference}. Le guide s’ouvrira dans votre espace membre après validation.
      </p>
    )
  }
  const account = GUIDE_PAYMENT_ACCOUNTS.find((item) => item.method === method)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSending(true)
    setError('')
    try {
      await declareGuidePayment(method, reference)
      await load()
    } catch (caught) {
      setError(toFrenchError(caught, 'La référence n’a pas pu être envoyée.'))
    } finally {
      setSending(false)
    }
  }
  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-4">
      {order?.status === 'refusee' ? (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          Le paiement précédent n’a pas été retrouvé. Vérifiez la référence.
        </p>
      ) : null}
      <label className="text-sm font-semibold text-ink">
        Moyen de paiement
        <select
          value={method}
          onChange={(event) => setMethod(event.target.value as typeof method)}
          className={fieldClass}
        >
          {GUIDE_PAYMENT_ACCOUNTS.map((item) => (
            <option key={item.method} value={item.method}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <p className="text-graphite">
        Envoyez <strong className="text-ink">{price}</strong> au{' '}
        <strong className="text-ink">{account?.number}</strong>, puis recopiez la référence du reçu.
      </p>
      <label className="text-sm font-semibold text-ink">
        Référence du paiement
        <input
          value={reference}
          onChange={(event) => setReference(event.target.value)}
          required
          minLength={4}
          maxLength={80}
          className={fieldClass}
        />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <button disabled={sending} className={buttonClass}>
        {sending ? 'Envoi…' : 'J’ai payé, envoyer la référence'}
      </button>
    </form>
  )
}

export function GuidePage() {
  const { profile } = useAuth()
  // Affichage seulement : c'est la base qui autorise la lecture.
  const included =
    profile !== null && (hasPlanAccess(profile.subscription_plan, 'investor') || hasRole(profile, 'admin'))
  return (
    <>
      <PageHero
        eyebrow="Guide interactif"
        title="Mon premier investissement à la BRVM"
        description="Comprendre la bourse régionale, comparer les SGI et savoir passer un premier ordre, avec des exemples en FCFA."
      />
      <section className="bg-paper">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_400px] lg:px-8">
          <div className="order-2 lg:order-1">
            <h2 className="text-3xl font-semibold text-ink">Ce que contient le guide</h2>
            <ul className="mt-6 divide-y divide-mist rounded-lg border border-mist bg-white px-5">
              {guideOutline.map((title, index) => (
                <li key={title} className="flex items-center gap-3 py-3 text-ink">
                  {index === 0 ? (
                    <Check className="h-5 w-5 flex-none text-sage" aria-hidden="true" />
                  ) : (
                    <Lock className="h-4 w-4 flex-none text-gold-deep" aria-hidden="true" />
                  )}
                  <span className="flex-1">{title}</span>
                  {index === 0 ? <span className="text-sm font-semibold text-sage">Gratuit</span> : null}
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-2xl text-sm leading-6 text-graphite">
              Contenu éducatif, pas un conseil en investissement. Aucun titre n’est recommandé et aucun gain
              n’est promis. Investir comporte un risque de perte en capital.
            </p>
          </div>
          <aside className="order-1 self-start rounded-lg border border-mist bg-white p-6 shadow-soft lg:order-2">
            <p className="text-3xl font-semibold text-ink">{price}</p>
            <p className="mb-6 mt-1 text-sm text-graphite">
              Paiement unique, lecture dans votre espace membre.
            </p>
            {included ? (
              <>
                <p className="mb-4 font-semibold text-sage">Le guide est inclus dans votre accès.</p>
                <Link to="/dashboard/guide" className={buttonClass}>
                  Lire mon guide
                </Link>
              </>
            ) : !guideSalesOpen ? (
              <WaitingList />
            ) : profile ? (
              <Checkout userId={profile.id} />
            ) : (
              <Link to="/login" state={{ from: '/guide' }} className={buttonClass}>
                Se connecter pour acheter
              </Link>
            )}
            {included ? null : (
              <>
                <Link
                  to="/dashboard/guide"
                  className="focus-ring mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-md border border-mist px-5 text-sm font-semibold text-ink hover:border-gold"
                >
                  Lire le chapitre 1 gratuitement
                </Link>
                <p className="mt-4 text-sm leading-6 text-graphite">
                  Le guide est inclus dans les plans Investisseur, Premium et Elite.
                </p>
              </>
            )}
          </aside>
        </div>
      </section>
    </>
  )
}
