import { CheckCircle2, Loader2, Mail, MessageCircle } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'
import { useAuth } from '../context/AuthContext'
import {
  CONTACT_EMAIL,
  CONTACT_EMAIL_URL,
  CONTACT_WHATSAPP_DISPLAY,
  CONTACT_WHATSAPP_URL,
} from '../data/contact'
import { sendContactRequest, type ContactProfile } from '../lib/contactRequests'
import { OTHER_COUNTRIES, UEMOA_COUNTRIES } from '../lib/diagnostic'
import { toFrenchError } from '../lib/errors'

const contactItems = [
  {
    label: 'WhatsApp',
    value: CONTACT_WHATSAPP_DISPLAY,
    href: CONTACT_WHATSAPP_URL,
    icon: MessageCircle,
  },
  { label: 'E-mail', value: CONTACT_EMAIL, href: CONTACT_EMAIL_URL, icon: Mail },
]

const profiles: { value: ContactProfile; label: string }[] = [
  { value: 'débutant', label: 'Je débute' },
  { value: 'investisseur', label: 'J’investis déjà' },
  { value: 'expert', label: 'Investisseur expérimenté' },
  { value: 'diaspora', label: 'Je vis hors de la zone UEMOA (diaspora)' },
  { value: 'entreprise', label: 'Entreprise ou organisation' },
]

type ContactTopic = {
  title: string
  description: string
  /** Ajouté en tête du message, pour que l'équipe reconnaisse les candidatures. */
  tag: string
  profile: ContactProfile
  messageLabel: string
  template: string
}

// Formulaire prérempli depuis la page NAFA Elite (/contact?sujet=…).
const topics: Record<string, ContactTopic> = {
  'rencontre-projet': {
    title: 'Proposer mon projet pour la rencontre de Dakar.',
    description:
      'Présentez votre projet en quelques lignes. N’envoyez pas de document confidentiel à cette étape.',
    tag: '[Rencontre NAFA Elite · Porteur de projet]',
    profile: 'entreprise',
    messageLabel: 'Votre projet',
    template:
      'Nom du projet :\nSecteur et pays :\nOù en est le projet :\nMontant ou partenariat recherché :\nLe projet en quelques phrases :',
  },
  'rencontre-investisseur': {
    title: 'Participer à la rencontre de Dakar comme investisseur.',
    description:
      'Dites-nous quels projets vous intéressent. Votre demande ne vous engage à aucun investissement.',
    tag: '[Rencontre NAFA Elite · Investisseur]',
    profile: 'investisseur',
    messageLabel: 'Ce que vous recherchez',
    template: 'Secteurs qui m’intéressent :\nPays :\nForme de partenariat envisagée :\nMon expérience :',
  },
}

const inputClass =
  'focus-ring h-11 w-full min-w-0 rounded-md border border-mist bg-white px-3 font-normal text-ink'

