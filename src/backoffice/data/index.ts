/**
 * Backoffice Data Module
 * Exports types and mock data for Gaming Features, Account, and Payment categories
 */

// Types
export * from './types'
export * from './account/accountTypes'
export * from './games/lotteryTypes'
export * from './account/paymentTypes'
export * from './offers/instantOfferTypes'
export * from './gamification/gamificationSuiteTypes'
export {
  cardCollectionRows,
  cardPackCodeOptions,
  cardPackRows,
  createEmptyCardCollectionSet,
  loadedCardCollection,
  loadedCardPack,
  EMPTY_CARD_COLLECTION,
  EMPTY_CARD_PACK,
  type CardCollectionRow,
  type CardPackRow,
} from './collectibles/cardCollectionMockData'
export {
  albumFactsForPromo,
  albumPromoRows,
  loadedAlbumPromo,
  EMPTY_ALBUM_PROMO,
  type AlbumPromoRow,
} from './collectibles/albumPromoMockData'

// Mock Data - Random Rewards
export {
  randomRewardTemplates,
  randomRewardInstances,
  randomRewardPrizeTables,
  randomRewardPrizeTableDetails,
  getPrizeTableDetail,
  createEmptyPrizeItem,
  getRandomRewardTemplate,
} from './random-rewards/randomRewardMockData'

// Mock Data - Mini Games
export {
  miniGameTypes,
  miniGameThemes,
  miniGameThemeDetails,
  placementTypes,
  getThemesForMiniGameType,
  getThemeDetailsForMiniGameType,
  getThemeDetailByFeatureKey,
} from './games/miniGameMockData'

// Mock Data - Chain Offers
export {
  offerChainTemplates,
  offerChainInstances,
  chainOfferMapTypes,
  chainOfferThemes,
  chainOfferPlacementTypes,
  chainOfferTemplateDetails,
  getChainOfferTemplateDetail,
  createEmptyMapItem,
} from './offers/offerChainMockData'

// Mock Data - Quest Lines
export { questlineTemplates, questlineInstances } from './questlines/questlineMockData'
export {
  questlineTemplateDetails,
  getQuestlineTemplateDetail,
  createEmptyQuest,
  createEmptyMilestone,
} from './questlines/questlineTemplateDetailsMockData'

// Shared Translation Types
export { LANGUAGES } from './loyalty/translationShared'
export type { Language, TranslationEntry } from './loyalty/translationShared'

// Mock Data - Questline Translations
export { flattenQuestlineForTranslation } from './questlines/questlineTranslationMockData'
export {
  getTranslation as getQuestlineTranslation,
  saveTranslation as saveQuestlineTranslation,
} from './questlines/questlineTranslationMockData'

// Mock Data - Chain Offer Translations
export { flattenChainOfferForTranslation } from './offers/chainOfferTranslationMockData'

// Mock Data - Random Reward Translations
export { flattenRandomRewardForTranslation } from './random-rewards/randomRewardTranslationMockData'

// Mock Data - RR Theme Translations
export { flattenRRThemeForTranslation } from './random-rewards/rrThemeTranslationMockData'

// Mock Data - CO Theme Translations
export { flattenCoThemeForTranslation, autoFillCoThemeFromBaseUrl } from './offers/coThemeTranslationMockData'

// Mock Data - Loyalty Variant Translations
export { flattenLoyaltyVariantForTranslation } from './loyalty/loyaltyVariantTranslationMockData'

// Mock Data - Loyalty System Translations
export { flattenLoyaltySystemForTranslation } from './loyalty/loyaltySystemTranslationMockData'

// Mock Data - Loyalty
export {
  loyaltyXpVariants,
  loyaltySystems,
  loyaltySystemPlacements,
  loyaltySystemDetails,
  getLoyaltySystemDetail,
  createEmptyLevel,
  createEmptyEvent,
} from './loyalty/loyaltyMockData'

// Mock Data - Jackpots
export {
  jackpotPreferences,
  jackpotTiers,
  getJackpotPreferenceDetail,
  getTiersForPreference,
  createEmptyTier,
} from './games/jackpotMockData'

// Mock Data - Reward Templates
export { rewardTemplates } from './loyalty/rewardTemplateMockData'

