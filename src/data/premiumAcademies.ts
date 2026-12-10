// Seules les informations publiques (titre, présentation) restent ici.
// Le contenu des parcours est dans la table Supabase `premium_content`,
// lisible uniquement par les membres du plan requis.

export type PremiumLevel = 'Débutant' | 'Intermédiaire' | 'Expert'

export type LearningBlock = {
  title: string
  description: string
}

export type LevelProgram = {
  level: PremiumLevel
  summary: string
  topics: string[]
}

export type AcademyFormat = {
  title: string
  description: string
}

export type CaseStudy = {
  title: string
  label: string
  context: string
  learningPoints: string[]
}

export type GlossaryItem = {
  term: string
  definition: string
}

/** Partie publique d'un parcours premium, affichée à tous les visiteurs. */
export type PremiumAcademy = {
  eyebrow: string
  title: string
  description: string
  route: string
  requiredPlanLabel: string
  /** Identifiant de la ligne `premium_content` qui contient le parcours. */
  contentSlug: string
}

/** Contenu réservé aux membres, chargé depuis Supabase. */
export type PremiumAcademyContent = {
  disclaimer: string
  levels: LevelProgram[]
  formats: AcademyFormat[]
  caseStudies: CaseStudy[]
  glossary?: GlossaryItem[]
  simulations?: LearningBlock[]
}

export const privateEquityAcademy: PremiumAcademy = {
  eyebrow: 'Private Equity Academy',
  title: "Comprendre l'investissement dans les entreprises non cotées d'Afrique de l'Ouest.",
  description:
    'Un espace premium pour apprendre comment une PME lève des fonds, comment les parts évoluent, comment une valorisation se construit et comment les investisseurs suivent une participation non cotée.',
  route: '/private-equity-academy',
  requiredPlanLabel: 'Premium',
  contentSlug: 'private-equity-academy',
}

export const lombardAcademy: PremiumAcademy = {
  eyebrow: 'Crédit Lombard Academy',
  title: 'Comprendre comment des actifs financiers peuvent servir de garantie bancaire.',
  description:
    'Un espace premium pour expliquer le nantissement, le collatéral, le Loan To Value, les appels de marge et les risques du levier avec des simulations éducatives encadrées.',
  route: '/credit-lombard-academy',
  requiredPlanLabel: 'Premium',
  contentSlug: 'credit-lombard-academy',
}

export type CaseLibraryItem = {
  title: string
  formulation: 'Exemple pédagogique' | 'Illustration pédagogique' | 'Étude de cas' | 'Simulation éducative'
  objective: string
  mechanics: string[]
}

/** Identifiant de la bibliothèque de cas dans `premium_content`. */
export const PREMIUM_CASE_LIBRARY_SLUG = 'case-library'
