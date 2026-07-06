/**
 * WalletWidget Component
 *
 * Displays GC and SC balances in the header.
 */

import { useWalletBalance } from '@/app/stores/core/useWalletStore'

/**
 * Renders the Wallet Widget mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function WalletWidget() {
  const { gc, sc } = useWalletBalance()

  return (
    <div className='wallet'>
      <div className='wallet__balance-wrap'>
        <div className='wallet__container' data-testid='wallet-widget'>
          <div className='wallet__labels'>
            {/* GC Balance */}
            <div className='wallet__label'>
              <div className='currency currency--gc'>
                <img alt='gold coin' src='/assets/images/icons/goldcoins.webp' />
                <span>
                  <span className='currency__name'>GC </span>
                  {gc.toLocaleString()}
                </span>
              </div>
            </div>
            {/* SC Balance */}
            <div className='wallet__label'>
              <div className='currency currency--sc'>
                <img alt='sweep coin' src='/assets/images/icons/sc.webp' />
                <span>
                  <span className='currency__name'>SC </span>
                  {sc.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WalletWidget
