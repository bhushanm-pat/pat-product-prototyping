/**
 * ResultOverlay Component - Production-faithful
 *
 * The result overlay that appears INSIDE the wheel container
 * after spin completes. Positioned absolutely at the bottom,
 * covering approximately the bottom half of the wheel.
 *
 * Production source:
 * frontend/patrianna-ui-features/packages/random-rewards/src/dialogs/RandomRewardDialog/RandomRewardContent/index.tsx
 * frontend/patrianna-ui-features/packages/random-rewards/src/dialogs/RandomRewardDialog/RandomRewardContent/styles.module.scss
 */

import type { FC, JSX } from 'react'
import { useMemo } from 'react'
import type { PrizeTableItem } from '@/app/types/random-reward'
import { Button } from '@/app/components/ui'
import { summarizeRandomRewardPrizeItem } from '@/app/randomreward-simulator/utils/randomRewardPrizeSummary'
import { formatCompact } from '@/app/utils/formatUtils'
import styles from './ResultOverlay.module.css'

interface ResultOverlayProps {
  /** The prize the user won */
  prize: PrizeTableItem
  /** Callback when user clicks claim/close */
  onClaim: () => void
  /** Callback when user clicks close (for no-win) */
  onClose: () => void
  /** Icons for prizes */
  prizeIcons?: {
    freeSpins?: string
    gc?: string
    sc?: string
    purchase?: string
  }
}

// Use centralized formatCompact for number formatting
const formatNumber = formatCompact

/**
 * Renders the Result Overlay mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ResultOverlay: FC<ResultOverlayProps> = ({ prize, onClaim, onClose, prizeIcons }) => {
  const prizeData = useMemo(() => summarizeRandomRewardPrizeItem(prize), [prize])
  const hasWon = prizeData.hasWon

  // Build currency content (GC + SC)
  const currencyContent = useMemo(() => {
    const parts: JSX.Element[] = []

    if (prizeData.gc > 0) {
      parts.push(
        <span key='gc' className={styles.contentItem}>
          {prizeIcons?.gc && <img src={prizeIcons.gc} alt='' className={styles.prizeIcon} />}
          &nbsp;{formatNumber(prizeData.gc)}
        </span>,
      )
    }

    if (prizeData.sc > 0) {
      if (parts.length > 0) {
        parts.push(<span key='plus'>&nbsp;+&nbsp;</span>)
      }
      parts.push(
        <span key='sc' className={styles.contentItem}>
          {prizeIcons?.sc && <img src={prizeIcons.sc} alt='' className={styles.prizeIcon} />}
          &nbsp;{formatNumber(prizeData.sc)}
        </span>,
      )
    }

    return parts.length > 0 ? parts : null
  }, [prizeData.gc, prizeData.sc, prizeIcons?.gc, prizeIcons?.sc])

  // No win state
  if (!hasWon) {
    return (
      <div className={styles.root}>
        <div className={styles.title}>
          <span>BETTER LUCK</span>
          <br />
          <span>NEXT TIME</span>
        </div>
        <Button data-testid='wheel-result-close' variant='action' size='md' onClick={onClose} className={styles.btn}>
          CLOSE
        </Button>
      </div>
    )
  }

  // Win state
  return (
    <div className={styles.root}>
      <div className={styles.title}>CONGRATULATIONS!</div>
      <div className={styles.subtitle}>YOU WON</div>
      <div className={styles.content}>
        {prizeData.freeSpins && prizeData.freeSpins.count > 0 && (
          <span className={styles.contentItem}>
            {prizeIcons?.freeSpins && <img src={prizeIcons.freeSpins} alt='' className={styles.prizeIcon} />}
            &nbsp;{prizeData.freeSpins.count} FREE SPINS
          </span>
        )}
        {prizeData.purchaseOffer && prizeData.purchaseOffer.discount > 0 && (
          <span className={styles.contentItem}>
            {prizeIcons?.purchase && <img src={prizeIcons.purchase} alt='' className={styles.prizeIcon} />}
            &nbsp;{prizeData.purchaseOffer.discount}% EXTRA
          </span>
        )}
        {prizeData.xp && prizeData.xp.amount > 0 && (
          <span className={styles.contentItem}>{prizeData.xp.amount} XP</span>
        )}
        {prizeData.cosmeticLabels.map((label) => (
          <span key={label} className={styles.contentItem}>
            {label}
          </span>
        ))}
        {currencyContent && <span className={styles.contentItem}>{currencyContent}</span>}
      </div>
      <Button data-testid='result-overlay-claim' variant='action' size='md' onClick={onClaim} className={styles.btn}>
        CLAIM
      </Button>
    </div>
  )
}

export default ResultOverlay
