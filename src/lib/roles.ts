import type { AppRole, UserProfile } from './supabase'

export const STAFF_ROLES: AppRole[] = ['admin', 'editor', 'moderator', 'support']

export const roleLabels: Record<AppRole, string> = {
  admin: 'Administrateur',
  editor: 'Éditeur',
  moderator: 'Modérateur NAFA Circle',
  support: 'Support',
}

export const roleDescriptions: Record<AppRole, string> = {
  admin: 'Accès complet : membres, rôles de l’équipe, abonnements, contenus et NAFA Circle.',
  editor: 'Rédige et publie les analyses et le contenu premium. Ne voit pas les données personnelles des membres.',
  moderator:
    'Anime NAFA Circle : membres du cercle, événements, inscriptions et modération des messages.',
  support: 'Consulte les comptes et les abonnements pour aider les membres, sans rien modifier.',
}

/** Vrai si le membre a ce rôle. Un administrateur a tous les droits. */
export function hasRole(profile: UserProfile | null | undefined, role: AppRole): boolean {
  const roles = profile?.roles ?? []
  return roles.includes('admin') || roles.includes(role)
}

/** Vrai si le membre a au moins un des rôles demandés. */
export function hasAnyRole(profile: UserProfile | null | undefined, roles: AppRole[]): boolean {
  return roles.some((role) => hasRole(profile, role))
}

export function isStaff(profile: UserProfile | null | undefined): boolean {
  return (profile?.roles ?? []).length > 0
}
