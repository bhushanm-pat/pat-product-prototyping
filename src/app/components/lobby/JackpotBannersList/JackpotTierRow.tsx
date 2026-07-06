import { JackpotTier, JackpotType, TIER_LABELS, CURRENCY_LABELS } from './mockJackpotData'
import { sx } from '@/shared/utils/sx'

interface JackpotTierRowProps {
  type: JackpotType
  tier: JackpotTier
  amount: number
  lastWon: string
  decimalPoints?: number
  withBorder?: boolean
}

/**
 * JackpotTierRow - A row displaying a single jackpot tier
 *
 * Native PlayFame styling (components/styles.ts):
 * - root: paddingVertical: 8
 * - jackpotBorder: borderBottomColor: theme.cardLightBackground (#4e187c), borderBottomWidth: 1
 * - jackpotTitle: fontSize: 12, lineHeight: 17, fontWeight: 400
 * - grandLabel: fontSize: 16, lineHeight: 22
 * - jackpotAmount: fontSize: 20, lineHeight: 20, fontWeight: 600, color: white
 * - grandAmount: fontSize: 24, lineHeight: 24, fontWeight: 600, color: white
 * - baseText: fontSize: 10, lineHeight: 14, color: theme.linkDark (#CEB6D8)
 * - baseWhiteText: fontSize: 10, lineHeight: 14, color: white
 */
export const JackpotTierRow = ({
  type,
  tier,
  amount,
  lastWon,
  decimalPoints = 0,
  withBorder = false,
}: JackpotTierRowProps) => {
  const tierLabel = TIER_LABELS[tier]
  const currencyLabel = CURRENCY_LABELS[type]
  const isGrand = tier === 'grand'

  // Format amount with commas and optional decimals
  const formattedAmount = amount.toLocaleString('en-US', {
    minimumFractionDigits: decimalPoints,
    maximumFractionDigits: decimalPoints,
  })

  // Tier color mapping to CSS variables (matches PlayFame jackpotColors)
  const tierColorVar = `var(--color-jackpot-${tier})`

  return (
    <div
      className='py-2'
      style={sx({
        borderBottomWidth: withBorder ? 1 : 0,
        borderBottomStyle: 'solid',
        borderBottomColor: 'var(--color-jackpot-border)',
      })}
    >
      {/* Tier Name - e.g., "SC GRAND" */}
      {/* Native: jackpotTitle fontSize: 12, lineHeight: 17, fontWeight: 400 */}
      {/* Native: grandLabel fontSize: 16, lineHeight: 22 */}
      <div
        className={isGrand ? 'text-[16px] leading-[22px]' : 'text-[12px] leading-[17px]'}
        style={sx({ color: tierColorVar, fontWeight: 400 })}
      >
        {type} {tierLabel}
      </div>

      {/* Last Won - muted text */}
      {/* Native: baseText fontSize: 10, lineHeight: 14, color: linkDark (#CEB6D8) */}
      {lastWon && (
        <div
          className='text-[10px] leading-[14px]'
          style={sx({ color: 'var(--color-jackpot-last-won)', fontWeight: 400 })}
        >
          Last won {lastWon}
        </div>
      )}

      {/* Amount - large number */}
      {/* Native: jackpotAmount fontSize: 20, lineHeight: 20, fontWeight: 600 */}
      {/* Native: grandAmount fontSize: 24, lineHeight: 24, fontWeight: 600 */}
      <div
        className={isGrand ? 'text-[24px] leading-[24px]' : 'text-[20px] leading-[20px]'}
        style={sx({ color: 'white', fontWeight: 600 })}
      >
        {formattedAmount}
      </div>

      {/* Currency Label */}
      {/* Native: baseWhiteText fontSize: 10, lineHeight: 14, color: white */}
      <div className='text-[10px] leading-[14px]' style={sx({ color: 'white', fontWeight: 400 })}>
        {currencyLabel}
      </div>
    </div>
  )
}
