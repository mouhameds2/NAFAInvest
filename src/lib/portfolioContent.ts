import {
  portfolioDetailsSlug,
  portfolioZonesSlug,
  type PortfolioDetails,
  type PortfolioWatch,
} from '../data/portfolios'
import type { PremiumContentState } from './premiumContent'

export type PortfolioContent = {
  details?: PortfolioDetails
  watch?: PortfolioWatch
  contentState?: Exclude<PremiumContentState<unknown>, { status: 'ready' }>
}

const isDetails = (value: unknown): value is PortfolioDetails =>
  typeof value === 'object' &&
  value !== null &&
  Array.isArray((value as PortfolioDetails).allocation) &&
  (value as PortfolioDetails).allocation.every((line) => typeof line === 'object' && 'weight' in line)

const isWatch = (value: unknown): value is PortfolioWatch =>
  typeof value === 'object' && value !== null && 'keyIdea' in value

/** Extrait le détail et les points d'attention d'un portefeuille du lot chargé depuis `premium_content`. */
export function getPortfolioContent(
  group: PremiumContentState<Record<string, unknown>>,
  index: number,
): PortfolioContent {
  if (group.status !== 'ready') {
    return { contentState: group }
  }
  const rawDetails = group.data[portfolioDetailsSlug(index)]
  const rawWatch = group.data[portfolioZonesSlug(index)]
  const details = isDetails(rawDetails) ? rawDetails : undefined
  const watch = isWatch(rawWatch) ? rawWatch : undefined
  return {
    details,
    watch,
    contentState: details ? undefined : { status: 'locked' },
  }
}
