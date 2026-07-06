/**
 * Offer Presets
 *
 * Default configurations for auto-initializing the offer registry.
 * These are created on first load to provide a realistic starting state.
 */

import type { ChainOfferConfig } from '@/app/chainoffer-simulator/types'
import type { QuestlineConfig } from '@/app/questline-simulator/types'

// =============================================================================
// PRESET IDS
// =============================================================================

export const PRESET_IDS = {
  simpleQuest: 'preset-simple-quest',
  questline: 'preset-questline',
  sequentialSlimQuest: 'preset-sequential-slim-quest',
  figmaQuest: 'preset-figma-quest',
  chainOffer: 'preset-chain-offer',
  figmaChainOffer: 'preset-figma-chain-offer',
  figmaChainOfferJackpota: 'preset-figma-chain-offer-jackpota',
} as const

// =============================================================================
// SIMPLE QUEST (1 quest, normal style)
// =============================================================================

export const SIMPLE_QUEST_CONFIG: QuestlineConfig = {
  visualStyle: 'normal',
  durationMinutes: 1440, // 24 hours - longer for testing
  claimWindowMinutes: 5, // 5 minutes claim window
  displayName: 'Daily Spin Challenge',
  displayDescription: 'Complete the challenge to earn exclusive rewards and bonuses!',
  displayTagline: 'QUEST',
  quests: [
    {
      progressEvent: 'PLAY',
      target: 10,
      rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false },
    },
  ],
  bonusReward: { gc: true, sc: true, freeSpins: true, collectiblePack: false },
}

// =============================================================================
// QUESTLINE (6 quests, normal style)
// =============================================================================

export const QUESTLINE_CONFIG: QuestlineConfig = {
  visualStyle: 'normal',
  durationMinutes: 1440, // 24 hours - longer for testing
  claimWindowMinutes: 5, // 5 minutes claim window
  displayName: 'Weekend Warriors',
  displayDescription: 'Embark on an epic journey through multiple challenges for massive rewards!',
  displayTagline: 'QUESTLINE',
  quests: [
    {
      progressEvent: 'PLAY',
      target: 5,
      rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
    },
    {
      progressEvent: 'WAGER',
      target: 50,
      rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
    },
    {
      progressEvent: 'WIN',
      target: 25,
      rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false },
    },
    {
      progressEvent: 'PLAY',
      target: 10,
      rewards: { gc: false, sc: false, freeSpins: true, collectiblePack: false },
    },
    {
      progressEvent: 'WAGER',
      target: 100,
      rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
    },
    {
      progressEvent: 'WIN',
      target: 50,
      rewards: { gc: true, sc: true, freeSpins: true, collectiblePack: false },
    },
  ],
  bonusReward: { gc: true, sc: true, freeSpins: true, collectiblePack: false },
}

// =============================================================================
// SEQUENTIAL SLIM QUESTLINE (compact sequential style)
// =============================================================================

export const SEQUENTIAL_SLIM_QUEST_CONFIG: QuestlineConfig = {
  visualStyle: 'sequential_slim',
  durationMinutes: 1440,
  claimWindowMinutes: 5,
  displayName: 'Superstar Quest Trail',
  displayDescription: 'Complete each unlocked step to collect compact quest rewards.',
  displayTagline: 'SLIM QUEST',
  initialUnlockedCount: 1,
  headerImageUrl: '/assets/images/questlines/header.webp',
  completedHeaderUrl: '/assets/images/home-features/icon-superstar-quest.webp',
  listHeaderImageUrlUserLost: '/assets/images/home-features/icon-welcome-quest2.webp',
  linkBackToSelectedQuestlineTemplateCode: PRESET_IDS.questline,
  termsUrl: 'https://example.com/questline-terms',
  quests: [
    {
      progressEvent: 'PLAY',
      target: 5,
      rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
    },
    {
      progressEvent: 'WAGER',
      target: 25,
      rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
    },
    {
      progressEvent: 'WIN',
      target: 15,
      rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false },
    },
    {
      progressEvent: 'PLAY',
      target: 12,
      rewards: { gc: true, sc: false, freeSpins: true, collectiblePack: false },
    },
  ],
  bonusReward: { gc: true, sc: true, freeSpins: true, collectiblePack: false },
}

// =============================================================================
// FIGMA QUEST (4 quests, figma style)
// =============================================================================

