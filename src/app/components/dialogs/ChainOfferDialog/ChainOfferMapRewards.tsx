import type { Reward } from '@/app/types/chainoffer'
import { formatAvatarRewardLabel } from '@/app/rewards/avatarRewards'
import { formatAvatarFrameRewardLabel } from '@/app/rewards/cosmeticRewards'
import { formatLocale } from '@/app/utils/formatUtils'
import { getDefaultRewardAvatarSrc } from '@/shared/gamification/avatarCatalog'

export interface ChainOfferMapRewardsProps {
  rewards: Reward[]
  className?: string
}

// Icon URLs - uses locally stored images
const REWARD_ICONS: Record<string, string> = {
  GC: '/assets/images/icons/goldcoins.webp',
  SC: '/assets/images/icons/sc.webp',
  FS: '/assets/images/rewards/free-spins.webp',
  FREE_SPINS: '/assets/images/rewards/free-spins.webp',
  XP: '/assets/images/rewards/badge.webp',
  RANDOM: '/assets/images/random-rewards/wheel/present.webp',
  COLLECTIBLE_PACK: '/assets/images/cards/packs/card-pack-basic.webp',
  AVATAR_FRAME: '/assets/images/rewards/badge.webp',
}
let defaultAvatarIconSrc: string | null | undefined

function getAvatarIconSrc(): string | undefined {
  if (defaultAvatarIconSrc !== undefined) return defaultAvatarIconSrc ?? undefined

  try {
    defaultAvatarIconSrc = getDefaultRewardAvatarSrc()
    return defaultAvatarIconSrc
  } catch {
    defaultAvatarIconSrc = null
    return undefined
  }
}

// Use centralized locale formatting for comma-separated display
const formatNumber = formatLocale

/**
 * Native PlayFame styling reference (OfferChainListItem/styles.ts):
 * - bodyItemText: fontSize: 11, fontWeight: '700', uppercase, marginTop: 4
 * - bodyItemTextGC: theme accent primary
 * - bodyItemTextSC: theme accent secondary
 */
const REWARD_COLORS: Record<string, string> = {
  GC: 'text-[var(--color-cyan-bright)] drop-shadow-[var(--shadow-text)]',
  SC: 'text-[var(--color-green-400)]',
  FS: 'text-[var(--color-base-100)]',
  FREE_SPINS: 'text-[var(--color-base-100)]',
  XP: 'text-[var(--color-base-100)]',
  COLLECTIBLE_PACK: 'text-[var(--color-base-100)]',
  AVATAR_FRAME: 'text-[var(--color-base-100)]',
  AVATAR: 'text-[var(--color-base-100)]',
  DEFAULT: 'text-[var(--color-base-100)]',
}

/**
 * Renders the Chain Offer Map Rewards mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ChainOfferMapRewards = ({ rewards, className = '' }: ChainOfferMapRewardsProps) => {
  /**
   * Native text formatting (from utils.ts):
   * - GC: "GC 1,000,000" (General_GC + formatted number)
   * - SC: "Free SC 1,000" (General_Free + General_SC + formatted number)
   * - FS: "10 Free Spins" (amount + General_Free + spins)
   * - Random: "" (no text)
   */
  const getRewardText = (reward: Reward) => {
    switch (reward.type) {
      case 'GC':
        return `GC ${formatNumber(reward.amount)}`
      case 'SC':
        return `Free SC ${formatNumber(reward.amount)}`
      case 'FS':
      case 'FREE_SPINS':
        return `${formatNumber(reward.amount)} Free Spins`
      case 'RANDOM':
        // Native returns empty string for random rewards
        return ''
      case 'XP':
        return `${formatNumber(reward.amount)} Stars`
      case 'COLLECTIBLE_PACK':
        return 'Card Pack'
      case 'AVATAR_FRAME':
        return formatAvatarFrameRewardLabel(reward.frameId)
      case 'AVATAR':
        return formatAvatarRewardLabel(reward.avatarId)
      default:
        return formatNumber(reward.amount)
    }
  }

  const getColorClass = (type: string) => REWARD_COLORS[type] ?? REWARD_COLORS.DEFAULT ?? ''

  const getRewardIcon = (reward: Reward) => {
    const iconUrl = reward.iconUrl || (reward.type === 'AVATAR' ? getAvatarIconSrc() : REWARD_ICONS[reward.type])

    if (iconUrl) {
      return (
        /**
         * Native: bodyItemImage { aspectRatio: 150/84, height: '48%' }
         * Web CSS percentage heights need explicit parent heights, so using
         * max-h-[36px] which approximates 48% of the ~75px offers section
         */
        <img
          src={iconUrl}
          alt={`${reward.type} reward icon`}
          className='block max-h-[36px] w-auto aspect-[150/84] object-contain'
        />
      )
    }

    return null
  }

  return (
    /* Native: body columnGap: 12 - using offer-chain-body-gap token */
    <div className={`flex items-center justify-center flex-wrap gap-[var(--offer-chain-body-gap)] h-full ${className}`}>
      {rewards.map((reward, index) => (
        /* Native: bodyItem { alignItems: center, justifyContent: center } */
        <div
          key={`${reward.type}-${String(reward.amount)}-${String(index)}`}
          className='flex flex-col items-center justify-center h-full'
        >
          {getRewardIcon(reward)}
          {/* Native: fontSize: 11, fontWeight: 700, uppercase, marginTop: 4, color: white (default) */}
          <span
            className={`text-[11px] font-bold uppercase mt-[4px] text-center leading-none ${getColorClass(reward.type)}`}
          >
            {getRewardText(reward)}
          </span>
        </div>
      ))}
    </div>
  )
}
