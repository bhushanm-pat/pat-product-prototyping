/**
 * RewardContent Component - Production-faithful
 *
 * The main result view displayed after a wheel spin completes.
 * Shows the prize(s) won with themed styling.
 *
 * Matches production implementation from:
 * frontend/patrianna-ui-features/packages/random-rewards/src/figma-wheel/components/RewardContent/index.tsx
 */

import { useMemo } from 'react'
import { m, LazyMotion, domAnimation } from 'motion/react'

import type { RewardContentProps } from './types'
import {
  PrizeBox,
  ThemedButton,
  GCPrize,
  SCPrize,
  FSPrize,
  POPrize,
  XPPrize,
  PlusSign,
  NoWinDisplay,
} from './components'
import { getPrizeTextStyle } from './utils'
import { summarizeRandomRewardPrizeItem } from '@/app/randomreward-simulator/utils/randomRewardPrizeSummary'
import { must } from '@/shared/utils/guards'

/**
 * Renders the Reward Content mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function RewardContent({ theme, winningPrize, headerImages, prizeIcons, onClose, onClaim }: RewardContentProps) {
  const prizeGroups = useMemo(() => summarizeRandomRewardPrizeItem(winningPrize), [winningPrize])

  const hasWon = prizeGroups.hasWon
  const hasMainPrize = prizeGroups.gc > 0 || prizeGroups.sc > 0
  const hasPurchaseOffer = prizeGroups.purchaseOffer !== null
  const cosmeticLabels = prizeGroups.cosmeticLabels
  const rewardsTheme = theme
  const selectedHeaderImage = hasWon ? headerImages?.success : headerImages?.fail
  const cosmeticTextStyle = getPrizeTextStyle(rewardsTheme.prizes.texts.xp)

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className='w-full max-w-[480px] max-h-full p-6 overflow-y-auto scrollbar-hide relative'
      >
        {/* Header image - success/fail state */}
        {selectedHeaderImage && (
          <div className='flex justify-center items-center mb-6'>
            <img
              src={selectedHeaderImage}
              alt={hasWon ? 'You Won!' : 'No Win'}
              className='max-w-full h-auto object-contain'
              style={{ maxHeight: '80px' }}
            />
          </div>
        )}

        {/* If no applicable header image, show text header */}
        {!selectedHeaderImage && (
          <div className='flex justify-center items-center mb-6'>
            <h2
              className={`text-2xl font-bold ${hasWon ? 'text-[var(--color-coverage-excellent-light)]' : 'text-[var(--color-coverage-restricted)]'}`}
            >
              {hasWon ? 'Congratulations!' : 'Better Luck Next Time'}
            </h2>
          </div>
        )}

        {/* Result content */}
        <div className='flex flex-col gap-4 items-center w-full box-border'>
          {/* No Win Display */}
          {!hasWon && <NoWinDisplay theme={rewardsTheme} onClose={onClose} />}

          {/* Purchase Offer Prize - Special layout */}
          {hasWon && hasPurchaseOffer && (
            <>
              <PrizeBox background={rewardsTheme.backgrounds.default}>
                <POPrize
                  discount={must(prizeGroups.purchaseOffer).discount}
                  iconUrl={prizeIcons?.purchase}
                  theme={rewardsTheme}
                />
              </PrizeBox>
              <ThemedButton data-testid='wheel-reward-spin-again' theme={rewardsTheme} onClick={onClaim || onClose}>
                Claim Offer
              </ThemedButton>
            </>
          )}

          {/* Currency and other prizes */}
          {hasWon && !hasPurchaseOffer && (
            <>
              {/* Main currency prizes - GC and SC */}
              {hasMainPrize && (
                <PrizeBox background={rewardsTheme.backgrounds.highlight}>
                  {prizeGroups.gc > 0 && (
                    <GCPrize amount={prizeGroups.gc} iconUrl={prizeIcons?.gc} theme={rewardsTheme} />
                  )}

                  {prizeGroups.gc > 0 && prizeGroups.sc > 0 && <PlusSign theme={rewardsTheme} />}

                  {prizeGroups.sc > 0 && (
                    <SCPrize amount={prizeGroups.sc} iconUrl={prizeIcons?.sc} theme={rewardsTheme} />
                  )}
                </PrizeBox>
              )}

              {/* Free Spins Prize */}
              {prizeGroups.freeSpins && (
                <PrizeBox background={rewardsTheme.backgrounds.default}>
                  <FSPrize count={prizeGroups.freeSpins.count} theme={rewardsTheme} />
                </PrizeBox>
              )}

              {/* XP Prize */}
              {prizeGroups.xp && (
                <PrizeBox background={rewardsTheme.backgrounds.default}>
                  <XPPrize amount={prizeGroups.xp.amount} name={prizeGroups.xp.name} theme={rewardsTheme} />
                </PrizeBox>
              )}

              {cosmeticLabels.map((label) => (
                <PrizeBox key={label} background={rewardsTheme.backgrounds.default}>
                  <span style={{ ...cosmeticTextStyle, fontWeight: 700 }}>{label}</span>
                </PrizeBox>
              ))}

              {/* Claim/Close Button */}
              <ThemedButton data-testid='wheel-reward-claim' theme={rewardsTheme} onClick={onClaim || onClose}>
                {onClaim ? 'Claim' : 'Close'}
              </ThemedButton>
            </>
          )}
        </div>
      </m.div>
    </LazyMotion>
  )
}

export default RewardContent
