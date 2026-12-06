import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { isSupabaseConfigured, supabase } from './supabase'

/**
 * Le contenu premium vit dans la table Supabase `premium_content`, protégée par
 * des règles RLS selon le plan du membre. Il n'est plus compilé dans le
 * JavaScript public : la base ne renvoie une ligne qu'aux membres autorisés.
 */

export type PremiumContentState<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  /** Ligne absente ou refusée par la base pour ce plan. */
  | { status: 'locked' }
  /** Mode démo (pas de base configurée) ou erreur réseau. */
  | { status: 'unavailable'; message: string }

const DEMO_MESSAGE =
  'Le contenu premium est réservé aux membres connectés. Il sera visible à l’ouverture des comptes membres.'
const ERROR_MESSAGE = 'Le contenu n’a pas pu être chargé. Vérifiez votre connexion puis rechargez la page.'

/** Charge un contenu premium par son identifiant (slug). */
export function usePremiumContent<T>(slug: string, enabled = true): PremiumContentState<T> {
  const { profile } = useAuth()
  const plan = profile?.subscription_plan
  const userId = profile?.id
  const [state, setState] = useState<PremiumContentState<T>>({ status: 'loading' })

  useEffect(() => {
    if (!enabled) {
      return
    }

    if (!isSupabaseConfigured || !supabase) {
      setState({ status: 'unavailable', message: DEMO_MESSAGE })
      return
    }

    if (!userId) {
      setState({ status: 'locked' })
      return
    }

    let cancelled = false
    setState({ status: 'loading' })

    supabase
      .from('premium_content')
      .select('content')
      .eq('slug', slug)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          setState({ status: 'unavailable', message: ERROR_MESSAGE })
        } else if (!data) {
          setState({ status: 'locked' })
        } else {
          setState({ status: 'ready', data: data.content as T })
        }
      })

    return () => {
      cancelled = true
    }
    // Le plan et l'utilisateur sont des dépendances : un changement d'abonnement recharge le contenu.
  }, [slug, enabled, plan, userId])

  return state
}

/** Charge tous les contenus premium dont le slug commence par `prefix` et que le membre peut lire. */
export function usePremiumContentGroup<T>(prefix: string): PremiumContentState<Record<string, T>> {
  const { profile } = useAuth()
  const plan = profile?.subscription_plan
  const userId = profile?.id
  const [state, setState] = useState<PremiumContentState<Record<string, T>>>({ status: 'loading' })

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setState({ status: 'unavailable', message: DEMO_MESSAGE })
      return
    }

    if (!userId) {
      setState({ status: 'ready', data: {} })
      return
    }

    let cancelled = false
    setState({ status: 'loading' })

    supabase
      .from('premium_content')
      .select('slug, content')
      .like('slug', `${prefix}%`)
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          setState({ status: 'unavailable', message: ERROR_MESSAGE })
          return
        }
        const map: Record<string, T> = {}
        for (const row of data ?? []) {
          map[row.slug as string] = row.content as T
        }
        setState({ status: 'ready', data: map })
      })

    return () => {
      cancelled = true
    }
  }, [prefix, plan, userId])

  return state
}
