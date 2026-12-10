export type MediaType = 'Vidéo' | 'Podcast'

export type MediaItem = {
  title: string
  duration: string
  category: string
  type: MediaType
  accent: 'ink' | 'gold' | 'sage' | 'graphite'
}

export const mediaItems: MediaItem[] = [
  {
    title: 'Comprendre une action BRVM en 10 minutes',
    duration: '10 min',
    category: 'Capsule débutant',
    type: 'Vidéo',
    accent: 'gold',
  },
  {
    title: 'Analyse hebdomadaire : les points à surveiller',
    duration: '18 min',
    category: 'Analyse marché',
    type: 'Vidéo',
    accent: 'ink',
  },
  {
    title: 'Interview : investir depuis la diaspora',
    duration: '32 min',
    category: 'Interview',
    type: 'Podcast',
    accent: 'sage',
  },
  {
    title: 'Dividendes : rendement réel et pièges fréquents',
    duration: '14 min',
    category: 'Pédagogie',
    type: 'Vidéo',
    accent: 'graphite',
  },
  {
    title: 'Obligations UEMOA : coupon, maturité et risque',
    duration: '22 min',
    category: 'Podcast court',
    type: 'Podcast',
    accent: 'gold',
  },
  {
    title: 'Portefeuille modèle : logique d’allocation',
    duration: '16 min',
    category: 'Portefeuilles',
    type: 'Vidéo',
    accent: 'ink',
  },
]
