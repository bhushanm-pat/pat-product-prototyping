import { calculateProgressPercentage, getLevelByXP } from '@/app/data/loyaltyLevels'
import { PACK_DEFINITIONS } from '@/app/stores/cards/useCardPackStore'
import type { StoreSnapshot } from '@/demo-ui/types/scenario'

type ScenarioHarnessSnapshot = NonNullable<StoreSnapshot['harness']>

/**
 * Creates compact state labels for the active feature preview in a saved scenario.
 *
 * @param snapshot - Persisted store state captured by the scenario.
 * @param harness - Persisted demo harness state for the same scenario.
 * @returns Feature-specific state labels, or an empty list when the active surface has no feature state.
 */
export function getScenarioFeatureStateLabels(snapshot: StoreSnapshot, harness: ScenarioHarnessSnapshot): string[] {
  if (harness.layout.activeMode !== 'fe' || !harness.layout.showRightPanel) return []

  switch (harness.layout.rightPanelTab) {
    case 'chainoffer':
      return getChainOfferStateLabels(snapshot)
    case 'collectibles':
      return getCollectiblesStateLabels(snapshot)
    case 'freereward-preview':
      return getFreeRewardPreviewStateLabels(snapshot)
    case 'questline':
      return getQuestlineStateLabels(snapshot)
    case 'lottery':
      return getLotteryStateLabels(snapshot)
    case 'loyalty':
      return getLoyaltyStateLabels(snapshot)
    case 'randomreward':
      return getRandomRewardStateLabels(snapshot)
    case 'tournaments':
      return getTournamentStateLabels(snapshot)
    default:
      return []
  }
}

function getChainOfferStateLabels(snapshot: StoreSnapshot): string[] {
  const offerCount = snapshot.chainOffers?.offers.length ?? 0
  if (offerCount === 0) return []

  const expiredCount =
    snapshot.chainOffers?.offers.filter(([, offer]) => offer.expiresAt <= Date.now() || offer.completed).length ?? 0
  const baseLabel = formatCountLabel(offerCount, 'offer')
  if (expiredCount === 0) return [baseLabel]
  if (expiredCount === offerCount) return [formatCountLabel(offerCount, 'inactive offer')]
  return [`${String(expiredCount)} inactive of ${baseLabel}`]
}

function getCollectiblesStateLabels(snapshot: StoreSnapshot): string[] {
  const cardPacks = snapshot.collectibles?.cardPacks
  if (cardPacks === undefined) return []
  if (cardPacks.activePack !== null) return [`${getPackLabel(cardPacks.activePack.packType)} ready`]

  const queueCount = cardPacks.queue.length
  return queueCount > 0 ? [formatCountLabel(queueCount, 'queued pack')] : []
}

function getPackLabel(packType: keyof typeof PACK_DEFINITIONS): string {
  return PACK_DEFINITIONS[packType].displayName
}

function getFreeRewardPreviewStateLabels(snapshot: StoreSnapshot): string[] {
  const prizeCount = snapshot.freeRewardPreview?.prizes.length ?? 0
  return prizeCount > 0 ? [`${String(prizeCount)}-prize combo`] : []
}

function getQuestlineStateLabels(snapshot: StoreSnapshot): string[] {
  const questlines = snapshot.questlines?.questlines ?? []
  const questlineCount = questlines.length
  if (questlineCount === 0) return []
  if (questlineCount > 1) return [formatCountLabel(questlineCount, 'questline')]

  const questline = questlines[0]?.[1]
  if (questline === undefined) return []
  if (questline.bonusReward.claimed) return ['Claimed questline']
  if (questline.expiresAt <= Date.now()) return ['Expired questline']

  const completedQuests = questline.quests.filter(
    (quest) => quest.status === 'completed' || quest.status === 'unclaimed',
  ).length
  return [`${String(completedQuests)}/${String(questline.quests.length)} quests`]
}

function getLotteryStateLabels(snapshot: StoreSnapshot): string[] {
  const lottery = snapshot.lottery
  if (lottery === undefined) return []
  if (lottery.pendingDraw !== null) return ['Draw ready']
  if (lottery.unclaimedReward !== null) return ['Claim ready']

  const ticketCount = lottery.tickets.regularTickets + lottery.tickets.goldenTickets
  if (ticketCount > 0) return [formatCountLabel(ticketCount, 'ticket')]
  if (lottery.forceLose) return ['Rig lose']
  if (lottery.forceWinPosition !== null) return [`Rig win ${String(lottery.forceWinPosition)}`]
  return []
}

function getLoyaltyStateLabels(snapshot: StoreSnapshot): string[] {
  const loyalty = snapshot.loyalty
  if (loyalty === undefined) return []

  const level = getLevelByXP(loyalty.xp)
  const progress = Math.round(calculateProgressPercentage(loyalty.xp, level))
  const label = `${level.name} ${String(progress)}%`
  return loyalty.isLevelingUp ? [`${label} animating`] : [label]
}

function getRandomRewardStateLabels(snapshot: StoreSnapshot): string[] {
  const rewards = snapshot.randomRewards?.rewards ?? []
  const rewardCount = rewards.length
  if (rewardCount === 0) return []

  const inactiveCount = rewards.filter(
    ([, reward]) => reward.status !== 'available' || reward.expiresAt <= Date.now(),
  ).length
  const baseLabel = formatCountLabel(rewardCount, 'reward')
  if (inactiveCount === 0) return [baseLabel]
  if (inactiveCount === rewardCount) return [formatCountLabel(rewardCount, 'inactive reward')]
  return [`${String(inactiveCount)} inactive of ${baseLabel}`]
}

function getTournamentStateLabels(snapshot: StoreSnapshot): string[] {
  const tournaments = snapshot.tournaments
  if (tournaments === undefined) return []

  const activeTournament = tournaments.tournaments.find(
    (tournament) => tournament.code === tournaments.activeTournamentCode,
  )
  if (activeTournament !== undefined) return [`Score ${activeTournament.currentScore.toLocaleString()}`]
  return tournaments.tournaments.length > 0 ? [formatCountLabel(tournaments.tournaments.length, 'tournament')] : []
}

function formatCountLabel(count: number, singular: string): string {
  return `${String(count)} ${count === 1 ? singular : `${singular}s`}`
}
