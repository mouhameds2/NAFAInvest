import { LogIn } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { toFrenchError } from '../../lib/errors'

export function LoginPage() {
  const { signIn, isDemoMode, profile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState(isDemoMode ? 'demo@nafainvest.com' : '')
  const [password, setPassword] = useState(isDemoMode ? 'demo-nafa' : '')
  // Lien de confirmation déjà utilisé ou expiré : Supabase renvoie l'erreur dans l'adresse.
  const linkError = new URLSearchParams(location.hash.replace(/^#/, '')).get('error_code')
  const [error, setError] = useState(
    linkError
      ? 'Ce lien a déjà été utilisé ou a expiré. Si vous avez déjà activé votre compte, connectez-vous ci-dessous.'
      : '',
  )
  const [loading, setLoading] = useState(false)
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  // Déjà connecté (par exemple après le clic sur le lien d'activation) : direction l'espace membre.
  useEffect(() => {
    if (profile) navigate(from, { replace: true })
  }, [profile, from, navigate])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await signIn({ email, password })
      navigate(from)
    } catch (caughtError) {
      setError(toFrenchError(caughtError, 'Connexion impossible. Réessayez dans un instant.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="bg-paper">
      <div className="mx-auto grid min-h-[70vh] max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase text-gold-deep">Connexion</p>
          <h1 className="mt-3 text-4xl font-semibold text-ink md:text-5xl">Accéder à votre espace membre.</h1>
          <p className="mt-5 text-base leading-7 text-graphite">
            Connectez-vous pour retrouver votre diagnostic, votre plan, vos portefeuilles modèles et
            l’assistant IA NAFA.
          </p>
          {isDemoMode ? (
            <p className="mt-5 rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm leading-6 text-ink">
              Mode démo : Supabase n’est pas configuré. Vous pouvez utiliser l’email prérempli pour entrer
              dans le dashboard local.
            </p>
          ) : null}
        </div>

        <form onSubmit={handleSubmit} className="rounded-lg border border-mist bg-white p-6 shadow-soft">
          <div className="flex h-12 w-12 items-center justify-center rounded-md bg-ink text-gold">
            <LogIn className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-2xl font-semibold text-ink">Connexion membre</h2>
          <div className="mt-6 grid gap-4">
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
              Mot de passe
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                required
              />
            </label>
          </div>
          {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="focus-ring mt-6 inline-flex h-12 w-full items-center justify-center rounded-md bg-ink px-5 font-semibold text-white transition hover:bg-midnight disabled:opacity-60"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
          <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm">
            <Link className="font-semibold text-gold-deep hover:text-ink" to="/forgot-password">
              Mot de passe oublié
            </Link>
            <Link className="font-semibold text-gold-deep hover:text-ink" to="/register">
              Créer un compte
            </Link>
          </div>
        </form>
      </div>
    </section>
  )
}
