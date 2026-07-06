import { formatDailyLoginGc, formatDailyLoginSc } from '@/app/data/daily-login/dailyLoginCore'
import {
  JACKPOTA_DAILY_MYSTERY_DAY,
  type JackpotaDailyDay,
  type JackpotaDailyView,
} from '@/app/data/daily-login/jackpotaDailyLogin'

/** Chest art used before the mystery prize is revealed. */
export const JACKPOTA_DAILY_CHEST_HERO = '/assets/images/jackpota/chest.png'

/** Vault prize art used for revealed rewards. */
export const JACKPOTA_DAILY_COIN_PILE = '/assets/images/jackpota/daily-reward-vault-prize.png'

/** Day ribbon decoration for the hero reward panel. */
export const JACKPOTA_DAILY_DAY_REWARD_RIBBON = '/assets/images/jackpota/daily-reward-day-ribbon.png'

/** Gift icon used by coin rewards in the upcoming row. */
export const JACKPOTA_DAILY_GIFT_ICON = '/assets/images/jackpota/icons/gift_icon_mobile.png'

/** Free Spins icon used by Free Spins rewards in the upcoming row. */
export const JACKPOTA_DAILY_FREE_SPINS_ICON = '/assets/images/jackpota/daily-reward-free-spins.png'

/** Streak Shield medallion asset for the Jackpota streak strip. */
export const JACKPOTA_DAILY_SHIELD_MEDALLION = '/assets/images/prototypes/streak-shield/shield-medallion.png'

/** Compact reward copy rendered in upcoming cards. */
export interface JackpotaCompactRewardText {
  primary: string
  secondary?: string
}

/** Reward visual kind used by upcoming cards. */
export type JackpotaRewardKind = 'coins' | 'mystery' | 'spins'

/** Hero amount copy rendered for the active reward. */
export type JackpotaHeroAmountDisplay =
  | { kind: 'mystery'; label: string }
  | { kind: 'spins'; spinsText: string; freeText: string }
  | { kind: 'coins'; gcText: string; plusText: string; scText: string; freeText: string }

/** Derived hero display state for the Jackpota daily reward panel. */
export interface JackpotaHeroRewardDisplay {
  imageSrc: string
  label: string
  showBoost: boolean
  note: string
  amount: JackpotaHeroAmountDisplay
}

/** Derived card state for one upcoming day. */
export interface JackpotaUpcomingCardModel {
  day: number
  tag: string
  iconSrc: string
  rewardKind: JackpotaRewardKind
  reward: JackpotaCompactRewardText
}

/** Derived state for the upcoming rewards section. */
export interface JackpotaUpcomingSectionModel {
  cards: JackpotaUpcomingCardModel[]
  nudgeText: string
}

/**
 * Returns the compact Jackpota reward text used by small upcoming cards.
 *
 * @param reward - Daily reward to summarize.
 * @returns Primary and optional secondary reward copy.
 */
export function getJackpotaCompactRewardText(reward: JackpotaDailyDay): JackpotaCompactRewardText {
  if ((reward.fs ?? 0) > 0) return { primary: `${String(reward.fs ?? 0)} Free Spins` }
  if (reward.sc > 0) {
    return {
      primary: `GC ${formatDailyLoginGc(reward.gc)}`,
      secondary: `Free SC ${formatDailyLoginSc(reward.sc)}`,
    }
  }
  return { primary: `GC ${formatDailyLoginGc(reward.gc)}` }
}

/**
 * Resolves the visual reward kind for a Jackpota daily reward.
 *
 * @param reward - Daily reward or resolved day view.
 * @returns The visual category used for icon and CSS selection.
 */
export function getJackpotaRewardKind(reward: Pick<JackpotaDailyDay, 'fs' | 'isMystery'>): JackpotaRewardKind {
  if (reward.isMystery) return 'mystery'
  if ((reward.fs ?? 0) > 0) return 'spins'
  return 'coins'
}

/**
 * Resolves one upcoming-card view model.
 *
 * @param day - Resolved daily-login view day.
 * @returns Card copy, icon, and CSS kind.
 */
