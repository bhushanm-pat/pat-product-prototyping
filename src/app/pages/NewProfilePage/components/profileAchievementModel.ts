import { ACHIEVEMENT_DISPLAY_COUNT, type AchievementItem } from './profileTypes'

/** Builds the owner's achievement list with badge images and state derived from account status. */
export function buildOwnerAchievements(
  isAccountVerified: boolean,
  newsletterSubscribed: boolean,
  streakProgress: number,
  imageSources: ReadonlyArray<string>,
): AchievementItem[] {
  const newsletterUnlocked = isAccountVerified && newsletterSubscribed
  const achievements: AchievementItem[] = [
    ...buildLockedAchievements(isAccountVerified, newsletterSubscribed, newsletterUnlocked),
    ...buildInProgressAchievements(),
    ...buildTieredAchievements(streakProgress),
    ...buildCompletedAchievements(),
  ]

  return achievements.slice(0, ACHIEVEMENT_DISPLAY_COUNT).map((achievement, index) => ({
    ...achievement,
    imageSrc: imageSources[index],
  }))
}

function buildLockedAchievements(
  isAccountVerified: boolean,
  newsletterSubscribed: boolean,
  newsletterUnlocked: boolean,
): AchievementItem[] {
  return [
    {
      id: 'newsletter-sub',
      title: 'Newsletter Sub',
      subtitle: newsletterUnlocked ? 'Completed' : 'Locked',
      state: newsletterUnlocked ? 'completed' : 'locked',
      description: 'Earn exclusive weekly bonus spins by staying subscribed to the newsletter for 4 consecutive weeks.',
      progressTarget: 4,
      progressUnit: 'weeks',
      requirements: [
        {
          id: 'verify-account',
          label: 'Verify your account (KYC)',
          complete: isAccountVerified,
          targetSection: 'verification-status',
        },
        {
          id: 'subscribe-newsletter',
          label: 'Subscribe to the newsletter',
          complete: newsletterSubscribed,
        },
      ],
    },
    {
      id: 'high-roller',
      title: 'High Roller',
      subtitle: 'Locked',
      state: 'locked',
      description: 'Place bets totaling 10,000 coins. Complete identity verification and add a payment method first.',
      progressTarget: 10000,
      progressUnit: 'coins',
      requirements: [
        {
          id: 'kyc-verified',
          label: 'Complete identity verification',
          complete: isAccountVerified,
          targetSection: 'verification-status',
        },
        {
          id: 'payment-method',
          label: 'Add a verified payment method',
          complete: false,
          targetSection: 'payment-method-verification',
        },
      ],
    },
    {
      id: 'seasonal-star',
      title: 'Seasonal Star',
      subtitle: 'Locked',
      state: 'locked',
      description: 'Complete all 4 seasonal event challenges throughout the year. You must finish onboarding first.',
      progressTarget: 4,
      progressUnit: 'events',
      requirements: [
        {
          id: 'kyc-verified',
          label: 'Complete identity verification',
          complete: isAccountVerified,
          targetSection: 'verification-status',
        },
        {
          id: 'first-deposit',
          label: 'Make your first deposit',
          complete: false,
        },
      ],
    },
  ]
}

function buildInProgressAchievements(): AchievementItem[] {
  return [
    {
      id: 'first-win',
      title: 'First Win',
      subtitle: 'In Progress',
      state: 'in_progress',
      description: 'Win your very first game to earn this achievement.',
      progressCurrent: 0,
      progressTarget: 1,
      progressUnit: 'wins',
    },
    {
      id: 'coin-collector',
      title: 'Coin Collector',
      subtitle: 'In Progress',
      state: 'in_progress',
      description: 'Collect 500 coins from bonuses and daily rewards.',
      progressCurrent: 187,
      progressTarget: 500,
      progressUnit: 'coins',
    },
    {
      id: 'social-player',
      title: 'Social Player',
      subtitle: 'In Progress',
      state: 'in_progress',
      description: 'Add 5 friends and play together to earn this badge.',
      progressCurrent: 2,
      progressTarget: 5,
      progressUnit: 'friends',
    },
  ]
}

