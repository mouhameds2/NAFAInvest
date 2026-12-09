// Section « Qui est derrière NAFA Invest » de l'accueil.
// Pour ajouter une photo : la placer dans public/ (ex. public/fondateur.jpg)
// et renseigner photo: '/fondateur.jpg'. Sans photo, l'initiale est affichée.

export type Founder = {
  name: string
  role: string
  photo?: string
  bio: string[]
  commitments: string[]
}

export const founder: Founder = {
  name: 'Mouhamed',
  role: 'Fondateur de NAFA Invest',
  bio: [
    'Développeur d’applications et investisseur particulier, j’ai créé NAFA Invest pour rendre les marchés financiers d’Afrique de l’Ouest plus faciles à comprendre.',
    'L’information sur la BRVM existe, mais elle reste dispersée et souvent technique. Mon objectif : l’expliquer simplement, chaque semaine, aux débutants comme à la diaspora, avec une méthode claire et des risques toujours affichés.',
  ],
  commitments: [
    'Expliquer avant de proposer',
    'Ne jamais promettre de rendement',
    'Afficher les risques et les sources',
    'Ne vendre aucun produit financier',
  ],
}
