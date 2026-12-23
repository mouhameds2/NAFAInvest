import { supabase } from './supabase'

// Espace d'entraide : questions et réponses entre membres.
// Les règles (droits, limites, filtre des liens) sont appliquées par la base :
// voir supabase/migrations/20261223000000_entraide.sql.

export const forumTopics = {
  debuter: 'Débuter',
  sgi: 'Ouvrir un compte (SGI)',
  titres: 'Comprendre une action',
  obligations: 'Obligations et OPCVM',
  diaspora: 'Investir depuis la diaspora',
  autre: 'Autre',
} as const
export type ForumTopic = keyof typeof forumTopics

export const reportReasons = {
  arnaque: 'Arnaque ou démarchage',
  conseil: 'Pousse à acheter ou à vendre un titre',
  irrespect: 'Propos irrespectueux',
  'hors-sujet': 'Hors sujet',
  autre: 'Autre raison',
} as const
export type ReportReason = keyof typeof reportReasons

export type ForumStatus = 'visible' | 'masqué'
export type ForumProfile = { user_id: string; pseudo: string; suspended: boolean }

type Post = {
  id: string
  author_id: string
  body: string
  as_team: boolean
  status: ForumStatus
  created_at: string
  edited_at: string | null
  author: Pick<ForumProfile, 'pseudo' | 'suspended'> | null
}
export type ForumQuestion = Post & {
  topic: ForumTopic
  title: string
  answer_count: number
  best_answer_id: string | null
  last_activity_at: string
}
export type ForumAnswer = Post & { question_id: string }
export type ForumTarget = { kind: 'question' | 'answer'; id: string }

const AUTHOR = 'forum_profiles!author_id(pseudo, suspended)'
const QUESTION = `id, author_id, topic, title, body, as_team, status, answer_count, best_answer_id, created_at, edited_at, last_activity_at, author:${AUTHOR}`
const ANSWER = `id, question_id, author_id, body, as_team, status, created_at, edited_at, author:${AUTHOR}`

function db() {
  if (!supabase) throw new Error('Entraide : cet espace est indisponible pour le moment.')
  return supabase
}

function check(error: { message: string; code?: string } | null) {
  if (!error) return
  if (error.message.includes('forum_profiles_pseudo_key')) {
    throw new Error('Entraide : ce pseudo est déjà pris.')
  }
  if (error.message.includes('forum_profiles_pseudo_check')) {
    throw new Error('Entraide : 3 à 30 caractères, lettres et chiffres (espace, point, tiret possibles).')
  }
  if (error.message.includes('forum_reports')) {
    throw new Error('Entraide : vous avez déjà signalé ce message, ou il n’est plus disponible.')
  }
  throw new Error(error.message)
}

export async function getMyForumProfile(userId: string): Promise<ForumProfile | null> {
  const { data, error } = await db()
    .from('forum_profiles')
    .select('user_id, pseudo, suspended')
    .eq('user_id', userId)
    .maybeSingle()
  check(error)
  return data
}

export async function createForumProfile(pseudo: string): Promise<void> {
  const { error } = await db().from('forum_profiles').insert({ pseudo: pseudo.trim() })
  check(error)
}

export type QuestionFilter = {
  topic?: ForumTopic
  search?: string
  unanswered?: boolean
  authorId?: string
}
export const QUESTIONS_PER_PAGE = 20

export async function listQuestions(filter: QuestionFilter, count: number): Promise<ForumQuestion[]> {
  let query = db().from('forum_questions').select(QUESTION)
  if (filter.topic) query = query.eq('topic', filter.topic)
  if (filter.unanswered) query = query.eq('answer_count', 0)
  if (filter.authorId) query = query.eq('author_id', filter.authorId)
  const search = filter.search?.replace(/[%_\\]/g, ' ').trim()
  if (search) query = query.ilike('title', `%${search}%`)
  const { data, error } = await query.order('last_activity_at', { ascending: false }).limit(count)
  check(error)
  return (data ?? []) as unknown as ForumQuestion[]
}

export async function getQuestion(id: string): Promise<ForumQuestion | null> {
  const { data, error } = await db().from('forum_questions').select(QUESTION).eq('id', id).maybeSingle()
  // Adresse mal recopiée : même message que pour une question retirée.
  if (error?.code === '22P02') return null
  check(error)
  return data as unknown as ForumQuestion | null
}

