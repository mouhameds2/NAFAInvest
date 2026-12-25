import { CheckCircle2, Clock3, Crown, Headphones, PenSquare, Users } from 'lucide-react'
import { AutoSyncPanel } from '../../components/admin/AutoSyncPanel'
import { CompanyProfilesEditor } from '../../components/admin/CompanyProfilesEditor'
import { GuideOrdersPanel } from '../../components/admin/GuideOrdersPanel'
import { ForumModerationPanel } from '../../components/admin/ForumModerationPanel'
import { FundProfilesEditor } from '../../components/admin/FundProfilesEditor'
import { IndexMembersEditor } from '../../components/admin/IndexMembersEditor'
import { ContactRequestsPanel } from '../../components/admin/ContactRequestsPanel'
import { InstrumentsEditor } from '../../components/admin/InstrumentsEditor'
import { MarketClosingEditor } from '../../components/admin/MarketClosingEditor'
import { TeamRolesManager } from '../../components/admin/TeamRolesManager'
import { useAuth } from '../../context/AuthContext'
import { hasRole, roleDescriptions, roleLabels, STAFF_ROLES } from '../../lib/roles'
import { isSupabaseConfigured, type AppRole } from '../../lib/supabase'

const roleIcons: Record<AppRole, typeof Crown> = {
  admin: Crown,
  editor: PenSquare,
  moderator: Users,
  support: Headphones,
}

/** Outils de chaque rôle. `ready` : disponible dans cet espace ; sinon, droits en place côté base. */
const roleTools: Record<AppRole, { label: string; ready: boolean }[]> = {
  admin: [
    { label: 'Attribuer et retirer les rôles de l’équipe', ready: true },
    { label: 'Journal des changements de rôles', ready: true },
    { label: 'Lire et traiter les demandes de contact', ready: true },
    { label: 'Offrir ou ajuster un abonnement', ready: false },
  ],
  editor: [
    { label: 'Publier la clôture de séance (bande défilante)', ready: true },
    { label: 'Publier l’analyse hebdomadaire et le point marché', ready: false },
    { label: 'Modifier les académies et la bibliothèque de cas', ready: false },
    { label: 'Mettre à jour les portefeuilles modèles', ready: false },
  ],
  moderator: [
    { label: 'Valider les inscriptions aux événements', ready: false },
    { label: 'Gérer les membres et statuts NAFA Elite', ready: false },
    { label: 'Modérer l’espace d’entraide', ready: true },
  ],
  support: [
    { label: 'Lire et traiter les demandes de contact', ready: true },
    { label: 'Rechercher un membre et voir son abonnement', ready: false },
  ],
}

export function AdminPage() {
  const { profile } = useAuth()
  const myRoles = profile?.roles ?? []
  const isAdmin = myRoles.includes('admin')
  const visibleRoles = isAdmin ? STAFF_ROLES : STAFF_ROLES.filter((role) => myRoles.includes(role))

  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase text-gold-deep">Espace équipe</p>
          <h1 className="mt-3 text-4xl font-semibold text-ink">Bonjour {profile?.full_name ?? ''}.</h1>
          <p className="mt-4 text-sm leading-6 text-graphite">Vos rôles :</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {myRoles.map((role) => (
              <span key={role} className="rounded-md bg-ink px-3 py-1 text-sm font-semibold text-gold">
                {roleLabels[role]}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {visibleRoles.map((role) => {
            const Icon = roleIcons[role]
            return (
              <article key={role} className="rounded-lg border border-mist bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-xl font-semibold text-ink">{roleLabels[role]}</h2>
                </div>
                <p className="mt-3 text-sm leading-6 text-graphite">{roleDescriptions[role]}</p>
                <ul className="mt-4 space-y-2">
                  {roleTools[role].map((tool) => (
                    <li key={tool.label} className="flex items-start gap-2 text-sm text-ink">
                      {tool.ready ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-sage" aria-hidden="true" />
                      ) : (
                        <Clock3 className="mt-0.5 h-4 w-4 flex-none text-graphite" aria-hidden="true" />
                      )}
                      <span>
                        {tool.label}
                        {tool.ready ? null : <span className="text-graphite"> (bientôt)</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>

        {hasRole(profile, 'editor') && isSupabaseConfigured ? (
          <>
            <AutoSyncPanel isAdmin={hasRole(profile, 'admin')} />
            <MarketClosingEditor />
            <InstrumentsEditor />
            <CompanyProfilesEditor />
            <FundProfilesEditor />
            <IndexMembersEditor />
          </>
        ) : null}

        {hasRole(profile, 'moderator') && isSupabaseConfigured ? <ForumModerationPanel /> : null}

        {hasRole(profile, 'support') && isSupabaseConfigured ? (
          <>
            <GuideOrdersPanel isAdmin={hasRole(profile, 'admin')} />
            <ContactRequestsPanel />
          </>
        ) : null}

        {hasRole(profile, 'admin') ? (
          isSupabaseConfigured ? (
            <TeamRolesManager />
          ) : (
            <p className="mt-6 rounded-lg border border-gold/40 bg-gold/10 p-5 text-sm text-ink">
              La gestion des rôles fonctionne quand le site est relié à la base de données (mode démo actif).
            </p>
          )
        ) : null}
      </div>
    </section>
  )
}
