import { BadgeCheck, EyeOff, Flag, Loader2, ShieldCheck } from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useAuth } from '../../context/AuthContext'
import { toFrenchError } from '../../lib/errors'
import {
  createForumProfile,
  editTeamPost,
  getMyForumProfile,
  reportPost,
  reportReasons,
  type ForumProfile,
  type ForumStatus,
  type ForumTarget,
  type ReportReason,
} from '../../lib/forum'

export const fieldClass =
  'focus-ring w-full min-w-0 rounded-md border border-mist bg-white px-3 text-base font-normal text-ink sm:text-sm'
export const primaryButton =
  'focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-midnight disabled:opacity-60'
export const secondaryButton =
  'focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-mist bg-white px-4 text-sm font-semibold text-ink transition hover:border-gold disabled:opacity-60'
export const linkButton =
  'focus-ring inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-graphite transition hover:text-ink disabled:opacity-60'

const charter = [
  'Je partage mon expérience, je ne dis pas quoi acheter ou vendre.',
  'Aucune promesse de gains, aucun démarchage, aucun lien ni numéro.',
  'Je reste respectueux, surtout avec les débutants.',
  'Je ne donne jamais mes codes, mes identifiants ou mes montants personnels.',
]

export function ErrorMessage({ children }: { children: ReactNode }) {
  return children ? (
    <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
      {children}
    </p>
  ) : null
}

export function Loading() {
  return (
    <p className="flex items-center gap-2 py-8 text-sm text-graphite">
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      Chargement…
    </p>
  )
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
const timeFormat = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' })

/** Date et heure dans le fuseau du lecteur, ex. « 23 déc. 2026 à 02:11 ». */
function formatDateTime(iso: string) {
  const date = new Date(iso)
  return `${dateFormat.format(date)} à ${timeFormat.format(date)}`
}

export function PostMeta({
  pseudo,
  asTeam,
  date,
  edited = null,
  status,
}: {
  pseudo?: string
  asTeam: boolean
  date: string
  edited?: string | null
  status: ForumStatus
}) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-graphite">
      {asTeam ? (
        <span className="inline-flex items-center gap-1 font-semibold text-gold-deep">
          <BadgeCheck className="h-4 w-4" aria-hidden="true" />
          Équipe NAFA Invest
        </span>
      ) : (
        <span className="font-semibold text-ink">{pseudo ?? 'Membre'}</span>
      )}
      <span aria-hidden="true">·</span>
      <time dateTime={date}>{formatDateTime(date)}</time>
      {edited ? <span>(modifié le {formatDateTime(edited)})</span> : null}
      {status === 'masqué' ? (
        <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          Masqué par la modération
        </span>
      ) : null}
    </p>
  )
}

/** Pseudo du membre connecté : undefined pendant le chargement, null s'il n'en a pas. */
export function useForumProfile() {
  const { profile } = useAuth()
  const userId = profile?.id
  const [forumProfile, setForumProfile] = useState<ForumProfile | null | undefined>(undefined)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    getMyForumProfile(userId)
      .then((value) => !cancelled && setForumProfile(value))
      .catch(() => !cancelled && setForumProfile(null))
    return () => {
      cancelled = true
    }
  }, [userId, reload])

  return { forumProfile, refresh: () => setReload((value) => value + 1) }
}

/** Affiche le formulaire si le membre peut publier ; sinon, choix du pseudo ou message. */
export function PostingGate({
  forumProfile,
  onReady,
  children,
}: {
  forumProfile: ForumProfile | null | undefined
  onReady: () => void
  children: ReactNode
}) {
  const [pseudo, setPseudo] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (forumProfile === undefined) return <Loading />
  if (forumProfile?.suspended) {
    return (
      <p className="rounded-md bg-red-50 p-4 text-sm leading-6 text-red-700">
        Votre accès à la publication est suspendu. Vous pouvez toujours lire les échanges. Pour en parler,
        écrivez-nous depuis la page Contact.
      </p>
    )
  }
  if (forumProfile) return <>{children}</>

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await createForumProfile(pseudo)
      onReady()
    } catch (caught) {
      setError(toFrenchError(caught))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)}>
      <h2 className="text-xl font-semibold text-ink">Avant de participer, choisissez un pseudo</h2>
      <p className="mt-2 text-sm leading-6 text-graphite">
        Les autres membres ne voient que ce pseudo : ni votre nom, ni votre e-mail, ni votre téléphone. Il ne
        pourra pas être changé.
      </p>
      <label className="mt-5 grid gap-2 text-sm font-semibold text-ink sm:max-w-sm">
        Pseudo
        <input
          className={`${fieldClass} h-11`}
          value={pseudo}
          onChange={(event) => setPseudo(event.target.value)}
          minLength={3}
          maxLength={30}
          required
          autoComplete="off"
        />
      </label>
      <ul className="mt-5 grid gap-2 text-sm leading-6 text-graphite">
        {charter.map((rule) => (
          <li key={rule} className="flex gap-2">
            <ShieldCheck className="mt-1 h-4 w-4 flex-none text-sage" aria-hidden="true" />
            {rule}
          </li>
        ))}
      </ul>
      <label className="mt-5 flex items-start gap-3 text-sm font-semibold text-ink">
        <input type="checkbox" required className="mt-0.5 h-5 w-5 flex-none accent-gold" />
        J’accepte ces règles.
      </label>
      <ErrorMessage>{error}</ErrorMessage>
      <button type="submit" disabled={busy} className={`${primaryButton} mt-5`}>
        Continuer
      </button>
    </form>
  )
}

