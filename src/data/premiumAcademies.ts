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

export type PremiumAcademy = {
  eyebrow: string
  title: string
  description: string
  route: string
  requiredPlanLabel: string
  levels: LevelProgram[]
  formats: AcademyFormat[]
  caseStudies: CaseStudy[]
  glossary?: GlossaryItem[]
  simulations?: LearningBlock[]
  disclaimer: string
}

export const privateEquityAcademy: PremiumAcademy = {
  eyebrow: 'Private Equity Academy',
  title: "Comprendre l'investissement dans les entreprises non cotées d'Afrique de l'Ouest.",
  description:
    'Un espace premium pour apprendre comment une PME lève des fonds, comment les parts évoluent, comment une valorisation se construit et comment les investisseurs suivent une participation non cotée.',
  route: '/private-equity-academy',
  requiredPlanLabel: 'Premium',
  disclaimer:
    "Les contenus ont une vocation exclusivement pédagogique et ne constituent pas une recommandation d'investissement dans des entreprises non cotées.",
  levels: [
    {
      level: 'Débutant',
      summary: 'Les bases pour distinguer entreprise cotée, PME non cotée, parts sociales et dilution.',
      topics: [
        "Qu'est-ce que le Private Equity ?",
        'Différence entre Bourse et Private Equity',
        'Comment une PME lève des fonds',
        'Comprendre les parts sociales',
        'Comprendre la dilution',
        "Exemple pédagogique d'investissement dans une PME sénégalaise",
      ],
    },
    {
      level: 'Intermédiaire',
      summary: 'Les mécanismes de financement, de valorisation et de protection des investisseurs.',
      topics: [
        'Capital amorçage',
        'Capital risque',
        'Capital développement',
        "Valorisation d'entreprise",
        'Due diligence',
        "Pacte d'actionnaires",
      ],
    },
    {
      level: 'Expert',
      summary: 'Les indicateurs et clauses utilisés dans les opérations structurées.',
      topics: ['IRR', 'MOIC', 'LBO', 'Term Sheet', 'Waterfall', 'Carried Interest', 'Stratégies de sortie'],
    },
  ],
  formats: [
    {
      title: 'Fiches pédagogiques',
      description: 'Synthèses courtes pour comprendre un mécanisme, un terme ou une étape de transaction.',
    },
    {
      title: 'Études de cas',
      description: "Cas fictifs d'entreprises africaines pour lire une levée de fonds sans enjeu commercial.",
    },
    {
      title: 'Vidéos',
      description: 'Capsules de 8 à 15 minutes sur dilution, valorisation, pacte et sortie.',
    },
    {
      title: 'Quiz',
      description: 'Questions de contrôle pour vérifier la compréhension des notions clés.',
    },
    {
      title: 'Glossaire',
      description: 'Définitions simples des termes utilisés dans les transactions non cotées.',
    },
  ],
  caseStudies: [
    {
      title: 'Teranga Agro Services',
      label: 'Étude de cas',
      context:
        'PME sénégalaise fictive qui cherche des capitaux pour financer des équipements de transformation agricole et structurer sa gouvernance.',
      learningPoints: [
        'Lecture pédagogique du besoin de financement',
        'Impact illustratif de la dilution sur les fondateurs',
        "Rôle d'un pacte d'actionnaires dans la protection des parties",
      ],
    },
    {
      title: 'Kora Santé Côte Ouest',
      label: 'Exemple pédagogique',
      context:
        'Réseau fictif de cliniques de proximité qui prépare une levée de capital développement pour ouvrir de nouveaux sites.',
      learningPoints: [
        "Valorisation d'entreprise par multiples pédagogiques",
        'Due diligence opérationnelle et financière',
        'Scénarios éducatifs de sortie industrielle ou financière',
      ],
    },
    {
      title: 'Sahel Solar Logistics',
      label: 'Illustration pédagogique',
      context:
        'Entreprise fictive de chaîne du froid solaire qui compare capital risque et dette bancaire pour financer sa croissance régionale.',
      learningPoints: [
        'Différence entre capital risque et capital développement',
        'Lecture du risque commercial et technologique',
        'Suivi des indicateurs de création de valeur',
      ],
    },
  ],
  glossary: [
    {
      term: 'IRR',
      definition:
        "Taux de rendement interne utilisé pour comparer la performance annualisée d'une opération.",
    },
    {
      term: 'MOIC',
      definition:
        'Multiple du capital investi, utile pour lire combien une participation vaut par rapport au capital engagé.',
    },
    {
      term: 'Dilution',
      definition: "Réduction de la part relative d'un actionnaire quand de nouvelles parts sont émises.",
    },
    {
      term: 'Term Sheet',
      definition: "Document de synthèse qui fixe les principaux paramètres d'une transaction envisagée.",
    },
  ],
}

