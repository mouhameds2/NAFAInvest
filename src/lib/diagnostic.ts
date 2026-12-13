// Diagnostic investisseur : questions, calcul du profil et règles de cohérence.
// Un seul moteur, utilisé par la page publique et par l'espace membre.
// Le résultat est pédagogique : il oriente vers des contenus et un portefeuille
// modèle à étudier, il ne constitue pas un conseil en investissement.

export const SMALL_START = 'Moins de 100 000 FCFA'
export const STARTING_AMOUNTS = [
  SMALL_START,
  '100 000 à 500 000 FCFA',
  '500 000 à 2 000 000 FCFA',
  'Plus de 2 000 000 FCFA',
] as const
export const MONTHLY_AMOUNTS = ['0 FCFA', '25 000 FCFA', '50 000 FCFA', '100 000 FCFA et plus'] as const
export const HORIZONS = ['Moins de 12 mois', '1 à 3 ans', '3 à 5 ans', 'Plus de 5 ans'] as const
export const KNOWLEDGE_LEVELS = ['Débutant', 'Intermédiaire', 'Avancé'] as const
export const RISK_TOLERANCES = ['Faible', 'Modérée', 'Élevée'] as const
export const OBJECTIVES = [
  'Préserver mon capital',
  'Recevoir des revenus',
  'Faire croître mon capital',
  'Préparer un projet long terme',
] as const
export const PRODUCTS = ['Actions', 'Obligations', 'OPCVM', 'Portefeuille islamique'] as const

export const UEMOA_COUNTRIES = [
  'Bénin',
  'Burkina Faso',
  'Côte d’Ivoire',
  'Guinée-Bissau',
  'Mali',
  'Niger',
  'Sénégal',
  'Togo',
] as const
export const OTHER_COUNTRIES = ['France', 'Autre pays d’Europe', 'Amérique du Nord', 'Autre pays'] as const

export type DiagnosticAnswers = {
  startingAmount: string
  monthlyAmount: string
  horizon: string
  knowledgeLevel: string
  riskTolerance: string
  objective: string
  country: string
  products: string[]
}

export const EMPTY_ANSWERS: DiagnosticAnswers = {
  startingAmount: '',
  monthlyAmount: '',
  horizon: '',
  knowledgeLevel: '',
  riskTolerance: '',
  objective: '',
  country: '',
  products: [],
}

export type ProfileKey = 'horizon court' | 'prudent' | 'équilibré' | 'dynamique'

export type DiagnosticResult = {
  profile: ProfileKey
  label: string
  /** Niveau enregistré dans le profil membre. */
  investorLevel: string
  /** Rappel personnalisé de la situation décrite par la personne. */
  intro: string
  summary: string
  /** Portefeuille modèle à étudier en priorité (null si la Bourse n'est pas adaptée). */
  portfolio: string | null
  /** Autre portefeuille modèle pertinent (diaspora, finance islamique…). */
  secondaryPortfolio: string | null
  modules: string[]
  /** Points d'attention : contradictions ou limites des réponses. */
  warnings: string[]
}

export function isComplete(answers: DiagnosticAnswers): boolean {
  return Boolean(
    answers.startingAmount &&
    answers.monthlyAmount &&
    answers.horizon &&
    answers.knowledgeLevel &&
    answers.riskTolerance &&
    answers.objective &&
    answers.country,
  )
}

export function isDiaspora(country: string): boolean {
  return Boolean(country) && !(UEMOA_COUNTRIES as readonly string[]).includes(country)
}

const RANK: Record<Exclude<ProfileKey, 'horizon court'>, number> = { prudent: 0, équilibré: 1, dynamique: 2 }
const BY_RANK: Exclude<ProfileKey, 'horizon court'>[] = ['prudent', 'équilibré', 'dynamique']

const HORIZON_PHRASES: Record<string, string> = {
  'Moins de 12 mois': 'moins d’un an devant vous',
  '1 à 3 ans': '1 à 3 ans devant vous',
  '3 à 5 ans': '3 à 5 ans devant vous',
  'Plus de 5 ans': 'plus de 5 ans devant vous',
}
const RISK_PHRASES: Record<string, string> = {
  Faible: 'une faible tolérance aux baisses',
  Modérée: 'une tolérance modérée aux baisses',
  Élevée: 'une forte tolérance aux baisses',
}
const OBJECTIVE_PHRASES: Record<string, string> = {
  'Préserver mon capital': 'préserver votre capital',
  'Recevoir des revenus': 'recevoir des revenus réguliers',
  'Faire croître mon capital': 'faire croître votre capital',
  'Préparer un projet long terme': 'préparer un projet à long terme',
}

