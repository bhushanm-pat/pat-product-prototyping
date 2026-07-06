import { getLoyaltySystemDetail, loyaltySystems, loyaltyXpVariants, type LoyaltySystem } from '@/backoffice/data'

const normalizeLoyaltyType = (type: LoyaltySystem['type']): string =>
  type.toLowerCase().replace('time_boxed', 'time_boxed')

/** Loyalty rows for Retool custom component lists. */
export const loyaltyRows = () => ({
  xpVariants: loyaltyXpVariants.map((variant) => ({
    ...variant,
    xpExpirationDays: variant.xpExpirationDays ?? 0,
    tags: variant.active ? ['loyalty'] : ['archived'],
    createdAt: '2024-08-01T00:00:00Z',
    modifiedAt: '2025-01-01T00:00:00Z',
  })),
  systems: loyaltySystems.map((system) => ({
    ...system,
    type: normalizeLoyaltyType(system.type),
    xpExpirationDays: null,
    tags: system.testOnly ? ['test'] : ['loyalty'],
    createdAt: '2024-08-01T00:00:00Z',
    modifiedAt: '2025-01-01T00:00:00Z',
  })),
})

/** Loaded XP variant editor payload by target code. */
export const loadedXpVariant = (code: string | null): Record<string, unknown> => {
  const variant = loyaltyXpVariants.find((row) => row.code === code)
  if (variant === undefined) return {}
  return { ...variant, tags: variant.active ? ['loyalty'] : ['archived'] }
}

/** Loaded Loyalty system editor payload by target code. */
export const loadedLoyaltySystem = (code: string | null): Record<string, unknown> => {
  const detail = code === null ? undefined : getLoyaltySystemDetail(code)
  if (detail === undefined) return {}
  return {
    ...detail,
    type: normalizeLoyaltyType(detail.type),
    xpExpirationDays: null,
    tags: detail.testOnly ? ['test'] : ['loyalty'],
    levels: detail.levels.map((level, index) => ({
      ...level,
      id: typeof level.id === 'number' ? level.id : null,
      translationKey: typeof level.id === 'string' ? level.id : String(level.id),
      rank: index + 1,
      scope: 'public',
      private: false,
      type: `${normalizeLoyaltyType(detail.type)}_level`,
      subLevel: false,
      displayName: level.displayName ?? level.internalName,
      displayNameShort: level.displayNameShort ?? null,
      hasReward: null,
      xpAdvancement: level.xpAdvancement ?? null,
      levelRetentionDays: level.levelRetentionDays ?? null,
      levelUpIconUrl: level.levelUpIconUrl ?? null,
      levelUpTitle: level.levelUpTitle ?? null,
      secondaryIconUrl: level.secondaryIconUrl ?? null,
      colorText: null,
      frontendBuilderId: null,
      benefits: [],
    })),
    events: detail.events.map((event) => ({
      ...event,
      threshold: event.threshold ?? 0,
    })),
    placements: detail.placements.map((placement) => ({
      placementTemplateId: Number(placement.placementTemplateId),
      theme: placement.theme,
    })),
    progressEncouragements: (detail.progressEncouragements ?? []).map((row) => ({
      translationKey: row.code,
      progressThreshold: row.progressThreshold,
      message: row.message,
    })),
  }
}
