import type { Quest, QuestLineDialogProps, QuestlineOverallStatus, Reward } from '@/app/types/questline'
import { formatRewardAmount, getRewardText } from '@/app/utils/transformQuestLineData'

export type PrimaryAction = 'go' | 'claim_quests' | 'claim_bonus' | 'close' | 'none'

const TERMINAL_STATUSES: ReadonlySet<QuestlineOverallStatus> = new Set([
  'completed',
  'expired',
  'failed',
  'retracted',
  'replaced',
])

/**
 * Determines the single footer action for the sequential slim dialog.
 */
export function getPrimaryAction(
  sortedQuests: readonly Quest[],
  bonusReward: QuestLineDialogProps['bonusReward'],
  overallStatus: QuestlineOverallStatus | undefined,
): PrimaryAction {
  if (overallStatus && TERMINAL_STATUSES.has(overallStatus)) return 'close'
  if (sortedQuests.some((quest) => quest.status === 'unclaimed')) return 'claim_quests'
  if (sortedQuests.length > 0 && sortedQuests.every((quest) => quest.status === 'completed') && !bonusReward.claimed) {
    return 'claim_bonus'
  }
  if (sortedQuests.some((quest) => quest.status === 'in_progress')) return 'go'
  return 'none'
}

/**
 * Returns the visible footer action label.
 */
export function getPrimaryActionLabel(action: PrimaryAction): string {
  switch (action) {
    case 'go':
      return "Let's go"
    case 'claim_quests':
      return 'Claim'
    case 'claim_bonus':
      return 'Claim'
    case 'close':
      return 'Close'
    case 'none':
      return 'Unavailable'
  }
}

/**
 * Returns screen-reader status copy for one quest card.
 */
export function getCardStatusLabel(quest: Quest): string {
  switch (quest.status) {
    case 'locked':
      return 'Locked'
    case 'completed':
      return 'Done'
    case 'unclaimed':
      return 'Claim'
    case 'in_progress':
      return `${String(Math.round(quest.progress))}%`
  }
}

function formatCompactGcAmount(amount: number): string {
  const compact = (value: number, suffix: string) => {
    const rounded = Math.round(value * 10) / 10
    return `${Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)}${suffix}`
  }
  if (amount >= 1_000_000) return compact(amount / 1_000_000, 'M')
  if (amount >= 1000) return compact(amount / 1000, 'k')
  return String(amount)
}

/**
 * Formats one reward for compact sequential slim reward rails.
 */
export function getSequentialSlimRewardLabel(reward: Reward): string {
  if (reward.type === 'GC') return `GC ${formatCompactGcAmount(reward.amount)}`
  if (reward.type === 'SC') return `FREE SC ${reward.amount.toFixed(2)}`
  const amount = formatRewardAmount(reward)
  const text = getRewardText(reward)
  return amount ? `${amount} ${text}` : text
}