export function getJackpotaUpcomingCardModel(day: JackpotaDailyView): JackpotaUpcomingCardModel {
  const rewardKind = getJackpotaRewardKind(day)
  return {
    day: day.day,
    tag: day.isMystery ? `Day ${String(day.day)} Chest` : (day.panelLabel ?? `Day ${String(day.day)}`),
    iconSrc:
      rewardKind === 'mystery'
        ? JACKPOTA_DAILY_CHEST_HERO
        : rewardKind === 'spins'
          ? JACKPOTA_DAILY_FREE_SPINS_ICON
          : JACKPOTA_DAILY_GIFT_ICON,
    rewardKind,
    reward: day.isMystery ? { primary: 'Prize chest' } : getJackpotaCompactRewardText(day),
  }
}

/**
 * Resolves the next three upcoming rewards and the chest countdown copy.
 *
 * @param days - Resolved daily-login ladder.
 * @param displayDay - Day currently shown in the hero.
 * @returns Upcoming section cards and nudge copy.
 */
export function getJackpotaUpcomingSectionModel(
  days: readonly JackpotaDailyView[],
  displayDay: number,
): JackpotaUpcomingSectionModel {
  const daysToMystery = Math.max(0, JACKPOTA_DAILY_MYSTERY_DAY - displayDay)
  const nudgeText =
    daysToMystery > 0
      ? `Chest unlocks Day ${String(JACKPOTA_DAILY_MYSTERY_DAY)} - ${String(daysToMystery)} ${
          daysToMystery === 1 ? 'day' : 'days'
        } left.`
      : `Day ${String(JACKPOTA_DAILY_MYSTERY_DAY)} chest unlocked.`

  return {
    cards: days
      .filter((day) => day.day > displayDay)
      .slice(0, 3)
      .map((day) => getJackpotaUpcomingCardModel(day)),
    nudgeText,
  }
}

/**
 * Resolves hero art and amount copy for the active Jackpota reward.
 *
 * @param reward - Reward currently shown in the hero.
 * @param revealMystery - Whether mystery rewards should display their concrete value.
 * @param isClaimedView - Whether the dialog is showing a claimed state.
 * @returns Hero display state with all formatted visible copy.
 */
export function getJackpotaHeroRewardDisplay(
  reward: JackpotaDailyDay,
  revealMystery: boolean,
  isClaimedView: boolean,
): JackpotaHeroRewardDisplay {
  const showMysteryHero = reward.isMystery === true && !revealMystery

  if (showMysteryHero) {
    return {
      imageSrc: JACKPOTA_DAILY_CHEST_HERO,
      label: 'Prize Chest',
      showBoost: reward.isBonus === true && !isClaimedView,
      note: 'Open the chest to reveal the prize.',
      amount: { kind: 'mystery', label: 'Mystery prize chest' },
    }
  }

  if ((reward.fs ?? 0) > 0) {
    return {
      imageSrc: JACKPOTA_DAILY_COIN_PILE,
      label: 'Power Spins',
      showBoost: reward.isBonus === true && !isClaimedView,
      note: 'Added instantly after you claim.',
      amount: { kind: 'spins', spinsText: `${String(reward.fs ?? 0)} Free Spins`, freeText: 'Free' },
    }
  }

  return {
    imageSrc: JACKPOTA_DAILY_COIN_PILE,
    label: 'Your Vault Prize',
    showBoost: reward.isBonus === true && !isClaimedView,
    note: 'Added instantly after you claim.',
    amount: {
      kind: 'coins',
      gcText: `GC ${formatDailyLoginGc(reward.gc)}`,
      plusText: ' + ',
      scText: `SC ${formatDailyLoginSc(reward.sc)}`,
      freeText: 'Free',
    },
  }
}

/**
 * Returns the legal-link domain for Jackpota policy links.
 *
 * @param domain - Brand-configured domain.
 * @returns Configured domain or the Jackpota fallback.
 */
export function getJackpotaDailyLegalDomain(domain: string | undefined): string {
  return domain ?? 'jackpota.com'
}
