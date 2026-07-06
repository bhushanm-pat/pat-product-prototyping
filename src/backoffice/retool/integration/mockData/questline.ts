import { getQuestlineTemplateDetail, questlineInstances, questlineTemplates } from '@/backoffice/data'
import { idFromCode, rewardDetailsToDrafts } from '@/backoffice/retool/integration/mockData/shared'

/** Questline rows for Retool custom component lists. */
export const questlineRows = () => ({
  templates: questlineTemplates.map((template) => ({
    ...template,
    templateId: template.id,
    templateCode: template.code,
    questlineType: template.type,
    startTrigger: template.startTimerTrigger,
    startAt: template.startAt,
    endAt: template.endAt,
    active: template.active,
    test: template.test,
    tags: template.test ? ['test'] : ['daily'],
  })),
  instances: questlineInstances.map((instance) => ({
    ...instance,
    templateId: idFromCode(questlineTemplates, instance.templateCode),
  })),
})

/** Loaded Questline template editor payload by target code. */
export const loadedQuestlineTemplate = (code: string | null): Record<string, unknown> => {
  const template = questlineTemplates.find((row) => row.code === code)
  const detail = template === undefined ? undefined : getQuestlineTemplateDetail(template.id)
  if (detail === undefined || detail === null) return {}
  const detailView = detail.detailView
  return {
    ...detail,
    templateId: detail.id,
    templateCode: detail.code,
    questlineType: detail.type,
    startTrigger: detail.startTimerTrigger,
    minutesToStart: detail.minutesToStartExpire,
    minutesToComplete: detail.minutesToFinishExpire,
    minutesToClaimRewards: detail.minutesToClaim,
    detailView: {
      type: detailView.type,
      theme: detailView.theme,
      listHeaderImageUrl: detailView.listHeaderImageUrl ?? '',
      listHeaderImageUrlUserLost: detailView.listHeaderImageUrlUserLost,
      completedHeaderUrl: detailView.completedHeaderUrl,
      linkBackToSelectedQuestlineTemplateCode: null,
      figmaJsonConfig: null,
      figmaImages: null,
    },
    quests: detail.quests.map((quest) => ({
      ...quest,
      id: null,
      translationKey: typeof quest.id === 'string' ? quest.id : String(quest.id),
      minWager: String(quest.minWager),
      minAmount: String(quest.minAmount),
      minEntryFee: null,
      purchaseCurrency: null,
      purchaseOfferTemplateCode: null,
      countryPurchaseThresholds: [],
      maxRank: null,
      rewardCodes: [],
      randomRewardCodes: [],
      draftRewards: rewardDetailsToDrafts(quest.rewardDetails),
    })),
    milestones: detail.milestones.map((milestone) => ({
      id: null,
      progressRequiredPercentage: milestone.progressRequiredPercentage,
      rewardIconUrl: milestone.rewardIconUrl ?? '',
      rewardCodes: [],
      randomRewardCodes: [],
      draftRewards: rewardDetailsToDrafts(milestone.rewardDetails),
    })),
    tags: detail.test ? ['test'] : ['daily'],
    version: 1,
  }
}