export function ContactPage() {
  const { profile } = useAuth()
  const [searchParams] = useSearchParams()
  const topicKey = searchParams.get('sujet') ?? ''
  const topic = Object.keys(topics).includes(topicKey) ? topics[topicKey] : null
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    // Champ piège invisible : rempli seulement par les robots.
    if (form.get('website')) {
      setSent(true)
      return
    }
    const message = String(form.get('message') ?? '')
    setError('')
    setBusy(true)
    try {
      await sendContactRequest({
        full_name: String(form.get('name') ?? ''),
        email: String(form.get('email') ?? ''),
        phone: String(form.get('phone') ?? ''),
        country: String(form.get('country') ?? ''),
        profile: String(form.get('profile') ?? 'débutant') as ContactProfile,
        message: topic ? `${topic.tag}\n${message}` : message,
      })
      setSent(true)
    } catch (caughtError) {
      setError(
        toFrenchError(
          caughtError,
          'Votre message n’a pas pu être envoyé. Réessayez ou écrivez-nous par e-mail.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHero
        eyebrow={topic ? 'NAFA Elite' : 'Contact'}
        title={topic?.title ?? 'Rejoindre la liste d’attente ou nous poser une question.'}
        description={
          topic?.description ??
          'Laissez vos coordonnées pour être prévenu des nouveautés (club, analyses, abonnements) ou écrivez-nous directement.'
        }
      />

      <section className="bg-paper">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_0.75fr] lg:px-8">
          {sent ? (
            <div className="rounded-lg border border-mist bg-white p-6 shadow-sm" role="status">
              <div className="flex h-12 w-12 items-center justify-center rounded-md bg-gold/15 text-gold-deep">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-2xl font-semibold text-ink">Message bien reçu, merci !</h2>
              <p className="mt-3 text-sm leading-6 text-graphite">
                {topic
                  ? 'Votre candidature est enregistrée. L’équipe la lira et vous répondra par e-mail.'
                  : 'Vous êtes inscrit sur la liste d’attente. Nous vous répondrons par e-mail.'}{' '}
                Pour une question urgente, écrivez-nous sur WhatsApp.
              </p>
            </div>
          ) : (
            <form
              key={topicKey}
              className="min-w-0 rounded-lg border border-mist bg-white p-6 shadow-sm"
              onSubmit={(event) => void handleSubmit(event)}
            >
              <SectionHeader
                eyebrow="Formulaire"
                title="Votre profil"
                description="Ces informations servent uniquement à vous répondre et à vous prévenir des nouveautés. Elles ne sont ni vendues ni partagées."
              />
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-ink">
                  Nom
                  <input
                    className={inputClass}
                    name="name"
                    required
                    maxLength={120}
                    autoComplete="name"
                    defaultValue={profile?.full_name ?? ''}
                  />
                </label>
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-ink">
                  E-mail
                  <input
                    className={inputClass}
                    name="email"
                    type="email"
                    required
                    maxLength={200}
                    autoComplete="email"
                    defaultValue={profile?.email ?? ''}
                  />
                </label>
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-ink">
                  Téléphone ou WhatsApp (facultatif)
                  <input className={inputClass} name="phone" type="tel" maxLength={40} autoComplete="tel" />
                </label>
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-ink">
                  Pays
                  <select className={inputClass} name="country" defaultValue={profile?.country ?? ''}>
                    <option value="">Choisir…</option>
                    <optgroup label="Zone UEMOA">
                      {UEMOA_COUNTRIES.map((country) => (
                        <option key={country}>{country}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Diaspora">
                      {OTHER_COUNTRIES.map((country) => (
                        <option key={country}>{country}</option>
                      ))}
                    </optgroup>
                  </select>
                </label>
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-ink sm:col-span-2">
                  Vous êtes
                  <select
                    className={inputClass}
                    name="profile"
                    defaultValue={topic?.profile ?? 'débutant'}
                    required
                  >
                    {profiles.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-ink sm:col-span-2">
                  {topic?.messageLabel ?? 'Message (facultatif)'}
                  <textarea
                    className="focus-ring min-h-36 w-full min-w-0 rounded-md border border-mist px-3 py-3 font-normal text-ink"
                    name="message"
                    maxLength={2900}
                    rows={topic ? 9 : undefined}
                    required={Boolean(topic)}
                    defaultValue={topic?.template ?? ''}
                  />
                </label>
                <label className="hidden" aria-hidden="true">
                  Site web
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              {error ? (
                <p role="alert" className="mt-5 rounded-md bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={busy}
                className="focus-ring mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-md bg-ink px-6 font-semibold text-white transition hover:bg-midnight disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                Envoyer
              </button>
            </form>
          )}

          <aside className="min-w-0 space-y-5">
            <SectionHeader
              eyebrow="Coordonnées"
              title="Nous écrire directement."
              description="Pour une question rapide, WhatsApp est le plus simple. Nous ne donnons pas de conseil personnalisé en investissement."
            />
            <div className="grid gap-4">
              {contactItems.map((item) => {
                const Icon = item.icon
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="focus-ring block rounded-lg border border-mist bg-white p-5 shadow-sm transition hover:border-gold"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h2 className="font-semibold text-ink">{item.label}</h2>
                        <p className="text-sm text-graphite">{item.value}</p>
                      </div>
                    </div>
                  </a>
                )
              })}
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
