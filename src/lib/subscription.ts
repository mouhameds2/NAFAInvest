import type { SubscriptionPlan } from './supabase'

export const planOrder: Record<SubscriptionPlan, number> = {
  free: 0,
  starter: 1,
  investor: 2,
  premium: 3,
  elite: 4,
  founder: 5,
  admin: 6,
}

export type PlanFeature = {
  label: string
  included: boolean
}

export type PlanDefinition = {
  id: SubscriptionPlan
  label: string
  price: string
  description: string
  stripePriceId?: string
  features: PlanFeature[]
}

export const subscriptionPlans: PlanDefinition[] = [
  {
    id: 'free',
    label: 'Gratuit',
    price: '0 FCFA',
    description: 'Diagnostic simple et quelques cours pour découvrir les bases.',
    features: [
      { label: 'Diagnostic investisseur simple', included: true },
      { label: 'Quelques cours publics', included: true },
      { label: 'Portefeuilles modèles détaillés', included: false },
      { label: 'Points d’attention des modèles', included: false },
      { label: 'Analyses premium et IA avancée', included: false },
    ],
  },
  {
    id: 'starter',
    label: 'Starter',
    price: '5 000 FCFA/mois',
    description: 'Structurer les bases avec un premier accès membre.',
    stripePriceId: import.meta.env.VITE_STRIPE_STARTER_PRICE_ID,
    features: [
      { label: 'Académie débutant complète', included: true },
      { label: 'Portefeuille débutant', included: true },
      { label: 'Accès partiel au club', included: true },
      { label: 'Portefeuilles avancés', included: false },
    ],
  },
  {
    id: 'investor',
    label: 'Investisseur',
    price: '10 000 FCFA/mois',
    description: 'Accès aux portefeuilles, analyses et mises à jour hebdomadaires.',
    stripePriceId: import.meta.env.VITE_STRIPE_INVESTOR_PRICE_ID,
    features: [
      { label: 'Tous les portefeuilles modèles', included: true },
      { label: 'Points d’attention des modèles', included: true },
      { label: 'Analyses premium', included: true },
      { label: 'Alertes principales', included: true },
      { label: 'Guide BRVM', included: true },
    ],
  },
  {
    id: 'premium',
    label: 'Premium',
    price: '25 000 FCFA/mois',
    description: 'Accès complet, IA avancée, alertes et analyse de portefeuille.',
    stripePriceId: import.meta.env.VITE_STRIPE_PREMIUM_PRICE_ID,
    features: [
      { label: 'Guide BRVM', included: true },
      { label: 'Module Private equity (UEMOA)', included: true },
      { label: 'Module Crédit Lombard (UEMOA)', included: true },
      { label: 'Bibliothèque de cas pédagogiques', included: true },
      { label: 'Assistant IA pédagogique avancé', included: true },
      { label: 'Analyse de portefeuille existant', included: true },
      { label: 'Accès prioritaire', included: true },
    ],
  },
]

/** Statut attribué par l'équipe aux participants de la rencontre NAFA Elite (non vendu en ligne). */
const elitePlan: PlanDefinition = {
  id: 'elite',
  label: 'Elite',
  price: 'Sur candidature',
  description: 'La rencontre annuelle entre porteurs de projets et investisseurs, à Dakar.',
  features: [
    { label: 'Rencontre annuelle à Dakar', included: true },
    { label: 'Guide BRVM', included: true },
  ],
}

export function hasPlanAccess(currentPlan: SubscriptionPlan, requiredPlan: SubscriptionPlan) {
  return planOrder[currentPlan] >= planOrder[requiredPlan]
}

export function getPlanDefinition(plan: SubscriptionPlan) {
  if (plan === 'elite' || plan === 'founder') return elitePlan
  return subscriptionPlans.find((item) => item.id === plan) ?? subscriptionPlans[0]
}

export function canAccessPortfolio(plan: SubscriptionPlan, portfolioIndex: number) {
  if (hasPlanAccess(plan, 'investor')) {
    return true
  }

  if (plan === 'starter') {
    return portfolioIndex === 0
  }

  return false
}

export function canSeePortfolioZones(plan: SubscriptionPlan) {
  return hasPlanAccess(plan, 'investor')
}

export function getStripeCheckoutStatus(plan: SubscriptionPlan) {
  const definition = getPlanDefinition(plan)

  if (plan === 'free') {
    return {
      configured: true,
      message: 'Le plan gratuit ne nécessite pas de paiement.',
    }
  }

  if (plan === 'elite' || plan === 'founder') {
    return {
      configured: false,
      message: 'Accès sur candidature ou invitation uniquement. Aucun paiement direct n’est activé.',
    }
  }

  if (!import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || !definition.stripePriceId) {
    return {
      configured: false,
      message:
        'Stripe est prêt côté structure, mais les clés publiques et price IDs doivent être configurés.',
    }
  }

  return {
    configured: true,
    message: 'Stripe peut être connecté à un endpoint checkout côté serveur.',
  }
}
