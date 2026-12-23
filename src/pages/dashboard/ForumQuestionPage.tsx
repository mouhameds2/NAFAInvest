import { ArrowLeft, Star } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ConfirmButton,
  EditTeamPostForm,
  ErrorMessage,
  fieldClass,
  linkButton,
  Loading,
  PostingGate,
  PostMeta,
  primaryButton,
  ReportButton,
  TeamCheckbox,
  useForumProfile,
} from '../../components/forum/shared'
import { useAuth } from '../../context/AuthContext'
import { toFrenchError } from '../../lib/errors'
import {
  answerQuestion,
  deletePost,
  forumTopics,
  getQuestion,
  listAnswers,
  moderatePost,
  setBestAnswer,
  type ForumAnswer,
  type ForumQuestion,
} from '../../lib/forum'
import { hasRole, isStaff } from '../../lib/roles'

export function ForumQuestionPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { forumProfile, refresh } = useForumProfile()
  const [question, setQuestion] = useState<ForumQuestion | null | undefined>(undefined)
  const [answers, setAnswers] = useState<ForumAnswer[]>([])
  const [error, setError] = useState('')
  const [reply, setReply] = useState('')
  const [asTeam, setAsTeam] = useState(false)
  const [busy, setBusy] = useState(false)
  const [replyError, setReplyError] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const isModerator = hasRole(profile, 'moderator')

  const load = useCallback(async () => {
    try {
      const [nextQuestion, nextAnswers] = await Promise.all([
        getQuestion(id),
        listAnswers(id).catch(() => []),
      ])
      setQuestion(nextQuestion)
      setAnswers(nextAnswers)
    } catch (caught) {
      setError(toFrenchError(caught, 'Impossible de charger cette question.'))
      setQuestion((current) => current ?? null)
    }
  }, [id])

  useEffect(() => {
    setQuestion(undefined)
    setError('')
    void load()
  }, [load])

  /** Exécute une action puis recharge la page ; l'erreur éventuelle s'affiche en haut. */
  const run = async (action: () => Promise<void>, after: () => void | Promise<void> = load) => {
    setError('')
    try {
      await action()
      await after()
    } catch (caught) {
      setError(toFrenchError(caught))
    }
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setReplyError('')
    try {
      await answerQuestion(id, reply, asTeam)
      setReply('')
      await load()
    } catch (caught) {
      setReplyError(toFrenchError(caught))
    } finally {
      setBusy(false)
    }
  }

  const finishEditing = async () => {
    await load()
    setEditing(null)
  }
  /** L'équipe corrige les messages publiés au nom de NAFA Invest, jamais ceux des membres. */
  const canEdit = (post: { id: string; as_team: boolean }) =>
    post.as_team && isStaff(profile) && editing !== post.id

  const back = (
    <Link
      to="/dashboard/entraide"
      className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-ink"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Toutes les questions
    </Link>
  )

  if (question === undefined) return <Loading />
  if (question === null) {
    return (
      <div>
        {back}
        <p className="mt-3 rounded-lg border border-mist bg-white p-6 text-sm text-graphite">
          {error || 'Cette question n’existe plus ou a été retirée.'}
        </p>
      </div>
    )
  }

  const isMine = question.author_id === profile?.id
  const ordered = [...answers].sort(
    (a, b) => Number(b.id === question.best_answer_id) - Number(a.id === question.best_answer_id),
  )

  return (
    <div>
      {back}
      <ErrorMessage>{error}</ErrorMessage>
      <article className="mt-3 rounded-lg border border-mist bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold text-gold-deep">{forumTopics[question.topic]}</p>
        <h1 className="mt-2 break-words text-2xl font-semibold text-ink md:text-3xl">{question.title}</h1>
        <div className="mt-3">
          <PostMeta
            pseudo={question.author?.pseudo}
            asTeam={question.as_team}
            date={question.created_at}
            edited={question.edited_at}
            status={question.status}
          />
        </div>
        {editing === question.id ? (
          <EditTeamPostForm
            target={{ kind: 'question', id: question.id }}
            title={question.title}
            body={question.body}
            onDone={finishEditing}
            onCancel={() => setEditing(null)}
          />
        ) : question.body ? (
          <p className="mt-5 whitespace-pre-line break-words text-base leading-7 text-ink">{question.body}</p>
        ) : null}
        <div className="mt-4 flex flex-wrap items-center gap-x-5">
          {!isMine && forumProfile && !forumProfile.suspended ? (
            <ReportButton target={{ kind: 'question', id: question.id }} />
          ) : null}
          {canEdit(question) ? (
            <button type="button" className={linkButton} onClick={() => setEditing(question.id)}>
              Modifier
            </button>
          ) : null}
          {isMine && question.answer_count === 0 && question.status === 'visible' ? (
            <ConfirmButton
              label="Supprimer"
              confirmLabel="Supprimer ma question"
              onConfirm={() =>
                run(
                  () => deletePost({ kind: 'question', id: question.id }),
                  () => navigate('/dashboard/entraide'),
                )
              }
            />
          ) : null}
          {isModerator ? (
            <ConfirmButton
              label={question.status === 'visible' ? 'Masquer' : 'Rétablir'}
              confirmLabel={question.status === 'visible' ? 'Masquer la question' : 'Rétablir la question'}
              onConfirm={() =>
                run(() =>
                  moderatePost(
                    { kind: 'question', id: question.id },
                    question.status === 'visible' ? 'masqué' : 'visible',
                  ),
                )
              }
            />
          ) : null}
        </div>
      </article>

      <h2 className="mt-8 text-xl font-semibold text-ink">
        {question.answer_count === 0
          ? 'Pas encore de réponse'
          : `${question.answer_count} réponse${question.answer_count > 1 ? 's' : ''}`}
      </h2>
      <ul className="mt-4 grid gap-3">
        {ordered.map((answer) => {
          const best = answer.id === question.best_answer_id
          const mine = answer.author_id === profile?.id
          return (
            <li
              key={answer.id}
              className={[
                'rounded-lg border p-5 shadow-sm',
                best ? 'border-gold bg-gold/10' : 'border-mist bg-white',
              ].join(' ')}
            >
              {best ? (
                <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-gold-deep">
                  <Star className="h-4 w-4" aria-hidden="true" />
                  Meilleure réponse, choisie par l’équipe
                </p>
              ) : null}
              <PostMeta
                pseudo={answer.author?.pseudo}
                asTeam={answer.as_team}
                date={answer.created_at}
                edited={answer.edited_at}
                status={answer.status}
              />
              {editing === answer.id ? (
                <EditTeamPostForm
                  target={{ kind: 'answer', id: answer.id }}
                  body={answer.body}
                  onDone={finishEditing}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <p className="mt-3 whitespace-pre-line break-words text-base leading-7 text-ink">
                  {answer.body}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-x-5">
                {!mine && forumProfile && !forumProfile.suspended ? (
                  <ReportButton target={{ kind: 'answer', id: answer.id }} />
                ) : null}
                {canEdit(answer) ? (
                  <button type="button" className={linkButton} onClick={() => setEditing(answer.id)}>
                    Modifier
                  </button>
                ) : null}
                {mine && answer.status === 'visible' ? (
                  <ConfirmButton
                    label="Supprimer"
                    confirmLabel="Supprimer ma réponse"
                    onConfirm={() => run(() => deletePost({ kind: 'answer', id: answer.id }))}
                  />
                ) : null}
                {isModerator && answer.status === 'visible' ? (
                  <button
                    type="button"
                    className="focus-ring min-h-11 rounded-md text-sm font-medium text-graphite transition hover:text-ink"
                    onClick={() => void run(() => setBestAnswer(question.id, best ? null : answer.id))}
                  >
                    {best ? 'Retirer « meilleure réponse »' : 'Meilleure réponse'}
                  </button>
                ) : null}
                {isModerator ? (
                  <ConfirmButton
                    label={answer.status === 'visible' ? 'Masquer' : 'Rétablir'}
                    confirmLabel={answer.status === 'visible' ? 'Masquer la réponse' : 'Rétablir la réponse'}
                    onConfirm={() =>
                      run(() =>
                        moderatePost(
                          { kind: 'answer', id: answer.id },
                          answer.status === 'visible' ? 'masqué' : 'visible',
                        ),
                      )
                    }
                  />
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>

      {question.status === 'visible' ? (
        <section className="mt-6 rounded-lg border border-mist bg-white p-6 shadow-sm">
          <PostingGate forumProfile={forumProfile} onReady={refresh}>
            <form className="grid gap-4" onSubmit={(event) => void submit(event)}>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Votre réponse
                <textarea
                  className={`${fieldClass} min-h-32 py-3`}
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  minLength={2}
                  maxLength={4000}
                  required
                />
              </label>
              {isStaff(profile) ? <TeamCheckbox checked={asTeam} onChange={setAsTeam} /> : null}
              <p className="text-sm leading-6 text-graphite">
                Partagez votre expérience, sans dire quoi acheter ou vendre.
              </p>
              <ErrorMessage>{replyError}</ErrorMessage>
              <button type="submit" disabled={busy} className={`${primaryButton} sm:w-fit`}>
                Répondre
              </button>
            </form>
          </PostingGate>
        </section>
      ) : null}
    </div>
  )
}