export function ReportButton({ target }: { target: ForumTarget }) {
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const [reason, setReason] = useState<ReportReason>('arnaque')
  const [error, setError] = useState('')

  if (done) {
    return (
      <p role="status" className="text-sm text-graphite">
        Merci, l’équipe va vérifier.
      </p>
    )
  }
  if (!open) {
    return (
      <button type="button" className={linkButton} onClick={() => setOpen(true)}>
        <Flag className="h-4 w-4" aria-hidden="true" />
        Signaler
      </button>
    )
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await reportPost(target, reason)
      setDone(true)
    } catch (caught) {
      setError(toFrenchError(caught))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="w-full rounded-md bg-paper p-4" onSubmit={(event) => void submit(event)}>
      <label className="grid gap-2 text-sm font-semibold text-ink">
        Pourquoi signaler ce message ?
        <select
          className={`${fieldClass} h-11`}
          value={reason}
          onChange={(event) => setReason(event.target.value as ReportReason)}
        >
          {Object.entries(reportReasons).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <ErrorMessage>{error}</ErrorMessage>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={primaryButton}>
          Envoyer
        </button>
        <button type="button" className={secondaryButton} onClick={() => setOpen(false)}>
          Annuler
        </button>
      </div>
    </form>
  )
}

/** Action de texte qui demande confirmation avant de s'exécuter (supprimer, masquer…). */
export function ConfirmButton({
  label,
  confirmLabel,
  onConfirm,
}: {
  label: string
  confirmLabel: string
  onConfirm: () => Promise<void>
}) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!asking) {
    return (
      <button type="button" className={linkButton} onClick={() => setAsking(true)}>
        {label}
      </button>
    )
  }
  const confirm = async () => {
    setBusy(true)
    await onConfirm()
    setBusy(false)
    setAsking(false)
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={busy}
        className={`${linkButton} font-semibold text-red-700 hover:text-red-900`}
        onClick={() => void confirm()}
      >
        {confirmLabel}
      </button>
      <button type="button" className={linkButton} onClick={() => setAsking(false)}>
        Annuler
      </button>
    </span>
  )
}

export function TeamCheckbox({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className="flex items-center gap-3 text-sm font-semibold text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-5 w-5 flex-none accent-gold"
      />
      Publier au nom de l’équipe NAFA Invest
    </label>
  )
}

/** Correction d'un message publié au nom de NAFA Invest (titre pour une question seulement). */
export function EditTeamPostForm({
  target,
  title,
  body,
  onDone,
  onCancel,
}: {
  target: ForumTarget
  title?: string
  body: string
  onDone: () => Promise<void>
  onCancel: () => void
}) {
  const [nextTitle, setNextTitle] = useState(title)
  const [nextBody, setNextBody] = useState(body)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await editTeamPost(target, nextBody, nextTitle)
      await onDone()
    } catch (caught) {
      setError(toFrenchError(caught))
      setBusy(false)
    }
  }

  return (
    <form className="mt-4 grid gap-4" onSubmit={(event) => void submit(event)}>
      {nextTitle === undefined ? null : (
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Question
          <input
            className={`${fieldClass} h-11`}
            value={nextTitle}
            onChange={(event) => setNextTitle(event.target.value)}
            minLength={10}
            maxLength={150}
            required
          />
        </label>
      )}
      <label className="grid gap-2 text-sm font-semibold text-ink">
        Texte
        <textarea
          className={`${fieldClass} min-h-48 py-3`}
          value={nextBody}
          onChange={(event) => setNextBody(event.target.value)}
          maxLength={4000}
          required={nextTitle === undefined}
        />
      </label>
      <ErrorMessage>{error}</ErrorMessage>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={primaryButton}>
          Enregistrer
        </button>
        <button type="button" className={secondaryButton} onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  )
}
