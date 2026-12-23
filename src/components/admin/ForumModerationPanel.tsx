import { Flag } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toFrenchError } from '../../lib/errors'
import {
  listReportedPosts,
  moderatePost,
  reportReasons,
  setSuspended,
  type ReportedPost,
} from '../../lib/forum'
import { ErrorMessage, Loading, primaryButton, secondaryButton } from '../forum/shared'

/** Messages de l'entraide signalés par les membres (admin et modérateurs). */
export function ForumModerationPanel() {
  const [posts, setPosts] = useState<ReportedPost[] | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      setPosts(await listReportedPosts())
    } catch (caught) {
      setPosts((current) => current ?? [])
      setError(toFrenchError(caught, 'Impossible de charger les signalements.'))
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const run = async (action: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await action()
      await load()
    } catch (caught) {
      setError(toFrenchError(caught))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mt-6 rounded-lg border border-mist bg-white p-6 shadow-sm">
      <h2 className="flex flex-wrap items-center gap-2 text-2xl font-semibold text-ink">
        <Flag className="h-6 w-6 text-gold-deep" aria-hidden="true" />
        Entraide : signalements
        <span className="rounded-md bg-gold/15 px-2 py-0.5 text-sm text-gold-deep">
          {posts?.length ?? 0} à traiter
        </span>
      </h2>
      <p className="mt-3 text-sm leading-6 text-graphite">
        Un message signalé par 3 membres est masqué automatiquement, jusqu’à votre décision.
      </p>
      <ErrorMessage>{error}</ErrorMessage>
      {posts === null ? (
        <Loading />
      ) : posts.length === 0 ? (
        <p className="mt-5 text-sm text-graphite">Aucun signalement à traiter.</p>
      ) : (
        <ul className="mt-5 divide-y divide-mist">
          {posts.map((post) => (
            <li key={post.target.id} className="py-5">
              <p className="text-sm text-graphite">
                {post.target.kind === 'question' ? 'Question' : 'Réponse'} de{' '}
                <span className="font-semibold text-ink">{post.pseudo}</span>
                {post.suspended ? ' (suspendu)' : ''} · {post.reasons.length} signalement
                {post.reasons.length > 1 ? 's' : ''} ·{' '}
                {post.status === 'masqué' ? 'masqué' : 'encore visible'}
              </p>
              <p className="mt-1 text-sm font-semibold text-red-700">
                {[...new Set(post.reasons)].map((reason) => reportReasons[reason]).join(', ')}
              </p>
              <Link
                to={`/dashboard/entraide/${post.questionId}`}
                className="focus-ring mt-2 inline-block break-words font-semibold text-ink underline decoration-gold underline-offset-4"
              >
                {post.title}
              </Link>
              {post.body ? (
                <p className="mt-2 whitespace-pre-line break-words rounded-md bg-paper p-3 text-sm leading-6 text-ink">
                  {post.body}
                </p>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  className={primaryButton}
                  onClick={() => void run(() => moderatePost(post.target, 'masqué'))}
                >
                  Masquer
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className={secondaryButton}
                  onClick={() => void run(() => moderatePost(post.target, 'visible'))}
                >
                  Garder visible
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className={secondaryButton}
                  onClick={() => void run(() => setSuspended(post.authorId, !post.suspended))}
                >
                  {post.suspended ? 'Lever la suspension' : `Suspendre ${post.pseudo}`}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
