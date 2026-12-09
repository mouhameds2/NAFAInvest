import { History, Loader2, Trash2, UserPlus } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../../context/AuthContext'
import { roleLabels, STAFF_ROLES } from '../../lib/roles'
import { supabase, type AppRole } from '../../lib/supabase'

type TeamMember = {
  userId: string
  name: string
  email: string
  roles: AppRole[]
}

type AuditEntry = {
  id: number
  actor: string
  target: string
  role: AppRole
  action: 'grant' | 'revoke'
  createdAt: string
}

type RoleRow = {
  user_id: string
  role: AppRole
  profiles: { full_name: string | null; email: string } | null
}

type AuditRow = {
  id: number
  actor_id: string | null
  target_user_id: string
  role: AppRole
  action: 'grant' | 'revoke'
  created_at: string
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })

/** Attribution et retrait des rôles de l'équipe (réservé aux administrateurs). */
export function TeamRolesManager() {
  const { profile } = useAuth()
  const [members, setMembers] = useState<TeamMember[]>([])
  const [audit, setAudit] = useState<AuditEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<AppRole>('editor')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  const load = useCallback(async () => {
    if (!supabase) return
    setLoading(true)

    const [{ data: roleRows, error: rolesError }, { data: auditRows }] = await Promise.all([
      supabase
        .from('user_roles')
        .select('user_id, role, profiles!user_roles_user_id_fkey(full_name, email)')
        .order('granted_at'),
      supabase
        .from('role_audit_log')
        .select('id, actor_id, target_user_id, role, action, created_at')
        .order('created_at', { ascending: false })
        .limit(15),
    ])

    if (rolesError) {
      setMessage({ type: 'error', text: 'Impossible de charger l’équipe. Rechargez la page.' })
      setLoading(false)
      return
    }

    const byUser = new Map<string, TeamMember>()
    for (const row of (roleRows ?? []) as unknown as RoleRow[]) {
      const member = byUser.get(row.user_id) ?? {
        userId: row.user_id,
        name: row.profiles?.full_name || row.profiles?.email || 'Compte supprimé',
        email: row.profiles?.email ?? '',
        roles: [],
      }
      member.roles.push(row.role)
      byUser.set(row.user_id, member)
    }
    setMembers([...byUser.values()])

    // Noms des personnes citées dans le journal.
    const entries = (auditRows ?? []) as AuditRow[]
    const ids = [...new Set(entries.flatMap((entry) => [entry.actor_id, entry.target_user_id]))].filter(
      (id): id is string => Boolean(id),
    )
    const names = new Map<string, string>()
    if (ids.length > 0) {
      const { data: people } = await supabase.from('profiles').select('id, full_name, email').in('id', ids)
      for (const person of people ?? []) {
        names.set(person.id as string, (person.full_name as string) || (person.email as string))
      }
    }
    setAudit(
      entries.map((entry) => ({
        id: entry.id,
        actor: entry.actor_id ? (names.get(entry.actor_id) ?? 'Inconnu') : 'Système',
        target: names.get(entry.target_user_id) ?? 'Compte supprimé',
        role: entry.role,
        action: entry.action,
        createdAt: entry.created_at,
      })),
    )
    setLoading(false)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function grantRole(event: FormEvent) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true)
    setMessage(null)

    const cleanEmail = email.trim().toLowerCase()
    const { data: person } = await supabase
      .from('profiles')
      .select('id, full_name')
      .eq('email', cleanEmail)
      .maybeSingle()

    if (!person) {
      setMessage({
        type: 'error',
        text: 'Aucun compte avec cet e-mail. La personne doit d’abord créer son compte NAFA Invest.',
      })
      setBusy(false)
      return
    }

    const { error } = await supabase.from('user_roles').insert({ user_id: person.id, role })

    if (error) {
      setMessage({
        type: 'error',
        text:
          error.code === '23505'
            ? 'Cette personne a déjà ce rôle.'
            : 'Le rôle n’a pas pu être attribué. Vérifiez que vous êtes bien administrateur.',
      })
    } else {
      setMessage({
        type: 'success',
        text: `${person.full_name || cleanEmail} est maintenant ${roleLabels[role].toLowerCase()}.`,
      })
      setEmail('')
      await load()
    }
    setBusy(false)
  }

  async function revokeRole(member: TeamMember, revoked: AppRole) {
    if (!supabase) return
    const confirmed = window.confirm(`Retirer le rôle « ${roleLabels[revoked]} » à ${member.name} ?`)
    if (!confirmed) return

    setMessage(null)
    const { error } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', member.userId)
      .eq('role', revoked)

    if (error) {
      setMessage({
        type: 'error',
        text: error.message.includes('dernier administrateur')
          ? 'Impossible de retirer le dernier administrateur : nommez d’abord un autre administrateur.'
          : 'Le rôle n’a pas pu être retiré.',
      })
      return
    }
    await load()
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-ink">Rôles de l’équipe</h2>
        <p className="mt-2 text-sm leading-6 text-graphite">
          La personne doit d’abord créer son compte sur le site. Un rôle donne accès aux outils de gestion,
          pas au contenu payant : l’abonnement reste séparé.
        </p>

        <form onSubmit={grantRole} className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <label className="sr-only" htmlFor="team-email">
            E-mail du compte
          </label>
          <input
            id="team-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="e-mail du compte"
            className="focus-ring h-11 rounded-md border border-mist px-3 text-sm text-ink"
          />
          <label className="sr-only" htmlFor="team-role">
            Rôle
          </label>
          <select
            id="team-role"
            value={role}
            onChange={(event) => setRole(event.target.value as AppRole)}
            className="focus-ring h-11 rounded-md border border-mist bg-white px-3 text-sm text-ink"
          >
            {STAFF_ROLES.map((option) => (
              <option key={option} value={option}>
                {roleLabels[option]}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={busy}
            className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-midnight disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            )}
            Attribuer
          </button>
        </form>

        {message ? (
          <p
            role="status"
            className={[
              'mt-4 rounded-md px-3 py-2 text-sm',
              message.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-emerald-50 text-emerald-800',
            ].join(' ')}
          >
            {message.text}
          </p>
        ) : null}

        <div className="mt-6">
          {loading ? (
            <p className="flex items-center gap-2 text-sm text-graphite">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Chargement de l’équipe…
            </p>
          ) : (
            <ul className="divide-y divide-mist">
              {members.map((member) => (
                <li
                  key={member.userId}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-ink">
                      {member.name}
                      {member.userId === profile?.id ? (
                        <span className="ml-2 text-xs text-graphite">(vous)</span>
                      ) : null}
                    </p>
                    <p className="text-sm text-graphite">{member.email}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {member.roles.map((memberRole) => (
                      <span
                        key={memberRole}
                        className="inline-flex items-center gap-1 rounded-md bg-gold/15 py-1 pl-3 pr-1 text-xs font-semibold text-gold-deep"
                      >
                        {roleLabels[memberRole]}
                        <button
                          type="button"
                          onClick={() => void revokeRole(member, memberRole)}
                          className="focus-ring rounded p-1 text-gold-deep hover:bg-gold/20 hover:text-ink"
                          aria-label={`Retirer le rôle ${roleLabels[memberRole]} à ${member.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-ink">
          <History className="h-5 w-5 text-gold-deep" aria-hidden="true" />
          Journal des rôles
        </h2>
        {audit.length === 0 ? (
          <p className="mt-4 text-sm text-graphite">Aucun changement pour l’instant.</p>
        ) : (
          <ol className="mt-4 space-y-3">
            {audit.map((entry) => (
              <li key={entry.id} className="text-sm leading-6 text-graphite">
                <span className="font-semibold text-ink">{entry.actor}</span>{' '}
                {entry.action === 'grant' ? 'a donné' : 'a retiré'} le rôle{' '}
                <span className="font-semibold text-ink">{roleLabels[entry.role]}</span> à {entry.target}
                <span className="block text-xs">{dateFormat.format(new Date(entry.createdAt))}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}
