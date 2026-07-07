export type CourseLevel = 'Débutant' | 'Intermédiaire' | 'Expert'
export type CourseAccess = 'Gratuit' | 'Premium'

export type Course = {
  title: string
  level: CourseLevel
  duration: string
  access: CourseAccess
}

export const courses: Course[] = [
  {
    title: "Qu'est-ce qu'une action ?",
    level: 'Débutant',
    duration: '22 min',
    access: 'Gratuit',
  },
  {
    title: "Qu'est-ce qu'une obligation ?",
    level: 'Débutant',
    duration: '26 min',
    access: 'Gratuit',
  },
  {
    title: 'Comment fonctionne la BRVM ?',
    level: 'Débutant',
    duration: '34 min',
    access: 'Gratuit',
  },
  {
    title: 'Comprendre les dividendes',
    level: 'Débutant',
    duration: '28 min',
    access: 'Gratuit',
  },
  {
    title: 'Comprendre le risque',
    level: 'Débutant',
    duration: '31 min',
    access: 'Gratuit',
  },
  {
    title: 'Comment commencer avec 50 000 FCFA',
    level: 'Débutant',
    duration: '38 min',
    access: 'Gratuit',
  },
  {
    title: 'Construire un portefeuille',
    level: 'Intermédiaire',
    duration: '45 min',
    access: 'Premium',
  },
  {
    title: 'Lire une fiche valeur',
    level: 'Intermédiaire',
    duration: '42 min',
    access: 'Premium',
  },
  {
    title: 'Comprendre les ratios financiers',
    level: 'Intermédiaire',
    duration: '50 min',
    access: 'Premium',
  },
  {
    title: 'Diversification',
    level: 'Intermédiaire',
    duration: '37 min',
    access: 'Premium',
  },
  {
    title: 'Stratégie dividendes',
    level: 'Intermédiaire',
    duration: '41 min',
    access: 'Premium',
  },
  {
    title: 'Investissement progressif',
    level: 'Intermédiaire',
    duration: '36 min',
    access: 'Premium',
  },
  {
    title: 'Analyse fondamentale',
    level: 'Expert',
    duration: '58 min',
    access: 'Premium',
  },
  {
    title: "Valorisation d'entreprise",
    level: 'Expert',
    duration: '64 min',
    access: 'Premium',
  },
  {
    title: 'Macroéconomie UEMOA',
    level: 'Expert',
    duration: '55 min',
    access: 'Premium',
  },
  {
    title: 'Obligations et courbe des taux',
    level: 'Expert',
    duration: '52 min',
    access: 'Premium',
  },
  {
    title: 'Gestion du risque',
    level: 'Expert',
    duration: '49 min',
    access: 'Premium',
  },
  {
    title: 'Allocation stratégique',
    level: 'Expert',
    duration: '61 min',
    access: 'Premium',
  },
]
