/** Per-level error shape (only populated fields are filled). */
export interface LevelErrors {
  internalName?: string
  displayName?: string
  displayNameShort?: string
  xpRequired?: string
  xpMultiplier?: string
  xpAdvancement?: string
  levelRetentionDays?: string
  colorText?: string
  iconUrlSm?: string
  iconUrlLg?: string
  levelUpIconUrl?: string
  secondaryIconUrl?: string
  levelUpTitle?: string
  frontendBuilderId?: string
  benefits?: BenefitErrors[]
}

/** Per-benefit error shape. */
export interface BenefitErrors {
  label?: string
  type?: string
  value?: string
  iconUrl?: string
}

/** Per-event error shape. */
export interface EventErrors {
  name?: string
  type?: string
  threshold?: string
  xpPerBaseUnit?: string
  currency?: string
}

/** Per-placement error shape. */
export interface PlacementErrors {
  placementTemplateId?: string
  theme?: string
}

/** Per-rtp error shape. Mirrors prod validateLoyaltyRtp rules. */
export interface RtpErrors {
  currency?: string
  minRtp?: string
  maxRtp?: string
  xpModifier?: string
  description?: string
}

/** Per-encouragement error shape. */
export interface EncouragementErrors {
  progressThreshold?: string
  message?: string
}

/** Aggregate errors surface rendered by the editor. */
export interface SystemErrors {
  name?: string
  type?: string
  xpVariantId?: string
  popupReminderIntervalDays?: string
  xpFirstGoal?: string
  xpEveryNextGoal?: string
  detailsUrl?: string
  iconUrlSm?: string
  iconUrlLg?: string
  description?: string
  levelUpToastIconUrl?: string
  levels: {
    list?: string
    rows: LevelErrors[]
  }
  events: {
    list?: string
    rows: EventErrors[]
  }
  placements: {
    list?: string
    rows: PlacementErrors[]
  }
  rtps: {
    list?: string
    rows: RtpErrors[]
  }
  encouragements: {
    list?: string
    rows: EncouragementErrors[]
  }
}
