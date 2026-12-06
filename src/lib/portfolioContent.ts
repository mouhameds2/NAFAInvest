import {
  portfolioDetailsSlug,
  portfolioZonesSlug,
  type PortfolioDetails,
  type PortfolioZones,
} from '../data/portfolios'
import type { PremiumContentState } from './premiumContent'

type PortfolioContent = {
  details?: PortfolioDetails
  zones?: PortfolioZones
  contentState?: Exclude<PremiumContentState<unknown>, { status: 'ready' }>
}

/** Extrait le détail et les zones d'un portefeuille du lot chargé depuis `premium_content`. */
export function getPortfolioContent(
  group: PremiumContentState<Record<string, unknown>>,
  index: number,
): PortfolioContent {
  if (group.status !== 'ready') {
    return { contentState: group }
  }

  const details = group.data[portfolioDetailsSlug(index)] as PortfolioDetails | undefined
  const zones = group.data[portfolioZonesSlug(index)] as PortfolioZones | undefined

  return {
    details,
    zones,
    contentState: details ? undefined : { status: 'locked' },
  }
}
