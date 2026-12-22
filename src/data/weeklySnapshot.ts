// Analyses BRVM publiées sur Instagram, reprises sur l'accueil et la page Analyses.
// - Pour en publier une : ajouter une fiche dans brvmAnalyses.json. La plus
//   récente (champ « date », dernière séance couverte) est affichée d'office.
// - Le visuel attendu est public/instagram/brvm-<date>.png.
// - Les chiffres du point marché viennent des clôtures enregistrées chaque soir ;
//   ceux des fiches ne servent que si aucune clôture n'est disponible.

import entries from './brvmAnalyses.json'

export const INSTAGRAM_URL = 'https://www.instagram.com/nafa_invest1/'
export const INSTAGRAM_HANDLE = '@nafa_invest1'

export type BrvmAnalysis = {
  /** Dernière séance couverte, au format AAAA-MM-JJ. */
  date: string
  title: string
  period: string
  close: string
  /** Variation signée, par exemple « −1,3 % ». */
  change: string
  changeLabel: string
  brvm30: string
  ytd: string
  highlight: string
  topStock: string
  notion: string
  takeaway: string
}

/** Toutes les analyses, la plus récente en premier. */
export const brvmAnalyses: BrvmAnalysis[] = [...(entries as BrvmAnalysis[])].sort((a, b) =>
  b.date.localeCompare(a.date),
)

export const latestAnalysis = brvmAnalyses[0]

export const analysisVisual = (analysis: BrvmAnalysis) => `/instagram/brvm-${analysis.date}.png`

export const analysisDate = (analysis: BrvmAnalysis) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(`${analysis.date}T12:00:00`),
  )

export const changeDirection = (change: string): 'up' | 'down' | 'flat' =>
  /^[−-]/.test(change) ? 'down' : change.startsWith('+') ? 'up' : 'flat'