/** « Avec 1 à 3 ans devant vous, une faible tolérance aux baisses et l’objectif de… » */
export function describeSituation(answers: DiagnosticAnswers): string {
  const horizon = HORIZON_PHRASES[answers.horizon] ?? answers.horizon
  const risk = RISK_PHRASES[answers.riskTolerance] ?? answers.riskTolerance
  const objective = OBJECTIVE_PHRASES[answers.objective] ?? answers.objective
  const startingAmount = answers.startingAmount.replace(/^Plus/, 'plus').replace(/^Moins/, 'moins')
  const amount = startingAmount ? `, un capital de départ de ${startingAmount}` : ''
  return `Avec ${horizon}${amount}, ${risk} et l’objectif de ${objective}.`
}

export function computeDiagnostic(answers: DiagnosticAnswers): DiagnosticResult {
  const warnings: string[] = []
  const wantsIslamic = answers.products.includes('Portefeuille islamique')
  const diaspora = isDiaspora(answers.country)
  const beginner = answers.knowledgeLevel === 'Débutant'

  // 1. Horizon de moins d'un an : la Bourse n'est pas adaptée.
  if (answers.horizon === 'Moins de 12 mois') {
    if (answers.riskTolerance === 'Élevée' || answers.objective === 'Faire croître mon capital') {
      warnings.push(
        'Vous visez la croissance ou acceptez un risque élevé, mais sur moins d’un an : une baisse des marchés n’aurait pas le temps d’être rattrapée.',
      )
    }
    return {
      profile: 'horizon court',
      label: 'Horizon court',
      investorLevel: answers.knowledgeLevel || 'Débutant',
      intro: describeSituation(answers),
      summary:
        'Avec moins de 12 mois devant vous, les actions sont déconseillées : leur valeur peut baisser au moment où vous aurez besoin de l’argent. Commencez par comprendre l’épargne de précaution et les placements peu volatils (OPCVM monétaires, dépôts), puis revenez au diagnostic quand votre horizon sera plus long.',
      portfolio: null,
      secondaryPortfolio: null,
      modules: ['Comprendre le risque', 'Comment fonctionne la BRVM ?', "Qu'est-ce qu'une obligation ?"],
      warnings,
    }
  }

  // 2. Score de départ.
  const score =
    (answers.horizon === 'Plus de 5 ans' ? 2 : answers.horizon === '3 à 5 ans' ? 1 : 0) +
    (answers.riskTolerance === 'Élevée' ? 2 : answers.riskTolerance === 'Modérée' ? 1 : 0) +
    (answers.knowledgeLevel === 'Avancé' ? 2 : answers.knowledgeLevel === 'Intermédiaire' ? 1 : 0) +
    (answers.objective === 'Faire croître mon capital' ? 1 : 0)
  let rank = score <= 2 ? 0 : score <= 5 ? 1 : 2

  // 3. Règles de cohérence : on ne dépasse jamais ce que la personne a dit accepter,
  // et chaque limitation est expliquée (sinon le résultat paraît incohérent).
  const lower = (max: number, reason: string) => {
    if (rank > max) {
      rank = max
      warnings.push(reason)
    }
  }
  const wantsGrowth = answers.objective === 'Faire croître mon capital'

  if (answers.riskTolerance === 'Faible') {
    if (wantsGrowth) {
      warnings.push(
        'Vous visez la croissance, mais vous ne supportez que de faibles baisses. Or la croissance passe surtout par les actions, qui peuvent perdre 20 % ou plus sur une période. Le profil retenu respecte votre tolérance au risque : pour viser davantage, il faudrait accepter plus de variations ou allonger votre horizon.',
      )
      rank = RANK.prudent
    } else {
      lower(
        RANK.prudent,
        'Vous indiquez ne supporter que de faibles baisses : le profil reste prudent, même si votre horizon ou vos connaissances permettraient davantage.',
      )
    }
  }
  if (answers.objective === 'Préserver mon capital') {
    if (answers.riskTolerance === 'Élevée') {
      warnings.push(
        'Vous voulez préserver votre capital tout en acceptant un risque élevé : ces deux réponses se contredisent. Le profil retenu privilégie la préservation.',
      )
      rank = RANK.prudent
    } else {
      lower(
        RANK.prudent,
        'Votre objectif est de préserver votre capital : le profil reste prudent, avec une faible part d’actions.',
      )
    }
  }
  if (answers.horizon === '1 à 3 ans') {
    if (rank > RANK.équilibré) {
      lower(
        RANK.équilibré,
        'Vous acceptez davantage de risque, mais sur 1 à 3 ans une forte part d’actions reste exposée à une baisse au mauvais moment : le profil est limité à « équilibré ».',
      )
    } else if (answers.riskTolerance === 'Élevée' && rank === RANK.équilibré) {
      warnings.push(
        'Vous acceptez un risque élevé, mais 1 à 3 ans reste court pour une forte part d’actions : le profil ne dépasse pas « équilibré ».',
      )
    }
  }
  if (beginner) {
    lower(
      RANK.équilibré,
      'En tant que débutant, commencez par les bases avant une stratégie dynamique : le profil est limité à « équilibré ».',
    )
  }
  if (answers.startingAmount === SMALL_START && answers.monthlyAmount === '0 FCFA') {
    warnings.push(
      'Avec moins de 100 000 FCFA et sans versements réguliers, la diversification sera limitée : les OPCVM permettent de répartir un petit montant sur plusieurs titres.',
    )
  }

  const profile = BY_RANK[rank]

  // 4. Portefeuille modèle à étudier.
  let portfolio: string
  if (profile === 'prudent') {
    portfolio =
      beginner && answers.startingAmount === SMALL_START ? 'Portefeuille Débutant' : 'Portefeuille Défensif'
  } else if (profile === 'équilibré') {
    portfolio =
      answers.objective === 'Recevoir des revenus' ? 'Portefeuille Rendement' : 'Portefeuille Équilibré'
  } else {
    portfolio =
      answers.objective === 'Recevoir des revenus' ? 'Portefeuille Rendement' : 'Portefeuille Croissance'
  }

  let secondaryPortfolio: string | null = null
  if (wantsIslamic) {
    secondaryPortfolio = portfolio
    portfolio = 'Portefeuille Islamique'
  } else if (diaspora) {
    secondaryPortfolio = 'Portefeuille Diaspora'
  }

  // 5. Modules prioritaires (titres existants de l'académie).
  const modules =
    profile === 'prudent'
      ? [
          'Comprendre le risque',
          answers.startingAmount === SMALL_START
            ? 'Comment commencer avec 50 000 FCFA'
            : 'Investissement progressif',
          'Obligations et courbe des taux',
        ]
      : profile === 'équilibré'
        ? ['Construire un portefeuille', 'Diversification', 'Lire une fiche valeur']
        : ['Analyse fondamentale', "Valorisation d'entreprise", 'Allocation stratégique']

  if (answers.objective === 'Recevoir des revenus' && !modules.includes('Comprendre les dividendes')) {
    modules[modules.length - 1] = 'Comprendre les dividendes'
  }

  const summaries: Record<typeof profile, string> = {
    prudent:
      'Commencez par les bases et une allocation lisible, peu volatile, avec une forte part d’obligations et d’OPCVM, puis progressez à votre rythme.',
    équilibré:
      'Combinez formation, diversification progressive entre actions et obligations, et suivi hebdomadaire des grandes tendances BRVM/UEMOA.',
    dynamique:
      'Approfondissez l’analyse fondamentale, acceptez davantage de variations et définissez à l’avance vos points de vigilance.',
  }

  const labels: Record<typeof profile, string> = {
    prudent: 'Profil prudent',
    équilibré: 'Profil équilibré',
    dynamique: 'Profil dynamique',
  }

  return {
    profile,
    label: labels[profile],
    investorLevel: answers.knowledgeLevel,
    intro: describeSituation(answers),
    summary: diaspora
      ? `${summaries[profile]} Depuis l’étranger, l’accès à la BRVM passe par une SGI agréée : pensez aussi aux frais de transfert et au change.`
      : summaries[profile],
    portfolio,
    secondaryPortfolio,
    modules,
    warnings,
  }
}

// ---------------------------------------------------------------------------
// Réponses en attente : diagnostic fait avant l'inscription, enregistré ensuite.
// ---------------------------------------------------------------------------

const PENDING_KEY = 'nafa_pending_diagnostic'

export function storePendingDiagnostic(answers: DiagnosticAnswers) {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(answers))
  } catch {
    // Stockage indisponible (navigation privée…) : le diagnostic sera simplement à refaire.
  }
}

export function readPendingDiagnostic(): DiagnosticAnswers | null {
  try {
    const value = localStorage.getItem(PENDING_KEY)
    if (!value) return null
    const answers = { ...EMPTY_ANSWERS, ...(JSON.parse(value) as Partial<DiagnosticAnswers>) }
    return isComplete(answers) ? answers : null
  } catch {
    return null
  }
}

export function clearPendingDiagnostic() {
  try {
    localStorage.removeItem(PENDING_KEY)
  } catch {
    // rien à faire
  }
}
