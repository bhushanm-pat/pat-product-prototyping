import type { DetailView, FigmaImages, Milestone, PlacementConfig, Quest, QuestlineTemplate } from './types'

/** Default detail view for a brand-new template. */
export const EMPTY_DETAIL_VIEW: DetailView = {
  type: 'SIMPLE_QUEST_POPUP',
  theme: null,
  listHeaderImageUrl: '',
  listHeaderImageUrlUserLost: null,
  completedHeaderUrl: null,
  linkBackToSelectedQuestlineTemplateCode: null,
  figmaJsonConfig: null,
  figmaImages: null,
}

/** Empty figma block - defaults populated when type flips to FIGMA_SIMPLE_LIST. */
export const EMPTY_FIGMA_IMAGES: FigmaImages = {
  backgroundImage: null,
  headerImages: { active: null, success: null, fail: null },
  rewardsImages: { active: null, fail: null, claimed: null, unclaimed: null },
  questImages: [],
}

/** Blank placement row used when a catalog placement is toggled on. */
export const EMPTY_PLACEMENT: PlacementConfig = {
  id: null,
  placementTemplateId: 0,
  type: 'HOME_ICON',
  theme: 'default',
  url1: '',
  url2: null,
}

/** Empty quest - PLAY default (matches prod add-quest behaviour). */
export const EMPTY_QUEST: Quest = {
  id: null,
  translationKey: null,
  name: '',
  displayName: '',
  displayDescription: null,
  progressEvent: 'PLAY',
  unitsToCompletion: 1,
  currencyFilter: null,
  minWager: null,
  suppliers: [],
  gameCodes: [],
  gameTypes: [],
  ranking: 0,
  actionUrl: null,
  rewardIconUrl: null,
  rewardCodes: [],
  randomRewardCodes: [],
  xpVariantCode: null,
  minAmount: null,
  purchaseCurrency: null,
  purchaseOfferTemplateCode: null,
  countryPurchaseThresholds: [],
  minEntryFee: null,
  maxRank: null,
  actionTargets: [],
  draftRewards: [],
}

/** Empty milestone - defaults to 100%. */
export const EMPTY_MILESTONE: Milestone = {
  id: null,
  progressRequiredPercentage: 100,
  rewardIconUrl: '',
  rewardCodes: [],
  randomRewardCodes: [],
  draftRewards: [],
}

/** Empty top-level template for "new" mode. */
export const EMPTY_TEMPLATE: QuestlineTemplate = {
  templateId: null,
  templateCode: null,
  name: '',
  displayName: '',
  displayDescription: null,
  displayDescriptionShort: null,
  displayTagline: null,
  displayNameShort: '',
  active: false,
  test: false,
  timeLimited: false,
  availableFrom: null,
  availableTo: null,
  minutesToStart: 60,
  minutesToComplete: 60,
  minutesToClaimRewards: 60,
  questlineType: 'SIMPLE_QUEST',
  startTrigger: 'ASSIGNED',
  progressDisplayMode: 'PERCENTAGE',
  optInRequired: false,
  termUrl: null,
  initialUnlockedCount: null,
  tags: [],
  version: 1,
  detailView: EMPTY_DETAIL_VIEW,
  placements: [],
  quests: [{ ...EMPTY_QUEST, ranking: 0 }],
  milestones: [],
}
