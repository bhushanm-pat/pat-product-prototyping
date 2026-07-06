import {
  chainOfferFigmaThemes,
  chainOfferMapTypes,
  getChainOfferTemplateDetail,
  offerChainInstances,
  offerChainTemplates,
} from '@/backoffice/data'
import {
  figmaThemeCode,
  idFromCode,
  msFromHours,
  rewardDetailsToDrafts,
} from '@/backoffice/retool/integration/mockData/shared'

/** Chain Offer rows for Retool custom component lists. */
export const chainOfferRows = () => ({
  templates: offerChainTemplates.map((template) => ({
    ...template,
    displayNameShort: template.displayNameShort,
    mapTypeId: chainOfferMapTypes.find((type) => type.name === template.mapTypeName)?.id ?? null,
    mapTheme: null,
    steps: template.mapItemCount,
    expirationDurationMs: msFromHours(template.expiresAfterHours),
    tags: template.isTest ? ['test'] : ['retention'],
  })),
  instances: offerChainInstances.map((instance) => ({
    ...instance,
    templateId: idFromCode(offerChainTemplates, instance.templateCode),
  })),
  themes: chainOfferFigmaThemes.map((theme) => ({
    ...theme,
    code: figmaThemeCode(theme.id),
    offersCount: theme.offers.length,
  })),
})

/** Loaded Chain Offer template editor payload by target code. */
export const loadedChainOfferTemplate = (code: string | null): Record<string, unknown> => {
  const template = offerChainTemplates.find((row) => row.code === code)
  const detail = template === undefined ? undefined : getChainOfferTemplateDetail(template.id)
  if (detail === undefined) return {}
  return {
    ...detail,
    displayDescription: detail.displayDescription ?? '',
    displayDescriptionShort: detail.displayDescriptionShort ?? '',
    expirationDurationMs: msFromHours(detail.expiresAfterHours),
    placements: detail.placements.map((placement) => ({
      placementTypeId: placement.placementTypeId,
      placementTypeThemeId: placement.themeId,
    })),
    mapType: {
      code: detail.mapTypeCode,
      params: {
        mapListHeader: detail.mapListHeader === null ? null : { stringValue: detail.mapListHeader },
        mapListItemBackgrounds: { listValue: detail.mapListItemBackgrounds },
      },
    },
    mapTheme: { code: detail.mapThemeCode },
    items: detail.items.map((item) => ({
      ...item,
      id: typeof item.id === 'number' ? item.id : null,
      code: typeof item.id === 'string' ? item.id : null,
      displayTitle: item.displayTitle ?? item.name,
      displayTagline: item.displayTagline ?? null,
      displayDescription: item.displayDescription ?? null,
      backgroundImageUrl: item.backgroundImageUrl ?? null,
      smallOpenIconUrl: item.smallOpenIconUrl ?? null,
      largeOpenIconUrl: item.largeOpenIconUrl ?? null,
      smallDoneIconUrl: item.smallDoneIconUrl ?? null,
      largeDoneIconUrl: item.largeDoneIconUrl ?? null,
      images: null,
      buttonImages: null,
      content:
        item.type === 'PURCHASE' || item.type === 'MULTIPLE_PURCHASE'
          ? [
              {
                type: 'PURCHASE_OFFER',
                randomRewardIds: [],
                purchaseOfferTemplateCode: item.purchaseOfferTemplateCode ?? null,
                rewardCode: null,
                thirdPartyRewardCode: null,
              },
            ]
          : [],
      rewardCodes: [],
      draftRewards: rewardDetailsToDrafts(item.rewardDetails),
    })),
    figmaTheme: null,
    dynamicFigmaThemeId: null,
    dynamicFigmaTheme: null,
    rewardOfferOnly: false,
    tags: detail.isTest ? ['test'] : ['retention'],
  }
}

/** Loaded Chain Offer theme editor payload by target code. */
export const loadedChainOfferTheme = (code: string | null): Record<string, unknown> => {
  const theme = chainOfferFigmaThemes.find((row) => figmaThemeCode(row.id) === code)
  if (theme === undefined) return {}
  return {
    ...theme,
    id: String(theme.id),
    code: figmaThemeCode(theme.id),
  }
}
