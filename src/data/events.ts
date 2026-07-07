export type EventFormat = 'En ligne' | 'Présentiel' | 'Hybride'

export type Event = {
  title: string
  date: string
  location: string
  format: EventFormat
  price: string
}

export const events: Event[] = [
  {
    title: 'Webinaire : démarrer sur la BRVM avec méthode',
    date: '18 juillet 2026',
    location: 'En ligne',
    format: 'En ligne',
    price: 'Gratuit',
  },
  {
    title: 'Masterclass : lire une fiche valeur en 60 minutes',
    date: '25 juillet 2026',
    location: 'En ligne',
    format: 'En ligne',
    price: '7 500 FCFA',
  },
  {
    title: 'Rencontre NAFA Invest Dakar',
    date: '8 août 2026',
    location: 'Dakar, Sénégal',
    format: 'Présentiel',
    price: '15 000 FCFA',
  },
  {
    title: 'Formation entreprise : culture financière UEMOA',
    date: '21 août 2026',
    location: 'Dakar ou intra-entreprise',
    format: 'Hybride',
    price: 'Sur devis',
  },
  {
    title: 'Atelier : construire son plan d’investissement',
    date: '5 septembre 2026',
    location: 'En ligne',
    format: 'En ligne',
    price: '10 000 FCFA',
  },
]
