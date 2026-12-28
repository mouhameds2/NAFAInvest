import { MailCheck, UserRoundPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { OTHER_COUNTRIES, readPendingDiagnostic, UEMOA_COUNTRIES } from '../../lib/diagnostic'
import { toFrenchError } from '../../lib/errors'

export function RegisterPage() {
  const { register, isDemoMode } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [country, setCountry] = useState('')
  const [consent, setConsent] = useState(false)
  const [confirmationSentTo, setConfirmationSentTo] = useState('')
  const hasPendingDiagnostic = readPendingDiagnostic() !== null
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await register({ fullName, email: email.trim().toLowerCase(), phone, country, password })
      if (result.needsEmailConfirmation) {
        setConfirmationSentTo(email.trim().toLowerCase())
      } else {
        navigate('/dashboard')
      }
    } catch (caughtError) {
      setError(toFrenchError(caughtError, 'L’inscription n’a pas pu aboutir. Réessayez dans un instant.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="bg-paper">
      <div className="mx-auto grid min-h-[70vh] max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase text-gold-deep">Inscription</p>
          <h1 className="mt-3 text-4xl font-semibold text-ink md:text-5xl">Créer un espace membre NAFA.</h1>
          <p className="mt-5 text-base leading-7 text-graphite">
            Votre compte servira à sauvegarder le diagnostic, le plan d’abonnement, les conversations IA et le
            futur portefeuille investisseur.
          </p>
          {isDemoMode ? (
            <p className="mt-5 rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm leading-6 text-ink">
              Mode démo : l’inscription est stockée localement jusqu’à la configuration Supabase.
            </p>
          ) : null}
        </div>

        {confirmationSentTo ? (
          <div className="rounded-lg border border-mist bg-white p-6 shadow-soft" role="status">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-gold/15 text-gold-deep">
              <MailCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-2xl font-semibold text-ink">Vérifiez votre boîte mail</h2>
            <p className="mt-3 text-sm leading-6 text-graphite">
              Nous avons envoyé un lien d’activation à{' '}
              <strong className="text-ink">{confirmationSentTo}</strong>. Cliquez dessus pour activer votre
              compte : vous serez connecté automatiquement.
            </p>
            {hasPendingDiagnostic ? (
              <p className="mt-3 rounded-md bg-paper p-3 text-sm leading-6 text-ink">
                Votre diagnostic est gardé : il sera enregistré dans votre espace dès votre première
                connexion.
              </p>
            ) : null}
            <p className="mt-3 text-sm leading-6 text-graphite">
              Rien reçu après quelques minutes ? Regardez dans les courriers indésirables.
            </p>
            <Link
              to="/login"
              className="focus-ring mt-6 inline-flex h-12 w-full items-center justify-center rounded-md border border-mist px-5 font-semibold text-ink transition hover:border-gold"
            >
              J’ai activé mon compte : me connecter
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-lg border border-mist bg-white p-6 shadow-soft">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-ink text-gold">
              <UserRoundPlus className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-2xl font-semibold text-ink">Nouveau compte</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Nom complet
                <input
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                  required
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Email
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                  required
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Téléphone (facultatif)
                <input
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Pays
                <select
                  required
                  value={country}
                  onChange={(event) => setCountry(event.target.value)}
                  className="focus-ring h-11 rounded-md border border-mist bg-white px-3 font-normal text-ink"
                >
                  <option value="" disabled>
                    Choisir…
                  </option>
                  <optgroup label="Zone UEMOA">
                    {UEMOA_COUNTRIES.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </optgroup>
                  <optgroup label="Diaspora">
                    {OTHER_COUNTRIES.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </optgroup>
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink sm:col-span-2">
                Mot de passe
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,}"
                  title="Au moins 8 caractères, avec des lettres et des chiffres"
                />
                <span className="text-xs font-normal text-graphite">
                  Au moins 8 caractères, avec des lettres et des chiffres.
                </span>
              </label>
            </div>
            <label className="mt-5 flex items-start gap-3 text-sm leading-6 text-graphite">
              <input
                type="checkbox"
                required
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                className="mt-1 h-4 w-4 flex-none accent-gold"
              />
              <span>
                J’accepte que NAFA Invest utilise ces informations pour gérer mon compte et m’envoyer les
                contenus de la plateforme. Elles ne sont ni vendues ni partagées.{' '}
                <Link to="/methode-transparence" className="font-semibold text-gold-deep hover:text-ink">
                  En savoir plus
                </Link>
              </span>
            </label>
            {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
            <button
              type="submit"
              disabled={loading}
              className="focus-ring mt-6 inline-flex h-12 w-full items-center justify-center rounded-md bg-ink px-5 font-semibold text-white transition hover:bg-midnight disabled:opacity-60"
            >
              {loading ? 'Création...' : 'Créer mon compte'}
            </button>
            <p className="mt-5 text-sm text-graphite">
              Déjà inscrit ?{' '}
              <Link className="font-semibold text-gold-deep hover:text-ink" to="/login">
                Se connecter
              </Link>
            </p>
          </form>
        )}
      </div>
    </section>
  )
}