// Mock Data - Lotteries (Templates)
export { lotteries, getDrawsForLottery, isLotteryLocked, lotteryTemplates } from './games/lotteryTemplateMockData'

// Mock Data - Lotteries (Draws)
export {
  lotteryDraws,
  calculateDrawIndex,
  getNextDraw,
  isNextDraw,
  isPrizeTableEditable,
} from './games/lotteryDrawMockData'

// Mock Data - Lotteries (Prizes)
export {
  lotteryPrizeBuckets,
  getPrizeBucketsForDraw,
  formatReward,
  formatRewards,
  calculatePrizeSummary,
} from './games/lotteryPrizeMockData'

// Mock Data - Lotteries (Participants)
export { lotteryParticipations, getParticipationsForDraw } from './games/lotteryParticipantMockData'

// Mock Data - Lotteries (Players)
export { lotteryPlayers, participantLotteryAssignments, participantDrawData } from './games/lotteryPlayerMockData'

// Mock Data - Lotteries (Themes)
export { lotteryThemes } from './games/lotteryThemeMockData'

// Mock Data - Chain Offer Figma Themes
export { chainOfferFigmaThemes, getChainOfferFigmaTheme } from './offers/chainOfferThemeMockData'
export type { ChainOfferFigmaTheme, ChainOfferThemeOffer } from './offers/chainOfferThemeTypes'

// Mock Data - Lotteries (Selectors)
export { mockGames, mockSuppliers, mockGameTypes } from './games/lotterySelectorMockData'

// Mock Data - Account Category (Profile)
export {
  mockAccountProfile,
  mockKYCOverview,
  mockKYCDocuments,
  mockSoftKYCEntries,
  mockFreeSpins,
  mockRestrictions,
  mockRestrictionsHistory,
  mockLoyaltyStatus,
  mockLoyaltyHistory,
  mockSessions,
  mockGamingActivity,
} from './account/accountProfileMockData'

// Mock Data - Account Category (Wallet)
export {
  mockWalletBalances,
  mockWalletTransactions,
  mockWalletRedemptions,
  mockWalletPurchases,
  mockAccountChainOffers,
  mockAccountQuestLines,
  mockAccountRandomRewards,
  mockAccountData,
} from './account/accountWalletMockData'

// Mock Data - Instant Offers
export {
  instantOfferCampaigns,
  instantOfferTemplateOptions,
  getInstantOfferCampaign,
} from './offers/instantOfferMockData'

// Mock Data - Gamification Suite
export {
  gamificationAchievementRows,
  gamificationIdentityRows,
  gamificationAudioRows,
  gamificationCollectionRows,
  gamificationRowsByView,
} from './gamification/gamificationSuiteMockData'

// Mock Data - Offer Templates
export { MOCK_OFFER_TEMPLATES, MOCK_OFFER_TRIGGERS, getOfferTemplates } from './offers/offerTemplateMockData'

// Mock Data - Providers
export {
  MOCK_PROVIDERS,
  MOCK_VOLUME_ALLOCATIONS,
  MOCK_ROUTING_ERRORS,
  MOCK_ROUTING_RULES,
  MOCK_RESCUE_PROVIDERS,
  MOCK_ERROR_MAPPINGS,
  MOCK_PROVIDER_SECRETS,
  getProviders,
} from './games/providerMockData'

// Mock Data - Purchase Orders
export { MOCK_PURCHASE_ORDERS } from './offers/purchaseOrderMockData'

// Mock Data - Redemption
export { MOCK_REDEMPTION_REQUESTS, MOCK_REDEMPTION_LOG, getRedemptionRequests } from './offers/redemptionMockData'

// Mock Data - Transactions, Security, Deposits, Events
export {
  MOCK_TRANSACTION_LIMITS,
  MOCK_REDEEM_POLICIES,
  MOCK_CURRENCY_RATES,
  MOCK_DYNAMIC_3DS_CHECKS,
  MOCK_BLACKLIST_ENTRIES,
  MOCK_DEPOSIT_BONUSES,
  MOCK_BACKOFFICE_EVENTS,
  getBlacklistEntries,
  getBackofficeEvents,
} from './offers/transactionMockData'
