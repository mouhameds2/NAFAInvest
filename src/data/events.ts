export type EventFormat = 'En ligne' | 'Présentiel' | 'Hybride'

export type Event = {
  title: string
  date: string
  location: string
  format: EventFormat
  price: string
}

// N'ajouter ici que des événements confirmés (date et lieu réservés), et les retirer
// une fois passés. Liste vide : la page Conférences indique qu'aucune date n'est ouverte.
export const events: Event[] = []
