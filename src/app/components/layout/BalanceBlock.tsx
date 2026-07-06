/**
 * BalanceBlock Component
 *
 * Displays the user's GC and SC balances with action buttons in the sidebar drawer.
 * Matches the native PlayFame MenuItems + CashBalance pattern.
 *
 * @see frontend/b2-playfame-ui/src/containers/Menu/MenuItems/index.tsx
 * @see frontend/b2-playfame-ui/src/containers/Menu/MenuItems/styles.module.scss
 * @see frontend/b2-playfame-ui/src/containers/CashBalance/index.tsx
 * @see frontend/b2-playfame-ui/src/containers/CashBalance/styles.module.scss
 * @see frontend/b2-playfame-ui/src/containers/Layouts/Layout/Header/components/LoggedIn/
 *
 * @example
 * ```tsx
 * <BalanceBlock onNavigate={() => setOpen(false)} />
 * ```
 */

import { useNavigate } from 'react-router-dom'
import { useWalletBalance } from '@/app/stores/core/useWalletStore'
import { Button } from '@/app/components/ui'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export interface BalanceBlockProps {
  /** Callback when a button triggers navigation (useful for closing drawer) */
  onNavigate?: () => void
  /** Callback when Redeem button is clicked (lifts dialog to parent) */
  onRedeemClick?: () => void
}

/* -----------------------------------------------------------------------------
 * Helper: Format currency
 * -------------------------------------------------------------------------- */

function formatCurrency(value: number, decimals = 0): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

/* -----------------------------------------------------------------------------
 * Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Balance Block mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function BalanceBlock({ onNavigate, onRedeemClick }: BalanceBlockProps) {
  const navigate = useNavigate()
  const { gc, sc } = useWalletBalance()

  /** Handle Get Coins click - navigate to shop */
  const handleGetCoins = () => {
    onNavigate?.()
    void navigate('/shop')
  }

  /** Handle Redeem click - calls parent callback to open dialog */
  const handleRedeem = () => {
    onRedeemClick?.()
  }

  return (
    <div className='balance-block'>
      {/* Title - "Your Balance" */}
      <p className='balance-block__title'>Your Balance</p>

      {/* Currency Labels - matches CashBalance sideMenuMode */}
      <div className='balance-block__labels'>
        {/* Gold Coins - matches GoldCurrency component */}
        <div className='balance-block__currency-text balance-block__currency-text--gc'>
          <img src='/assets/images/icons/goldcoins.webp' alt='gold coin icon' className='balance-block__icon' />
          <span>
            <span className='balance-block__currency-name'>GC </span>
            {formatCurrency(gc)}
          </span>
        </div>

        {/* Sweepstake Coins - matches SweepstakeCurrency component */}
        <div className='balance-block__currency-text balance-block__currency-text--sc'>
          <img src='/assets/images/icons/sc.webp' alt='sc icon' className='balance-block__icon' />
          <span>
            <span className='balance-block__currency-name'>SC </span>
            {formatCurrency(sc, 2)}
          </span>
        </div>
      </div>

      {/* Shop Buttons - matches shopBtns */}
      <div className='balance-block__shop-btns'>
        <Button
          data-testid='balance-block-redeem'
          variant='outline'
          size='md'
          onClick={handleRedeem}
          className='balance-block__shop-link'
        >
          Redeem
        </Button>
        <Button
          data-testid='balance-block-get-coins'
          variant='action'
          size='md'
          onClick={handleGetCoins}
          className='balance-block__shop-link'
        >
          Get Coins
        </Button>
      </div>
    </div>
  )
}

export default BalanceBlock
