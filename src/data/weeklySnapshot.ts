// Point marché affiché sur l'accueil. À mettre à jour à chaque nouvelle
// analyse publiée sur Instagram (mêmes chiffres que le visuel).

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
}

export const weeklySnapshot: WeeklySnapshot = {
  period: 'Mi-semaine BRVM · 7 – 8 décembre 2026',
  asOf: 'Données de clôture du 8 décembre 2026',
  composite: { close: '486,21 pts', change: '−0,5 %', changeLabel: 'depuis vendredi', direction: 'down' },
  brvm30: '236,42 pts',
  ytd: '≈ +40,6 %',
  highlight: { label: 'Fait marquant', value: 'Lundi −0,55 %, mardi +0,07 %' },
  topStock: { label: 'Plus forte hausse du 8 déc.', value: 'SOGB CI +6,05 %' },
  takeaway:
    'Après une forte hausse depuis janvier, le marché marque une pause en début de semaine. Notion de la semaine : la prise de bénéfices, quand des investisseurs vendent une partie de leurs gains, ce qui peut freiner la progression des indices sans changer la tendance de fond.',
  visual: '/instagram/brvm-2026-12-08.png',
}