export async function listAnswers(questionId: string): Promise<ForumAnswer[]> {
  const { data, error } = await db()
    .from('forum_answers')
    .select(ANSWER)
    .eq('question_id', questionId)
    .order('created_at')
  check(error)
  return (data ?? []) as unknown as ForumAnswer[]
}

export async function askQuestion(input: {
  topic: ForumTopic
  title: string
  body: string
  as_team: boolean
}): Promise<string> {
  const { data, error } = await db().from('forum_questions').insert(input).select('id').single()
  check(error)
  return (data as { id: string }).id
}

export async function answerQuestion(questionId: string, body: string, asTeam: boolean): Promise<void> {
  const { error } = await db()
    .from('forum_answers')
    .insert({ question_id: questionId, body: body.trim(), as_team: asTeam })
  check(error)
}

const table = (target: ForumTarget) => (target.kind === 'question' ? 'forum_questions' : 'forum_answers')
const reportColumn = (target: ForumTarget) => (target.kind === 'question' ? 'question_id' : 'answer_id')

export async function deletePost(target: ForumTarget): Promise<void> {
  const { data, error } = await db().from(table(target)).delete().eq('id', target.id).select('id')
  check(error)
  if (!data?.length) throw new Error('Entraide : ce message ne peut plus être supprimé.')
}

/** Corrige un message publié au nom de NAFA Invest (équipe uniquement). */
export async function editTeamPost(target: ForumTarget, body: string, title?: string): Promise<void> {
  const changes = { body: body.trim(), ...(title === undefined ? {} : { title: title.trim() }) }
  const { data, error } = await db().from(table(target)).update(changes).eq('id', target.id).select('id')
  check(error)
  if (!data?.length) throw new Error('Entraide : ce message ne peut plus être modifié.')
}

export async function reportPost(target: ForumTarget, reason: ReportReason): Promise<void> {
  const { error } = await db()
    .from('forum_reports')
    .insert({ [reportColumn(target)]: target.id, reason })
  check(error)
}

// --- Modération -------------------------------------------------------------

export async function setBestAnswer(questionId: string, answerId: string | null): Promise<void> {
  const { error } = await db()
    .from('forum_questions')
    .update({ best_answer_id: answerId })
    .eq('id', questionId)
  check(error)
}

/** Masque ou rétablit un message et classe ses signalements en cours. */
export async function moderatePost(target: ForumTarget, status: ForumStatus): Promise<void> {
  const { error } = await db().from(table(target)).update({ status }).eq('id', target.id)
  check(error)
  const { error: reportError } = await db()
    .from('forum_reports')
    .update({ status: 'traité' })
    .eq(reportColumn(target), target.id)
    .eq('status', 'nouveau')
  check(reportError)
}

export async function setSuspended(userId: string, suspended: boolean): Promise<void> {
  const { error } = await db().from('forum_profiles').update({ suspended }).eq('user_id', userId)
  check(error)
}

export type ReportedPost = {
  target: ForumTarget
  questionId: string
  title: string
  body: string
  status: ForumStatus
  authorId: string
  pseudo: string
  suspended: boolean
  reasons: ReportReason[]
}

/** Messages signalés à traiter, regroupés (un message = une ligne). */
export async function listReportedPosts(): Promise<ReportedPost[]> {
  const { data, error } = await db()
    .from('forum_reports')
    .select(
      `reason, question:forum_questions(${QUESTION}), answer:forum_answers(${ANSWER}, question:forum_questions!question_id(title))`,
    )
    .eq('status', 'nouveau')
    .order('created_at')
    .limit(300)
  check(error)
  const rows = (data ?? []) as unknown as {
    reason: ReportReason
    question: ForumQuestion | null
    answer: (ForumAnswer & { question: { title: string } | null }) | null
  }[]
  const posts = new Map<string, ReportedPost>()
  for (const { reason, question, answer } of rows) {
    const post = question ?? answer
    if (!post) continue
    const known = posts.get(post.id)
    if (known) {
      known.reasons.push(reason)
      continue
    }
    posts.set(post.id, {
      target: { kind: question ? 'question' : 'answer', id: post.id },
      questionId: question?.id ?? answer?.question_id ?? '',
      title: question?.title ?? answer?.question?.title ?? '',
      body: post.body,
      status: post.status,
      authorId: post.author_id,
      pseudo: post.author?.pseudo ?? 'Membre',
      suspended: post.author?.suspended ?? false,
      reasons: [reason],
    })
  }
  return [...posts.values()]
}
