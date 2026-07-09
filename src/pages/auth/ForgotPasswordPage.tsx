import { MailCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export function ForgotPasswordPage() {
  const { resetPassword, isDemoMode } = useAuth()
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setMessage('')

    try {
      await resetPassword(email)
      setMessage(
        isDemoMode
          ? 'Mode démo : aucun email n’est envoyé, mais le flux est prêt.'
          : 'Un email de réinitialisation vient d’être envoyé.',
      )
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Envoi impossible.')
    }
  }

  return (
    <section className="bg-paper">
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center px-4 py-16 sm:px-6 lg:px-8">
        <form onSubmit={handleSubmit} className="rounded-lg border border-mist bg-white p-6 shadow-soft">
          <div className="flex h-12 w-12 items-center justify-center rounded-md bg-ink text-gold">
            <MailCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-3xl font-semibold text-ink">Mot de passe oublié</h1>
          <p className="mt-3 text-sm leading-6 text-graphite">
            Entrez votre email pour recevoir un lien de réinitialisation Supabase.
          </p>
          <label className="mt-6 grid gap-2 text-sm font-semibold text-ink">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
              required
            />
          </label>
          {message ? <p className="mt-4 rounded-md bg-sage/10 p-3 text-sm text-sage">{message}</p> : null}
          {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
          <button
            type="submit"
            className="focus-ring mt-6 inline-flex h-11 w-full items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-white"
          >
            Envoyer le lien
          </button>
          <Link className="mt-5 inline-flex text-sm font-semibold text-gold-deep hover:text-ink" to="/login">
            Retour à la connexion
          </Link>
        </form>
      </div>
    </section>
  )
}
