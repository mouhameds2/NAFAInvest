// Point marché de l'accueil.
// - Les chiffres (indices, variation, depuis janvier, plus forte hausse) sont
//   calculés automatiquement à partir des clôtures enregistrées chaque soir.
// - Cette fiche ne garde que la partie éditoriale : l'extrait de la dernière
//   analyse publiée sur Instagram et son visuel. Les chiffres ci-dessous ne
//   servent que si aucune clôture n'est disponible.

export const INSTAGRAM_URL = 'https://www.instagram.com/nafa_invest1/'
export const INSTAGRAM_HANDLE = '@nafa_invest1'

export type WeeklySnapshot = {
  /** Libellé de la période couverte. */
  period: string
  /** Date des données, affichée sous le widget. */
  asOf: string
  composite: { close: string; change: string; changeLabel: string; direction: 'up' | 'down' | 'flat' }
  brvm30: string
  ytd: string
  highlight: { label: string; value: string }
  topStock: { label: string; value: string }
  /** Extrait de l'analyse, en une ou deux phrases. */
  takeaway: string
  /** Visuel Instagram correspondant, dans public/. */
  visual: string
  /** Date de l'analyse Instagram (affichée avec l'extrait). */
  analysisDate: string
}

export const weeklySnapshot: WeeklySnapshot = {
  period: 'Semaine BRVM · 7 – 11 décembre 2026',
  asOf: 'Données de clôture du vendredi 11 décembre 2026',
  composite: { close: '483,06 pts', change: '−1,1 %', changeLabel: 'sur la semaine', direction: 'down' },
  brvm30: '234,31 pts',
  ytd: '+39,7 %',
  highlight: { label: 'Fait marquant', value: '3 obligations du Burkina Faso cotées le 15/12' },
  topStock: { label: 'Plus forte hausse du 11 déc.', value: 'SERVAIR ABIDJAN +7,3 %' },
  takeaway:
    'Semaine en légère baisse (−1,1 %), mais le marché reste en hausse de près de 40 % depuis janvier. À suivre : trois obligations du Burkina Faso font leur entrée à la cote le 15 décembre. Notion de la semaine : la performance « depuis janvier », qui compare le niveau de l’indice à sa clôture du 31 décembre précédent.',
  visual: '/instagram/brvm-2026-12-11.png',
  analysisDate: '11 décembre 2026',
}
