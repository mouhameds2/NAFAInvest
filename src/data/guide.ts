// Page de vente du guide. Le TEXTE du guide n'est jamais ici : ce dépôt est public.
// Il est lu dans la table guide_chapters, protégée par la base.

export const GUIDE_PRICE_FCFA = 5000

/**
 * Comptes marchands qui reçoivent les paiements. Tant qu'aucun numéro n'est renseigné,
 * la page propose la liste d'attente et rien n'est vendu.
 */
export const GUIDE_PAYMENT_ACCOUNTS: { method: 'wave' | 'orange_money'; label: string; number: string }[] = []

export const guideSalesOpen = GUIDE_PAYMENT_ACCOUNTS.length > 0

export const guideOutline = [
  'Comprendre la BRVM',
  'Actions, obligations et indices',
  'Préparer son budget',
  'Choisir une SGI et ouvrir son compte',
  'Apprendre à analyser une entreprise',
  'Comprendre les cours et le carnet d’ordres',
  'Passer son premier ordre',
  'Suivre son portefeuille pendant 12 mois',
  'Éviter les erreurs et les arnaques',
  'Ton programme de 30 jours',
  'Annexes et journal',
  'Quiz final',
]
