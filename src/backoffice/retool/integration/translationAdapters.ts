import type { TranslationAdapter } from '@/backoffice/lib/translationAdapter'
import {
  chainOfferFigmaThemes,
  loyaltyXpVariants,
  miniGameThemeDetails,
  offerChainTemplates,
  questlineTemplates,
  randomRewardTemplates,
} from '@/backoffice/data'
import {
  getTranslation as getRandomRewardTranslation,
  getTranslationState as getRandomRewardTranslationState,
  saveTranslation as saveRandomRewardTranslation,
} from '@/backoffice/data/random-rewards/randomRewardTranslationMockData'
import {
  getTranslation as getRandomRewardThemeTranslation,
  getTranslationState as getRandomRewardThemeTranslationState,
  saveTranslation as saveRandomRewardThemeTranslation,
} from '@/backoffice/data/random-rewards/rrThemeTranslationMockData'
import {
  getTranslation as getChainOfferTranslation,
  getTranslationState as getChainOfferTranslationState,
  saveTranslation as saveChainOfferTranslation,
} from '@/backoffice/data/offers/chainOfferTranslationMockData'
import {
  getTranslation as getChainOfferThemeTranslation,
  getTranslationState as getChainOfferThemeTranslationState,
  saveTranslation as saveChainOfferThemeTranslation,
} from '@/backoffice/data/offers/coThemeTranslationMockData'
import {
  getTranslation as getQuestlineTranslation,
  getTranslationState as getQuestlineTranslationState,
  saveTranslation as saveQuestlineTranslation,
} from '@/backoffice/data/questlines/questlineTranslationMockData'
import {
  getTranslation as getLoyaltyVariantTranslation,
  getTranslationState as getLoyaltyVariantTranslationState,
  saveTranslation as saveLoyaltyVariantTranslation,
} from '@/backoffice/data/loyalty/loyaltyVariantTranslationMockData'
import {
  getTranslation as getLoyaltySystemTranslation,
  getTranslationState as getLoyaltySystemTranslationState,
  saveTranslation as saveLoyaltySystemTranslation,
} from '@/backoffice/data/loyalty/loyaltySystemTranslationMockData'
import { figmaThemeCode } from '@/backoffice/retool/integration/mockData/shared'

const entityIdByCode = (rows: readonly { id: number; code: string }[], code: string | null): number | null =>
  rows.find((row) => row.code === code)?.id ?? null

const translationAdapter = (
  entityKey: string,
  getTranslation: TranslationAdapter['getTranslation'],
  saveTranslation: TranslationAdapter['saveTranslation'],
  getTranslationState?: TranslationAdapter['getTranslationState'],
): TranslationAdapter => ({
  entityKey,
  getTranslation,
  getTranslationState,
  saveTranslation,
})

const numericTranslationAdapter = (
  namespace: string,
  id: number | null,
  getTranslation: (id: number, languageId: string) => Record<string, string> | null,
  getTranslationState: (
    id: number,
    languageId: string,
  ) => ReturnType<NonNullable<TranslationAdapter['getTranslationState']>>,
  saveTranslation: (
    id: number,
    languageId: string,
    entries: Record<string, string>,
    action?: Parameters<TranslationAdapter['saveTranslation']>[2],
    translationKey?: string,
  ) => void,
): TranslationAdapter | null => {
  if (id === null) return null
  return translationAdapter(
    `${namespace}:${String(id)}`,
    (languageId) => getTranslation(id, languageId),
    (languageId, entries, action, translationKey) => {
      saveTranslation(id, languageId, entries, action, translationKey)
    },
    (languageId) => getTranslationState(id, languageId),
  )
}

/** Translation adapter for Random Reward template editors. */
export const randomRewardTemplateTranslationAdapter = (code: string | null): TranslationAdapter | null =>
  numericTranslationAdapter(
    'random-reward-template',
    entityIdByCode(randomRewardTemplates, code),
    getRandomRewardTranslation,
    getRandomRewardTranslationState,
    saveRandomRewardTranslation,
  )

/** Translation adapter for Random Reward theme editors. */
export const randomRewardThemeTranslationAdapter = (code: string | null): TranslationAdapter | null =>
  numericTranslationAdapter(
    'random-reward-theme',
    entityIdByCode(miniGameThemeDetails, code),
    getRandomRewardThemeTranslation,
    getRandomRewardThemeTranslationState,
    saveRandomRewardThemeTranslation,
  )

/** Translation adapter for Chain Offer template editors. */
export const chainOfferTemplateTranslationAdapter = (code: string | null): TranslationAdapter | null =>
  numericTranslationAdapter(
    'chain-offer-template',
    entityIdByCode(offerChainTemplates, code),
    getChainOfferTranslation,
    getChainOfferTranslationState,
    saveChainOfferTranslation,
  )

/** Translation adapter for Chain Offer theme editors. */
export const chainOfferThemeTranslationAdapter = (code: string | null): TranslationAdapter | null =>
  numericTranslationAdapter(
    'chain-offer-theme',
    chainOfferFigmaThemes.find((theme) => figmaThemeCode(theme.id) === code)?.id ?? null,
    getChainOfferThemeTranslation,
    getChainOfferThemeTranslationState,
    saveChainOfferThemeTranslation,
  )

/** Translation adapter for Questline template editors. */
export const questlineTranslationAdapter = (code: string | null): TranslationAdapter | null =>
  numericTranslationAdapter(
    'questline-template',
    entityIdByCode(questlineTemplates, code),
    getQuestlineTranslation,
    getQuestlineTranslationState,
    saveQuestlineTranslation,
  )

/** Translation adapter for Loyalty XP variant editors. */
export const loyaltyVariantTranslationAdapter = (code: string | null): TranslationAdapter | null =>
  numericTranslationAdapter(
    'loyalty-xp-variant',
    entityIdByCode(loyaltyXpVariants, code),
    getLoyaltyVariantTranslation,
    getLoyaltyVariantTranslationState,
    saveLoyaltyVariantTranslation,
  )

/** Translation adapter for Loyalty system editors. */
export const loyaltySystemTranslationAdapter = (code: string | null): TranslationAdapter | null => {
  if (code === null) return null
  return translationAdapter(
    `loyalty-system:${code}`,
    (languageId) => getLoyaltySystemTranslation(code, languageId),
    (languageId, entries, action, translationKey) => {
      saveLoyaltySystemTranslation(code, languageId, entries, action, translationKey)
    },
    (languageId) => getLoyaltySystemTranslationState(code, languageId),
  )
}
