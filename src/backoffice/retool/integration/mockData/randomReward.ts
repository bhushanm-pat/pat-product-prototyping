import {
  getPrizeTableDetail,
  miniGameThemeDetails,
  placementTypes,
  randomRewardInstances,
  randomRewardPrizeTables,
  randomRewardTemplates,
} from '@/backoffice/data'
import {
  idFromCode,
  msFromHours,
  placementIdsFromCodes,
  rewardDetailsToDrafts,
} from '@/backoffice/retool/integration/mockData/shared'

/** Random Reward rows for Retool custom component lists. */
export const randomRewardRows = () => ({
  templates: randomRewardTemplates.map((template) => ({
    ...template,
    brandId: 1,
    brandMiniGameTypeId: template.miniGameTypeId,
    miniGameTypeName: template.miniGameType,
    expirationDurationMs: msFromHours(template.expiresAfterHours),
    placementTypeIds: placementIdsFromCodes(template.placementTypes, placementTypes),
    tags: template.test ? ['test'] : ['welcome'],
  })),
  instances: randomRewardInstances.map((instance) => ({
    ...instance,
    templateCode: instance.templateCode,
    templateName: instance.templateName,
    rewardTemplateId: idFromCode(randomRewardTemplates, instance.templateCode),
  })),
  prizeTables: randomRewardPrizeTables.map((table) => ({
    ...table,
    tags: ['rewards'],
  })),
  themes: miniGameThemeDetails.map((theme) => ({
    id: theme.id,
    code: theme.code,
    name: theme.name,
    featureKey: theme.featureKey,
    miniGameTypeFeatureKey: theme.miniGameTypeFeatureKey,
    hasFigmaWheel: theme.figmaWheelThemeJson !== null,
    hasDetailsJson: theme.detailsJson !== null,
    createdAt: theme.createdAt,
    modifiedAt: theme.modifiedAt,
  })),
})

/** Loaded Random Reward editor payload by target code. */
export const loadedRandomRewardTemplate = (code: string | null): Record<string, unknown> => {
  const template = randomRewardTemplates.find((row) => row.code === code)
  if (template === undefined) return {}
  return {
    ...template,
    displayName: template.displayName,
    termUrl: template.termsUrl,
    placements: placementIdsFromCodes(template.placementTypes, placementTypes).map((placementTypeId) => ({
      placementTypeId,
    })),
    expirationDurationMs: msFromHours(template.expiresAfterHours),
    tags: template.test ? ['test'] : ['welcome'],
  }
}

/** Loaded prize-table editor payload by target code. */
export const loadedPrizeTable = (code: string | null): Record<string, unknown> => {
  const detail = randomRewardPrizeTables.find((row) => row.code === code)
  const loaded = detail === undefined ? undefined : getPrizeTableDetail(detail.id)
  if (loaded === undefined) return {}
  return {
    id: loaded.id,
    code: loaded.code,
    name: loaded.name,
    tags: ['rewards'],
    prizeItems: loaded.items.map((item) => ({
      id: item.id,
      name: item.name,
      rank: item.rank,
      probability: item.probability,
      rewardCodes: [],
      draftRewards: rewardDetailsToDrafts(item.rewards),
    })),
  }
}

/** Loaded Random Reward theme editor payload by target code. */
export const loadedRandomRewardTheme = (code: string | null): Record<string, unknown> => {
  const theme = miniGameThemeDetails.find((row) => row.code === code)
  if (theme === undefined) return {}
  return {
    id: theme.id,
    code: theme.code,
    name: theme.name,
    featureKey: theme.featureKey,
    miniGameTypeFeatureKey: theme.miniGameTypeFeatureKey,
    detailsJson: theme.detailsJson ?? '',
    figmaWheelInfo: {
      figmaWheelThemeJson: theme.figmaWheelThemeJson ?? '',
      figmaWheelBackgroundImage: theme.figmaWheelBackgroundImage,
      figmaWheelWheelBgImage: theme.figmaWheelWheelBgImage,
      figmaWheelWheelTop1Image: theme.figmaWheelWheelTop1Image,
      figmaWheelWheelTop2Image: theme.figmaWheelWheelTop2Image,
      figmaWheelPointerImage: theme.figmaWheelPointerImage,
      figmaWheelHeaderActiveImage: theme.figmaWheelHeaderActiveImage,
      figmaWheelHeaderSuccessImage: theme.figmaWheelHeaderSuccessImage,
      figmaWheelHeaderFailImage: theme.figmaWheelHeaderFailImage,
      figmaWheelButtonSpinDefaultImage: theme.figmaWheelButtonSpinDefaultImage,
      figmaWheelButtonSpinSpinningImage: theme.figmaWheelButtonSpinSpinningImage,
      figmaWheelPurchaseIconImage: theme.figmaWheelPurchaseIconImage,
      figmaWheelGcIconImage: theme.figmaWheelGcIconImage,
      figmaWheelScIconImage: theme.figmaWheelScIconImage,
    },
  }
}
