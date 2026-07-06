import { Button } from '@/app/components/ui/Button/Button'
import { JackpotTierRow } from './JackpotTierRow'
import { JackpotData, JackpotTier, JackpotType } from './mockJackpotData'
import { sx } from '@/shared/utils/sx'

/**
 * JackpotBanner - Displays a jackpot card with tier amounts
 *
 * Native PlayFame styling (JackpotBanner/styles.ts):
 * - root: marginTop: 30, marginBottom: 30, zIndex: 1, position: relative
 * - bannerWrap: overflow: hidden, paddingTop: 30, padding: 16, backgroundColor: theme.jackpotBackground (#3a1f58), borderRadius: 8
 * - jackpotImage: width: 60%, left: 8, top: -44, position: absolute
 * - currencyImage: width: 20%, right: 4, top: -60, position: absolute
 * - bottomButtons: flexDirection: row, justifyContent: flex-end, columnGap: 6
 *
 * Native uses [...jackpotTotals].reverse() to display grand→major→minor→mini
 * Border on all items EXCEPT the last one after reverse
 */

// Original data order, will be reversed for display: grand→major→minor→mini
const TIER_ORDER: JackpotTier[] = ['mini', 'minor', 'major', 'grand']

interface JackpotBannerProps {
  type: JackpotType
  data: JackpotData
  decimalPoints?: number
  withMoreInfo?: boolean
}

/**
 * Renders the Jackpot Banner mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const JackpotBanner = ({ type, data, decimalPoints = 0, withMoreInfo = true }: JackpotBannerProps) => {
  // Image paths - matches PlayFame: ${imgPath}/jackpots/${sc ? 'sc' : 'gc'}.png
  const titleImage = `/assets/images/lobby/jackpot-title-${type.toLowerCase()}.webp`
  const coinImage = `/assets/images/lobby/${type.toLowerCase()}-coin-large.webp`

  // Reverse array like native: [...jackpotTotals].reverse()
  const reversedTiers = [...TIER_ORDER].reverse()

  return (
    // Native: root { marginTop: 30, marginBottom: 30, zIndex: 1, position: relative }
    <div className='relative flex-shrink-0' style={sx({ marginTop: 30, marginBottom: 30, zIndex: 1 })}>
      {/* Images are OUTSIDE bannerWrap (siblings, not children) so they aren't clipped by overflow:hidden */}
      {/* Positioned to overlap top edge of banner - partially above, partially inside */}
      <img
        src={titleImage}
        alt={`${type} Jackpot`}
        style={sx({
          width: '50%',
          maxWidth: 160,
          objectFit: 'contain',
          position: 'absolute',
          left: 8,
          top: -14,
          zIndex: 2,
        })}
        onError={(e) => {
          e.currentTarget.style.display = 'none'
        }}
      />

      <img
        src={coinImage}
        alt={`${type} Coin`}
        style={sx({
          width: 56,
          height: 60,
          objectFit: 'contain',
          position: 'absolute',
          right: 4,
          top: -20,
          zIndex: 2,
        })}
        onError={(e) => {
          e.currentTarget.style.display = 'none'
        }}
      />

      {/* Native: bannerWrap { overflow: hidden, padding: 16, backgroundColor: theme.jackpotBackground, borderRadius: 8 } */}
      <div
        className='relative overflow-hidden'
        style={sx({
          padding: 16,
          paddingBottom: 50,
          backgroundColor: 'var(--color-jackpot-background)',
          borderRadius: 8,
          minWidth: 280,
        })}
      >
        {/* Jackpot Tiers - reversed array, border on all except last */}
        <div>
          {reversedTiers.map((tier, index) => (
            <JackpotTierRow
              key={tier}
              type={type}
              tier={tier}
              amount={data[tier].amount}
              lastWon={data[tier].lastWon}
              decimalPoints={decimalPoints}
              // Native: withBorder={index !== jackpotTotals.length - 1}
              // Border on all except last item in reversed array
              withBorder={index !== reversedTiers.length - 1}
            />
          ))}
        </div>

        {/* Native: bottomButtons { flexDirection: row, justifyContent: flex-end, alignItems: center, columnGap: 6 } */}
        {withMoreInfo && (
          <div className='absolute right-4 flex items-center' style={sx({ bottom: 10, columnGap: 6 })}>
            <Button variant='outline' size='sm' className='min-w-[78px] h-8 px-3 text-xs font-bold rounded-full'>
              MORE INFO
            </Button>
            <Button variant='action' size='sm' className='min-w-[78px] h-8 px-3 text-xs font-bold rounded-full'>
              OPT IN
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