export const lombardAcademy: PremiumAcademy = {
  eyebrow: 'Crédit Lombard Academy',
  title: 'Comprendre comment des actifs financiers peuvent servir de garantie bancaire.',
  description:
    'Un espace premium pour expliquer le nantissement, le collatéral, le Loan To Value, les appels de marge et les risques du levier avec des simulations éducatives encadrées.',
  route: '/credit-lombard-academy',
  requiredPlanLabel: 'Premium',
  disclaimer:
    'Les exemples présentés sont purement pédagogiques et ne constituent ni une offre de crédit ni un conseil patrimonial personnalisé.',
  levels: [
    {
      level: 'Débutant',
      summary: 'Les fondamentaux du crédit adossé à un portefeuille financier.',
      topics: [
        "Qu'est-ce qu'un Crédit Lombard ?",
        'Pourquoi les investisseurs utilisent le Lombard ?',
        'Différence entre crédit classique et crédit Lombard',
        'Comprendre le nantissement',
        'Comprendre le collatéral',
      ],
    },
    {
      level: 'Intermédiaire',
      summary: 'Les variables qui déterminent la capacité de financement et le risque de rappel.',
      topics: [
        'Loan To Value (LTV)',
        'Appel de marge',
        'Taux variables',
        'Gestion du risque',
        'Diversification des garanties',
      ],
    },
    {
      level: 'Expert',
      summary: 'Les usages patrimoniaux avancés et les limites du levier financier.',
      topics: [
        'Optimisation patrimoniale',
        'Effet de levier',
        'Arbitrage patrimonial',
        'Stratégies avancées',
        'Risques du levier',
      ],
    },
  ],
  formats: [
    {
      title: 'Simulateurs pédagogiques',
      description: 'Scénarios fixes pour comprendre collatéral, LTV et appel de marge sans personnalisation.',
    },
    {
      title: 'Vidéos',
      description: 'Capsules courtes sur nantissement, collatéral, taux variables et risque de levier.',
    },
    {
      title: 'Cas pratiques',
      description: "Mises en situation éducatives pour lire le fonctionnement d'une ligne Lombard.",
    },
    {
      title: 'Quiz',
      description: 'Questions rapides pour vérifier les notions de LTV, marge et garanties.',
    },
  ],
  simulations: [
    {
      title: 'Simulation éducative : obligations et financement',
      description:
        "Un investisseur possède 20 millions FCFA d'obligations. Une banque accepte de financer jusqu'à 10 millions FCFA, soit une LTV pédagogique de 50 %.",
    },
    {
      title: 'Illustration pédagogique : variation du collatéral',
      description:
        'Si la valeur des actifs donnés en garantie baisse, la banque peut demander de compléter la garantie ou de réduire le financement.',
    },
    {
      title: 'Étude de cas : trésorerie temporaire',
      description:
        'Un entrepreneur fictif utilise une ligne adossée à un portefeuille obligataire pour gérer un besoin court terme, avec un risque de taux et de marge.',
    },
  ],
  caseStudies: [
    {
      title: 'Dakar Obligations 2029',
      label: 'Exemple pédagogique',
      context:
        "Portefeuille fictif composé d'obligations régionales utilisé pour illustrer le calcul simple d'un financement adossé.",
      learningPoints: [
        'Lecture du collatéral admissible',
        'Lien entre LTV et marge de sécurité bancaire',
        'Risque éducatif en cas de baisse de valeur',
      ],
    },
    {
      title: 'Abidjan Patrimoine Court Terme',
      label: 'Cas pratique',
      context:
        'Profil fictif qui compare un crédit classique et une ligne Lombard pour comprendre garanties, coût et flexibilité.',
      learningPoints: [
        'Différence entre garantie réelle et capacité de remboursement',
        'Sensibilité à un taux variable',
        'Importance de conserver une marge de sécurité',
      ],
    },
  ],
}

export type CaseLibraryItem = {
  title: string
  formulation: 'Exemple pédagogique' | 'Illustration pédagogique' | 'Étude de cas' | 'Simulation éducative'
  objective: string
  mechanics: string[]
}

export const premiumCaseLibrary: CaseLibraryItem[] = [
  {
    title: 'Comment fonctionne un portefeuille défensif ?',
    formulation: 'Étude de cas',
    objective:
      'Comprendre comment une répartition illustrative peut chercher plus de stabilité avec obligations, liquidité et valeurs peu cycliques.',
    mechanics: [
      'Priorité à la préservation du capital dans un cadre éducatif',
      'Exposition réduite aux actifs très volatils',
      'Suivi des coupons, de la liquidité et de la duration',
    ],
  },
  {
    title: 'Comment fonctionne un portefeuille dividendes ?',
    formulation: 'Exemple pédagogique',
    objective:
      'Lire comment des revenus distribués peuvent être étudiés avec rendement, régularité, qualité financière et risque sectoriel.',
    mechanics: [
      'Analyse de la régularité historique des distributions',
      'Observation du taux de distribution et de la trésorerie',
      'Comparaison éducative entre rendement affiché et risque de baisse',
    ],
  },
  {
    title: 'Comment fonctionne un investissement en Private Equity ?',
    formulation: 'Illustration pédagogique',
    objective:
      'Suivre le parcours fictif entre entrée au capital, création de valeur, gouvernance, dilution et sortie possible.',
    mechanics: [
      'Lecture de la valorisation pré-money et post-money',
      'Compréhension des droits attachés aux parts',
      'Scénarios éducatifs de liquidité à moyen ou long terme',
    ],
  },
  {
    title: 'Comment fonctionne un Crédit Lombard ?',
    formulation: 'Simulation éducative',
    objective:
      'Comprendre le lien entre collatéral, LTV, financement indicatif, appel de marge et risque de levier.',
    mechanics: [
      'Valeur de garantie observée par la banque',
      'Financement indicatif inférieur à la valeur du collatéral',
      'Risque éducatif si la valeur des actifs baisse',
    ],
  },
  {
    title: 'Comment fonctionne une allocation multi-actifs ?',
    formulation: 'Étude de cas',
    objective:
      'Observer comment actions, obligations, liquidité et actifs non cotés peuvent jouer des rôles différents dans une construction pédagogique.',
    mechanics: [
      'Diversification par moteurs de rendement et de risque',
      'Horizon distinct pour chaque poche',
      'Revue périodique pour garder une structure cohérente',
    ],
  },
]
