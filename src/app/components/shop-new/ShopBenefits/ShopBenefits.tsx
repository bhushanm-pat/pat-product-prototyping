/**
 * ShopBenefits Component
 *
 * Compact trust bar for all Gold Coin packages.
 *
 * @returns Benefits bar for the shop page
 *
 * @example
 * ```tsx
 * <ShopBenefits />
 * ```
 */

import { Gift, Headphones, LockKeyhole } from 'lucide-react'
import './ShopBenefits.css'

/**
 * Renders the Shop Benefits mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function ShopBenefits() {
  return (
    <div className='sn-benefits'>
      <span className='sn-benefits__label'>Included with coin packages</span>
      <div className='sn-benefits__items'>
        <div className='sn-benefits__item'>
          <LockKeyhole className='sn-benefits__icon' aria-hidden='true' strokeWidth={2.4} />
          <span className='sn-benefits__text'>Secure checkout</span>
        </div>
        <div className='sn-benefits__item'>
          <Gift className='sn-benefits__icon' aria-hidden='true' strokeWidth={2.4} />
          <span className='sn-benefits__text'>Free SC included</span>
        </div>
        <div className='sn-benefits__item'>
          <Headphones className='sn-benefits__icon' aria-hidden='true' strokeWidth={2.4} />
          <span className='sn-benefits__text'>Live support</span>
        </div>
      </div>
    </div>
  )
}
