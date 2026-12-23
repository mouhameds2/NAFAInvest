import { MessageCircle, Plus, Search, Star } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ErrorMessage,
  fieldClass,
  Loading,
  PostingGate,
  PostMeta,
  primaryButton,
  secondaryButton,
  TeamCheckbox,
  useForumProfile,
} from '../../components/forum/shared'
import { useAuth } from '../../context/AuthContext'
import { toFrenchError } from '../../lib/errors'
import {
  askQuestion,
  forumTopics,
  listQuestions,
  QUESTIONS_PER_PAGE,
  type ForumQuestion,
  type ForumTopic,
} from '../../lib/forum'
import { isStaff } from '../../lib/roles'

type View = 'toutes' | 'sans-reponse' | 'miennes'
const views: { value: View; label: string }[] = [
  { value: 'toutes', label: 'Toutes' },
  { value: 'sans-reponse', label: 'Sans réponse' },
  { value: 'miennes', label: 'Mes questions' },
]

function AskForm({ onCancel }: { onCancel: () => void }) {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [topic, setTopic] = useState<ForumTopic>('debuter')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [asTeam, setAsTeam] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const id = await askQuestion({ topic, title: title.trim(), body: body.trim(), as_team: asTeam })
      navigate(`/dashboard/entraide/${id}`)
    } catch (caught) {
      setError(toFrenchError(caught))
      setBusy(false)
    }
  }

  return (
    <form className="grid gap-5" onSubmit={(event) => void submit(event)}>
      <h2 className="text-xl font-semibold text-ink">Poser une question</h2>
      <label className="grid gap-2 text-sm font-semibold text-ink">
        Thème
        <select
          className={`${fieldClass} h-11`}
          value={topic}
          onChange={(event) => setTopic(event.target.value as ForumTopic)}
        >
          {Object.entries(forumTopics).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-semibold text-ink">
        Votre question
        <input
          className={`${fieldClass} h-11`}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          minLength={10}
          maxLength={150}
          required
          placeholder="Ex. : quels frais regarder avant de choisir une SGI ?"
        />
      </label>
      <label className="grid gap-2 text-sm font-semibold text-ink">
        Détails (facultatif)
        <textarea
          className={`${fieldClass} min-h-32 py-3`}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          maxLength={4000}
        />
      </label>
      {isStaff(profile) ? <TeamCheckbox checked={asTeam} onChange={setAsTeam} /> : null}
      <p className="text-sm leading-6 text-graphite">
        Ne donnez ni montant personnel, ni numéro, ni identifiant. Les liens ne sont pas acceptés.
      </p>
      <ErrorMessage>{error}</ErrorMessage>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={primaryButton}>
          Publier ma question
        </button>
        <button type="button" className={secondaryButton} onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  )
}

export function ForumPage() {
  const { profile } = useAuth()
  const { forumProfile, refresh } = useForumProfile()
  const [asking, setAsking] = useState(false)
  const [view, setView] = useState<View>('toutes')
  const [topic, setTopic] = useState<ForumTopic | ''>('')
  const [search, setSearch] = useState('')
  const [count, setCount] = useState(QUESTIONS_PER_PAGE)
  const [questions, setQuestions] = useState<ForumQuestion[] | null>(null)
  const [error, setError] = useState('')
  const userId = profile?.id

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(
      () => {
        listQuestions(
          {
            topic: topic || undefined,
            search,
            unanswered: view === 'sans-reponse',
            authorId: view === 'miennes' ? userId : undefined,
          },
          count,
        )
          .then((rows) => {
            if (cancelled) return
            setQuestions(rows)
            setError('')
          })
          .catch((caught) => {
            if (cancelled) return
            setQuestions([])
            setError(toFrenchError(caught, 'Impossible de charger les questions.'))
          })
      },
      search ? 300 : 0,
    )
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [topic, search, view, count, userId])

  const filtered = Boolean(topic || search || view !== 'toutes')

  return (
    <div>
      <section className="rounded-lg border border-mist bg-white p-6 shadow-sm">
        {asking ? (
          <PostingGate forumProfile={forumProfile} onReady={refresh}>
            <AskForm onCancel={() => setAsking(false)} />
          </PostingGate>
        ) : (
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-ink">Entraide</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-graphite">
                Posez vos questions sur la BRVM et aidez les autres membres. Les réponses sont des partages
                d’expérience, pas des conseils en investissement.
              </p>
            </div>
            <button type="button" className={`${primaryButton} flex-none`} onClick={() => setAsking(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Poser une question
            </button>
          </div>
        )}
      </section>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <label className="relative">
          <span className="sr-only">Rechercher une question</span>
          <Search
            className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-graphite"
            aria-hidden="true"
          />
          <input
            type="search"
            className={`${fieldClass} h-11 pl-9`}
            placeholder="Rechercher une question"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label>
          <span className="sr-only">Thème</span>
          <select
            className={`${fieldClass} h-11`}
            value={topic}
            onChange={(event) => setTopic(event.target.value as ForumTopic | '')}
          >
            <option value="">Tous les thèmes</option>
            {Object.entries(forumTopics).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Afficher">
        {views.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={view === item.value}
            onClick={() => setView(item.value)}
            className={[
              'focus-ring min-h-11 rounded-md border px-3 text-sm font-semibold transition',
              view === item.value
                ? 'border-ink bg-ink text-white'
                : 'border-mist bg-white text-ink hover:border-gold',
            ].join(' ')}
          >
            {item.label}
          </button>
        ))}
      </div>

      <ErrorMessage>{error}</ErrorMessage>
      {questions === null ? (
        <Loading />
      ) : questions.length === 0 && !error ? (
        <p className="mt-6 rounded-lg border border-mist bg-white p-6 text-sm leading-6 text-graphite">
          {filtered
            ? 'Aucune question ne correspond. Essayez un autre thème, ou posez la vôtre.'
            : 'Aucune question pour l’instant. Posez la première.'}
        </p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {questions.map((question) => (
            <li key={question.id}>
              <Link
                to={`/dashboard/entraide/${question.id}`}
                className="focus-ring block rounded-lg border border-mist bg-white p-5 shadow-sm transition hover:border-gold"
              >
                <p className="text-sm font-semibold text-gold-deep">{forumTopics[question.topic]}</p>
                <h2 className="mt-1 break-words text-lg font-semibold text-ink">{question.title}</h2>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <PostMeta
                    pseudo={question.author?.pseudo}
                    asTeam={question.as_team}
                    date={question.created_at}
                    status={question.status}
                  />
                  <span className="inline-flex items-center gap-1.5 text-sm text-graphite">
                    {question.best_answer_id ? (
                      <>
                        <Star className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                        <span className="sr-only">Meilleure réponse choisie.</span>
                      </>
                    ) : (
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    )}
                    {question.answer_count === 0
                      ? 'Sans réponse'
                      : `${question.answer_count} réponse${question.answer_count > 1 ? 's' : ''}`}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {questions && questions.length >= count ? (
        <button
          type="button"
          className={`${secondaryButton} mt-5`}
          onClick={() => setCount(count + QUESTIONS_PER_PAGE)}
        >
          Afficher plus de questions
        </button>
      ) : null}
    </div>
  )
}
