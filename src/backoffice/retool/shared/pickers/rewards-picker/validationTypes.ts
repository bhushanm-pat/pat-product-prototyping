/** Errors for a single reward — flattened per-field. */
export interface RewardErrors {
  gcAmount?: string
  scAmount?: string
  count?: string
  gameCode?: string
  bonusCodePrefix?: string
  betValue?: string
  betLevel?: string
  variantCode?: string
  xpAmount?: string
  offerCode?: string
  discount?: string
  randomRewardTemplateCode?: string
  linkedBrand?: string
  linkedCode?: string
  rewardCode?: string
  bonusCode?: string
  amount?: string
  thirdPartyRewardCode?: string
  gameType?: string
  templateCode?: string
  progressPoints?: string
  progressUnitName?: string
  progressUnitIcon?: string
  packType?: string
  frameId?: string
  avatarId?: string
  /** Errors against individual fallback entries, keyed by fallback index. */
  fallbacks?: Map<number, RewardErrors>
}

/** Errors for the full reward list. */
export interface RewardListErrors {
  /** Top-level blockers (empty, too many random rewards, exclusivity). */
  list?: string
  /** Per-reward errors, keyed by the reward's index in the list. */
  perReward: Map<number, RewardErrors>
}

/** Errors for the bundle wrapper (name plus reward list). */
export interface BundleErrors {
  name?: string
  rewards: RewardListErrors
}

/** Tuning knobs for the reward-list validator. */
export interface RewardListValidationConfig {
  maxRandomRewards: number
  gcMax: number
  scMax: number
  brandName?: string
  gameCreditAllowedBrands?: readonly string[]
  usdAllowedBrands?: readonly string[]
}
