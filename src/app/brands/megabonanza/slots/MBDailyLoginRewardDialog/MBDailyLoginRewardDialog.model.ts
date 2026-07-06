import { formatDailyLoginGc, formatDailyLoginSc } from '@/app/data/daily-login/dailyLoginCore'
import {
  MEGABONANZA_DAILY_MYSTERY_DAY,
  type MegaBonanzaDailyDay,
  type MegaBonanzaDailyView,
} from '@/app/data/daily-login/megabonanzaDailyLogin'

/** Coin pile art used by revealed MegaBonanza daily-login rewards. */
export const MB_DAILY_COINS_HERO = '/assets/images/megabonanza/daily-login/coins-hero.webp'

/** Mystery gift art used before the day-7 reward is revealed. */
export const MB_DAILY_MYSTERY_GIFT = '/assets/images/megabonanza/daily-login/mystery-gift.webp'

/** Coin icon used by non-mystery upcoming reward cards. */
export const MB_DAILY_COIN_ICON = '/assets/images/megabonanza/shop/coin_large.webp'

/** Hero amount copy rendered for the active MegaBonanza reward. */
export type MBDailyHeroAmountDisplay =
  | { kind: 'mystery'; label: string }
  | { kind: 'coins'; gcText: string; plusText: string; scText: string; freeText: string }

/** Derived hero display state for the MegaBonanza daily-login reward panel. */
export interface MBDailyHeroRewardDisplay {
  imageSrc: string
  showMysteryHero: boolean
  showBonusPill: boolean
  amount: MBDailyHeroAmountDisplay
  note: string | null
}

/** Derived card state for one MegaBonanza upcoming day. */
export interface MBDailyUpcomingCardModel {
  day: number
  isBonus: boolean
  isMystery: boolean
  iconSrc: string
  gcText: string
  scText: string | null
}

/** Derived state for the MegaBonanza upcoming rewards section. */
export interface MBDailyUpcomingSectionModel {
  cards: MBDailyUpcomingCardModel[]
  nudgeText: string
}

/**
 * Resolves the hero art, amount copy, and bonus/mystery state for the active reward.
 *
 * @param reward - Reward currently shown in the hero.
 * @param revealMystery - Whether mystery rewards should display their concrete value.
 * @param isClaimedView - Whether the dialog is showing a claimed state.
 * @returns Hero display state with all formatted visible copy.
 */
export function getMBDailyHeroRewardDisplay(
  reward: MegaBonanzaDailyDay,
  revealMystery: boolean,
  isClaimedView: boolean,
): MBDailyHeroRewardDisplay {
  const showMysteryHero = reward.isMystery === true && !revealMystery

  if (showMysteryHero) {
    return {
      imageSrc: MB_DAILY_MYSTERY_GIFT,
      showMysteryHero: true,
      showBonusPill: reward.isBonus === true && !isClaimedView,
      amount: { kind: 'mystery', label: 'Mystery reward' },
      note: 'Revealed the moment you claim.',
    }
  }

  return {
    imageSrc: MB_DAILY_COINS_HERO,
    showMysteryHero: false,
    showBonusPill: reward.isBonus === true && !isClaimedView,
    amount: {
      kind: 'coins',
      gcText: `GC ${formatDailyLoginGc(reward.gc)}`,
      plusText: ' + ',
      scText: `SC ${formatDailyLoginSc(reward.sc)}`,
      freeText: 'Free',
    },
    note:
      reward.isBonus === true && reward.baseGc != null
        ? `Normally GC ${formatDailyLoginGc(reward.baseGc)} — doubled today!`
        : null,
  }
}

/**
 * Resolves one upcoming-card view model.
 *
 * @param day - Resolved daily-login view day.
 * @returns Card copy and icon state.
 */
export function getMBDailyUpcomingCardModel(day: MegaBonanzaDailyView): MBDailyUpcomingCardModel {
  return {
    day: day.day,
    isBonus: day.isBonus === true,
    isMystery: day.isMystery === true,
    iconSrc: day.isMystery === true ? MB_DAILY_MYSTERY_GIFT : MB_DAILY_COIN_ICON,
    gcText: day.isMystery === true ? 'Mystery' : `GC ${formatDailyLoginGc(day.gc)}`,
    scText: day.isMystery === true ? null : `+ SC ${formatDailyLoginSc(day.sc)}`,
  }
}

/**
 * Resolves the next three upcoming rewards and the mystery countdown copy.
 *
 * @param days - Resolved daily-login ladder.
 * @param displayDay - Day currently shown in the hero.
 * @returns Upcoming section cards and nudge copy.
 */
export function getMBDailyUpcomingSectionModel(
  days: readonly MegaBonanzaDailyView[],
  displayDay: number,
): MBDailyUpcomingSectionModel {
  const daysToMystery = Math.max(0, MEGABONANZA_DAILY_MYSTERY_DAY - displayDay)
  const nudgeText =
    daysToMystery > 0
      ? `${String(daysToMystery)} more ${daysToMystery === 1 ? 'day' : 'days'} to the Mystery Reveal — don't break your streak!`
      : 'Mystery reward unlocked — claim it now!'

  return {
    cards: days
      .filter((day) => day.day > displayDay)
      .slice(0, 3)
      .map((day) => getMBDailyUpcomingCardModel(day)),
    nudgeText,
  }
}

/**
 * Returns the legal-link domain for MegaBonanza policy links.
 *
 * @param domain - Brand-configured domain.
 * @returns Configured domain or the MegaBonanza fallback.
 */
export function getMBDailyLegalDomain(domain: string | undefined): string {
  return domain ?? 'megabonanza.com'
}
