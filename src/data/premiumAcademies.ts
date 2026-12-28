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

export type CaseLibraryItem = {
  title: string
  formulation: 'Exemple pédagogique' | 'Illustration pédagogique' | 'Étude de cas' | 'Simulation éducative'
  objective: string
  mechanics: string[]
}

/** Identifiant de la bibliothèque de cas dans `premium_content`. */
export const PREMIUM_CASE_LIBRARY_SLUG = 'case-library'
