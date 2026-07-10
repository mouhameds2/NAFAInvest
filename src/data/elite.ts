import {
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  Crown,
  Gem,
  Globe2,
  Handshake,
  Landmark,
  LockKeyhole,
  MessageSquare,
  Network,
  Presentation,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'

export const eliteSlogan =
  "Le cercle privé des investisseurs, dirigeants et entrepreneurs d'Afrique de l'Ouest."

export const circleBenefits = [
  {
    title: 'Événements trimestriels à Dakar',
    description: 'Des rencontres sélectives pensées pour créer des liens durables entre membres.',
    icon: CalendarDays,
  },
  {
    title: 'Rencontres investisseurs',
    description: 'Des formats confidentiels pour échanger entre profils expérimentés.',
    icon: Handshake,
  },
  {
    title: 'Webinaires privés',
    description: 'Des sessions réservées sur les marchés, la stratégie patrimoniale et les entreprises.',
    icon: Presentation,
  },
  {
    title: "Accès privilégié à des dirigeants d'entreprises",
    description: 'Des échanges préparés avec des décideurs et opérateurs économiques régionaux.',
    icon: BriefcaseBusiness,
  },
  {
    title: 'Accès privilégié à des professionnels de la finance',
    description: 'Des lectures expertes sur marchés, patrimoine, financement et gouvernance.',
    icon: Landmark,
  },
  {
    title: 'Networking régional',
    description: 'Une communauté pensée pour relier Dakar, Abidjan, Cotonou, Lomé, Bamako et la diaspora.',
    icon: Globe2,
  },
  {
    title: 'Échanges entre membres',
    description: 'Des conversations structurées autour de retours d’expérience et de méthodes.',
    icon: MessageSquare,
  },
  {
    title: "Partage d'expériences",
    description: 'Des formats pour apprendre des parcours de dirigeants, entrepreneurs et investisseurs.',
    icon: Users,
  },
  {
    title: 'Masterclass privées',
    description: 'Des sessions de haut niveau avec un nombre limité de participants.',
    icon: Sparkles,
  },
  {
    title: 'Accès anticipé à certains contenus',
    description: 'Une lecture en avant-première de dossiers pédagogiques et analyses de contexte.',
    icon: BadgeCheck,
  },
]

export const circleEvents = [
  {
    title: 'Petit-déjeuner investisseurs',
    date: '18 septembre 2026',
    place: 'Dakar Plateau',
    seats: '24 places',
    format: 'Matinée privée',
    access: 'Membre Elite',
  },
  {
    title: 'Dîner privé investisseurs',
    date: '27 novembre 2026',
    place: 'Almadies, Dakar',
    seats: '18 places',
    format: 'Dîner confidentiel',
    access: 'Membre Fondateur',
  },
  {
    title: 'Rencontre entrepreneurs et finance',
    date: '16 janvier 2027',
    place: 'Dakar Innovation Hub',
    seats: '36 places',
    format: 'Forum restreint',
    access: 'Membre Elite',
  },
  {
    title: 'Table ronde marchés africains',
    date: '20 mars 2027',
    place: 'Dakar',
    seats: '30 places',
    format: 'Table ronde',
    access: 'Elite ou Expert',
  },
  {
    title: 'Conférence macroéconomie UEMOA',
    date: '12 juin 2027',
    place: 'Dakar',
    seats: '50 places',
    format: 'Conférence privée',
    access: 'Invité validé',
  },
  {
    title: 'Décryptage BRVM annuel',
    date: '9 juillet 2027',
    place: 'Dakar et replay privé',
    seats: '70 places',
    format: 'Conférence hybride',
    access: 'Membre Elite',
  },
]

export const circleWebinars = [
  {
    title: 'Comprendre les marchés africains',
    duration: '75 min',
    speaker: 'Aminata Diouf',
    level: 'Intermédiaire',
    replay: 'Disponible',
  },
  {
    title: 'Construire un patrimoine financier',
    duration: '90 min',
    speaker: 'Karim Bâ',
    level: 'Avancé',
    replay: 'Disponible',
  },
  {
    title: 'Introduction au Private Equity africain',
    duration: '80 min',
    speaker: 'Mariam Konaté',
    level: 'Intermédiaire',
    replay: 'Planifié',
  },
  {
    title: 'Comprendre le Crédit Lombard',
    duration: '65 min',
    speaker: 'Serigne Fall',
    level: 'Avancé',
    replay: 'Disponible',
  },
  {
    title: 'Financer son entreprise en Afrique',
    duration: '85 min',
    speaker: 'Nadia Traoré',
    level: 'Dirigeant',
    replay: 'Planifié',
  },
  {
    title: 'Opportunités économiques UEMOA',
    duration: '70 min',
    speaker: 'Ibrahima Sarr',
    level: 'Tous niveaux',
    replay: 'Disponible',
  },
]

export const circleExperts = [
  {
    name: 'Aminata Diouf',
    category: "Dirigeante d'entreprise",
    specialty: 'Gouvernance et croissance PME',
    country: 'Sénégal',
    bio: 'Profil fictif spécialisé dans la structuration de PME régionales et la gouvernance familiale.',
  },
  {
    name: 'Karim Bâ',
    category: 'Investisseur',
    specialty: 'Capital développement',
    country: "Côte d'Ivoire",
    bio: 'Profil fictif orienté lecture des cycles de croissance et structuration de participations.',
  },
  {
    name: 'Mariam Konaté',
    category: 'Économiste',
    specialty: 'Macroéconomie UEMOA',
    country: 'Mali',
    bio: 'Profil fictif dédié aux taux, inflation, dette souveraine et dynamiques régionales.',
  },
  {
    name: 'Serigne Fall',
    category: 'Professionnel des marchés financiers',
    specialty: 'BRVM et obligations régionales',
    country: 'Sénégal',
    bio: 'Profil fictif pour décrypter liquidité, courbe des taux et lecture des émetteurs.',
  },
  {
    name: 'Nadia Traoré',
    category: 'Spécialiste patrimonial',
    specialty: 'Organisation patrimoniale',
    country: 'Burkina Faso',
    bio: 'Profil fictif centré sur les cadres de réflexion patrimoniale et la gestion des risques.',
  },
  {
    name: 'Ibrahima Sarr',
    category: 'Entrepreneur africain',
    specialty: 'Expansion régionale',
    country: 'Sénégal',
    bio: 'Profil fictif apportant un retour d’expérience sur la croissance en Afrique de l’Ouest.',
  },
]

export const communityFeatures = [
  { title: 'Discussions privées', icon: LockKeyhole },
  { title: 'Groupes thématiques', icon: Network },
  { title: 'Événements à venir', icon: CalendarDays },
  { title: 'Messagerie entre membres', icon: MessageSquare },
  { title: 'Mise en relation', icon: Handshake },
  { title: 'Annuaire privé des membres', icon: Users },
]

export const opportunityCases = [
  {
    label: 'Étude de cas',
    title: 'PME agroalimentaire régionale',
    description:
      "Lecture pédagogique d'une entreprise fictive qui structure sa gouvernance et prépare une levée de capital.",
  },
  {
    label: 'Exemple éducatif',
    title: 'Expansion logistique Sénégal - Côte d’Ivoire',
    description:
      'Scénario d’apprentissage autour du financement de croissance, du risque opérationnel et du suivi de trésorerie.',
  },
  {
    label: 'Analyse pédagogique',
    title: 'Entreprise de services numériques B2B',
    description:
      'Illustration du lien entre récurrence du chiffre d’affaires, qualité client, valorisation et horizon de liquidité.',
  },
  {
    label: 'Scénario d’apprentissage',
    title: 'Club deal immobilier professionnel',
    description:
      'Exemple encadré pour comprendre gouvernance, liquidité, durée du projet et partage des risques.',
  },
]

export const eliteStatuses = [
  { label: 'Membre Elite', description: 'Accès complet NAFA Circle et événements privés.', icon: Gem },
  { label: 'Membre Fondateur', description: 'Reconnaissance dédiée aux 100 premiers membres.', icon: Crown },
  { label: 'Ambassadeur', description: 'Membre référent contribuant au rayonnement régional.', icon: Globe2 },
  { label: 'Expert', description: 'Intervenant validé pour conférences et masterclass.', icon: ShieldCheck },
  { label: 'Invité', description: 'Accès ponctuel sur invitation confirmée.', icon: BadgeCheck },
]

export const eliteDashboardCards = [
  {
    title: 'Événements à venir',
    text: 'Rencontres privées, places disponibles et niveau requis.',
    icon: CalendarDays,
  },
  {
    title: 'Invitations',
    text: 'Demandes reçues, réponses en attente et invitations confirmées.',
    icon: BadgeCheck,
  },
  {
    title: 'Webinaires réservés',
    text: 'Replays privés, sessions à venir et intervenants.',
    icon: Presentation,
  },
  {
    title: 'Communauté',
    text: 'Groupes thématiques, discussions privées et mises en relation.',
    icon: Network,
  },
  {
    title: 'Annuaire membres',
    text: 'Profils, pays, spécialités et centres d’intérêt.',
    icon: Users,
  },
  {
    title: 'Contenus exclusifs',
    text: 'Études de cas, analyses pédagogiques et dossiers Circle.',
    icon: Sparkles,
  },
  {
    title: 'Profil membre',
    text: 'Statut, confidentialité, préférences et participation.',
    icon: LockKeyhole,
  },
]
