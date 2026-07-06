/**
 * Backoffice Pages Index
 *
 * Retool list -> editor hosts are the canonical BO surface for random
 * rewards, chain offers, questlines, loyalty, collectibles, gamification,
 * and reward templates. Do not export the old bespoke gaming pages from
 * this barrel; `BOContentRouter` wires those categories through
 * `@/backoffice/retool/integration/RetoolFeatureHosts`.
 */

export { BOContentRouter } from './BOContentRouter'
export { InstantOffersPage } from './instant-offers/InstantOffersPage'
export { JackpotsPage } from './jackpots/JackpotsPage'
export { LotteriesPage } from './lotteries'
export { TournamentsPage } from './tournaments/TournamentsPage'
