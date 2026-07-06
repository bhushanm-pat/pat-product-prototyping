import { rewardTemplates } from '@/backoffice/data'

/** Reward template rows for the Retool list widget. */
export const rewardTemplateRows = () =>
  rewardTemplates.map((template) => ({
    id: template.id,
    code: template.code,
    name: template.name,
    active: template.active,
    created_at: template.createdAt,
    modified_at: template.modifiedAt,
    reward_types: template.rewardTypes,
    rewards_count: template.rewardsCount,
  }))

/** Loaded reward bundle editor payload by target code. */
export const loadedRewardBundle = (code: string | null): Record<string, unknown> => {
  const template = rewardTemplates.find((row) => row.code === code)
  if (template === undefined) return {}
  return {
    code: template.code,
    name: template.name,
    active: template.active,
    rewards: [],
  }
}
