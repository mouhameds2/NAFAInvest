import { BadgeCheck, FileText, Handshake, Lightbulb, Presentation, TrendingUp, Users } from 'lucide-react'

// NAFA Elite : la rencontre annuelle à Dakar entre porteurs de projets et investisseurs.
// Quand une édition est confirmée, renseigner eliteEdition (date et lieu) : les pages
// Elite et Conférences l'affichent alors automatiquement.
type EliteEdition = { date: string; place: string }

export const eliteEdition = null as EliteEdition | null

export const eliteEditionLabel = eliteEdition
  ? `${eliteEdition.date} · ${eliteEdition.place}`
  : 'Une fois par an à Dakar. Date de la première édition à venir.'

/** Liens vers le formulaire de contact, prérempli selon le sujet. */
export const ELITE_PROJECT_HREF = '/contact?sujet=rencontre-projet'
export const ELITE_INVESTOR_HREF = '/contact?sujet=rencontre-investisseur'

export const eliteAudiences = [
  {
    title: 'Vous portez un projet',
    text: 'Vous cherchez un financement, un associé ou un partenaire pour lancer ou développer votre activité.',
    points: [
      'Présenter votre projet devant des investisseurs invités',
      'Répondre à leurs questions, puis les rencontrer en privé',
      'Définir ensemble la forme du partenariat',
    ],
    href: ELITE_PROJECT_HREF,
    cta: 'Proposer mon projet',
    icon: Lightbulb,
  },
  {
    title: 'Vous souhaitez investir',
    text: 'Vous investissez en bourse ou ailleurs, à Dakar ou depuis la diaspora, et vous cherchez des projets concrets.',
    points: [
      'Découvrir des projets présélectionnés, présentés de la même façon',
      'Poser vos questions directement aux porteurs de projets',
      'Dire si un projet vous intéresse, et à quelles conditions',
    ],
    href: ELITE_INVESTOR_HREF,
    cta: 'Participer comme investisseur',
    icon: TrendingUp,
  },
]

export const eliteSteps = [
  {
    title: 'Candidature',
    text: 'Porteurs de projets et investisseurs se présentent avec le formulaire. Chaque demande est lue par l’équipe.',
    icon: FileText,
  },
  {
    title: 'Sélection',
    text: 'Les projets retenus préparent une fiche d’une page : activité, besoin, utilisation des fonds, risques.',
    icon: BadgeCheck,
  },
  {
    title: 'Masterclass et présentations',
    text: 'La journée s’ouvre par une masterclass, puis chaque projet est présenté et discuté avec la salle.',
    icon: Presentation,
  },
  {
    title: 'Rendez-vous privés',
    text: 'Les personnes intéressées se rencontrent et discutent librement d’un éventuel partenariat.',
    icon: Handshake,
  },
  {
    title: 'Suivi',
    text: 'Nous prenons des nouvelles des échanges après la rencontre, sans intervenir dans les accords.',
    icon: Users,
  },
]

export const eliteDoes = [
  'Organiser la rencontre et la masterclass',
  'Étudier les candidatures et composer le groupe',
  'Mettre en relation les porteurs de projets et les investisseurs',
]

export const eliteDoesNot = [
  'Recevoir ou garder l’argent des investisseurs',
  'Prendre une commission sur les accords conclus',
  'Recommander un projet ou garantir son résultat',
]