function buildTieredAchievements(streakProgress: number): AchievementItem[] {
  return [
    {
      id: 'daily-streak',
      title: 'Daily Streak',
      subtitle: 'Tier 1',
      state: 'tiered',
      description: 'Log in consecutively to climb the streak tiers.',
      currentTier: 1,
      maxTier: 5,
      progressCurrent: streakProgress,
      progressTarget: 30,
      progressUnit: 'days',
    },
    {
      id: 'bonus-hunter',
      title: 'Bonus Hunter',
      subtitle: 'Tier 2',
      state: 'tiered',
      description: 'Claim bonuses to progress through the hunter tiers.',
      currentTier: 2,
      maxTier: 4,
      progressCurrent: 18,
      progressTarget: 30,
      progressUnit: 'bonuses',
    },
    {
      id: 'speed-spinner',
      title: 'Speed Spinner',
      subtitle: 'Tier 1',
      state: 'tiered',
      description: 'Spin the reels to advance your spinner rank.',
      currentTier: 1,
      maxTier: 3,
      progressCurrent: 42,
      progressTarget: 100,
      progressUnit: 'spins',
    },
    {
      id: 'vip-elite',
      title: 'VIP Elite',
      subtitle: 'Tier 3',
      state: 'tiered',
      description: 'Progress through VIP tiers by maintaining activity.',
      currentTier: 3,
      maxTier: 5,
      progressCurrent: 65,
      progressTarget: 100,
      progressUnit: 'points',
    },
  ]
}

function buildCompletedAchievements(): AchievementItem[] {
  return [
    {
      id: 'jackpot-master',
      title: 'Jackpot Master',
      subtitle: 'Completed',
      state: 'completed',
      description: 'Hit jackpots across all categories. Maximum tier achieved.',
      currentTier: 3,
      maxTier: 3,
      earnedDate: '2025-12-15T00:00:00.000Z',
    },
    {
      id: 'lucky-seven',
      title: 'Lucky Seven',
      subtitle: 'Completed',
      state: 'completed',
      description: 'Land a triple-seven combination on any slot.',
      earnedDate: '2025-11-02T00:00:00.000Z',
    },
    {
      id: 'big-spin',
      title: 'Big Spin',
      subtitle: 'Completed',
      state: 'completed',
      description: 'Place your first max play amount spin. Fortune favors the bold.',
      earnedDate: '2025-10-20T00:00:00.000Z',
    },
    {
      id: 'daily-checkin',
      title: 'Daily Check-in',
      subtitle: 'Completed',
      state: 'completed',
      description: 'Check in for 7 consecutive days to complete this achievement.',
      currentTier: 3,
      maxTier: 3,
      earnedDate: '2025-09-05T00:00:00.000Z',
    },
    {
      id: 'streak-master',
      title: 'Streak Master',
      subtitle: 'Completed',
      state: 'completed',
      description: 'Maintain a 30-day login streak. True dedication.',
      earnedDate: '2025-08-18T00:00:00.000Z',
    },
    {
      id: 'creator-supporter',
      title: 'Creator Supporter',
      subtitle: 'Completed',
      state: 'completed',
      description: 'Follow and support 3 content creators on PlayFame.',
      currentTier: 2,
      maxTier: 2,
      earnedDate: '2025-07-10T00:00:00.000Z',
    },
  ]
}

/** Creates a read-only copy of owner achievements for the public profile viewer. */
export function buildReadOnlyAchievements(ownerAchievements: ReadonlyArray<AchievementItem>): AchievementItem[] {
  return ownerAchievements.map((achievement) => ({
    ...achievement,
    requirements: achievement.requirements?.map((requirement) => ({ ...requirement })),
  }))
}

/** Formats an ISO date string as a human-readable earned date. */
export function formatEarnedDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
}

/** Returns the display label for an achievement's state badge in the modal. */
export function getModalStateBadgeLabel(achievement: AchievementItem): string {
  if (achievement.state === 'locked') return 'Locked'
  if (achievement.state === 'in_progress') return 'In Progress'
  if (achievement.state === 'tiered') return `Tier ${String(achievement.currentTier ?? 1)}`
  return 'Completed'
}

/** Returns the action button label for the achievement modal based on state and context. */
export function getModalButtonLabel(achievement: AchievementItem, ownerContext: boolean): string {
  if (achievement.state === 'locked' && ownerContext) return 'Complete Requirement'
  if (achievement.state === 'completed') return 'Awesome!'
  return 'Got it'
}