export const FIGMA_QUEST_CONFIG: QuestlineConfig = {
  visualStyle: 'figma',
  durationMinutes: 1440, // 24 hours - longer for testing
  claimWindowMinutes: 5, // 5 minutes claim window
  displayName: 'Golden Path',
  displayDescription: 'Follow the golden path to unlock legendary treasures!',
  displayTagline: 'SPECIAL',
  quests: [
    {
      progressEvent: 'PLAY',
      target: 5,
      rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false },
    },
    {
      progressEvent: 'WAGER',
      target: 30,
      rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
    },
    {
      progressEvent: 'WIN',
      target: 20,
      rewards: { gc: true, sc: false, freeSpins: true, collectiblePack: false },
    },
    {
      progressEvent: 'PLAY',
      target: 15,
      rewards: { gc: true, sc: true, freeSpins: true, collectiblePack: false },
    },
  ],
  bonusReward: { gc: true, sc: true, freeSpins: true, collectiblePack: false },
}

// =============================================================================
// CHAIN OFFER (3 items)
// =============================================================================

export const CHAIN_OFFER_CONFIG: ChainOfferConfig = {
  offerType: 'CHAIN_OFFER',
  durationMinutes: 60,
  displayName: 'Lucky Chain',
  displayDescription: 'Unlock exclusive deals one step at a time!',
  displayTagline: 'CHAIN OFFERS',
  items: [
    {
      type: 'FREE',
      rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false },
    },
    {
      type: 'PURCHASE',
      price: 4.99,
      rewards: { gc: true, sc: true, freeSpins: true, collectiblePack: false },
    },
    {
      type: 'PURCHASE',
      price: 9.99,
      rewards: { gc: true, sc: true, freeSpins: true, collectiblePack: false },
    },
  ],
}

// =============================================================================
// FIGMA CHAIN OFFER — CLASSIC THEME (2 items)
// =============================================================================

export const FIGMA_CHAIN_OFFER_CLASSIC_CONFIG: ChainOfferConfig = {
  offerType: 'CHAIN_OFFER',
  visualStyle: 'figma',
  durationMinutes: 60,
  displayName: 'Figma Chain Offer (Classic)',
  displayDescription: 'Themed chain offer with classic Figma styling!',
  displayTagline: 'FIGMA CHAIN',
  items: [
    {
      type: 'FREE',
      rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false },
    },
    {
      type: 'PURCHASE',
      price: 4.99,
      rewards: { gc: true, sc: true, freeSpins: true, collectiblePack: false },
    },
  ],
}

// =============================================================================
// FIGMA CHAIN OFFER — JACKPOTA CLASSIC THEME (3 items)
// =============================================================================

export const FIGMA_CHAIN_OFFER_CLASSIC_JACKPOTA_CONFIG: ChainOfferConfig = {
  ...FIGMA_CHAIN_OFFER_CLASSIC_CONFIG,
  items: [
    ...FIGMA_CHAIN_OFFER_CLASSIC_CONFIG.items,
    {
      type: 'PURCHASE',
      price: 9.99,
      rewards: { gc: true, sc: true, freeSpins: true, collectiblePack: false },
    },
  ],
}

// =============================================================================
// FIGMA CHAIN OFFER — DYNAMIC THEME (3 items)
// =============================================================================

export const FIGMA_CHAIN_OFFER_CONFIG: ChainOfferConfig = {
  offerType: 'CHAIN_OFFER',
  visualStyle: 'figma-dynamic',
  durationMinutes: 60,
  displayName: 'Figma Chain Offer',
  displayDescription: 'Themed chain offer with custom Figma styling!',
  displayTagline: 'FIGMA CHAIN',
  items: [
    {
      type: 'FREE',
      rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false },
    },
    {
      type: 'PURCHASE',
      price: 4.99,
      rewards: { gc: true, sc: true, freeSpins: true, collectiblePack: false },
    },
    {
      type: 'PURCHASE',
      price: 9.99,
      rewards: { gc: true, sc: true, freeSpins: true, collectiblePack: false },
    },
  ],
}

// =============================================================================
// ALL PRESETS
// =============================================================================

export interface OfferPreset {
  id: string
  type: 'chainOffer' | 'questline'
  config: ChainOfferConfig | QuestlineConfig
}

export const ALL_PRESETS: OfferPreset[] = [
  { id: PRESET_IDS.simpleQuest, type: 'questline', config: SIMPLE_QUEST_CONFIG },
  { id: PRESET_IDS.questline, type: 'questline', config: QUESTLINE_CONFIG },
  { id: PRESET_IDS.sequentialSlimQuest, type: 'questline', config: SEQUENTIAL_SLIM_QUEST_CONFIG },
  { id: PRESET_IDS.figmaQuest, type: 'questline', config: FIGMA_QUEST_CONFIG },
  { id: PRESET_IDS.chainOffer, type: 'chainOffer', config: CHAIN_OFFER_CONFIG },
  { id: PRESET_IDS.figmaChainOffer, type: 'chainOffer', config: FIGMA_CHAIN_OFFER_CONFIG },
  { id: PRESET_IDS.figmaChainOfferJackpota, type: 'chainOffer', config: FIGMA_CHAIN_OFFER_CLASSIC_JACKPOTA_CONFIG },
]
