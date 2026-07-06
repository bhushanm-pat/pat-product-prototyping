import { Gift } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import type { BrandPromotionsPageSlotProps } from '@/app/brands/_slotTypes'

import { PlayFamePageShell } from './PlayFamePageShell'

const PLAYFAME_PROMOS = ['Welcome Bonus', 'Daily Spin', 'VIP Rewards', 'Refer a Friend']

/**
 * PlayFame promotions baseline.
 *
 * @param props - Route params for the current promotion page
 * @returns PlayFame promotions list/detail mock
 *
 * @example
 * ```tsx
 * <PlayFamePromotionsPage promoId='welcome-bonus' />
 * ```
 */
export function PlayFamePromotionsPage({ promoId }: BrandPromotionsPageSlotProps) {
  const navigate = useNavigate()

  return (
    <PlayFamePageShell title='Promotions' showBack playfameHeader='default' activeNav='promotions'>
      <div className='p-4 space-y-4'>
        <div className='bg-surface-elevated rounded-xl p-6 text-center'>
          <div className='text-4xl mb-4'>
            <Gift size={40} className='text-accent mx-auto' />
          </div>
          <h1 className='text-xl font-bold text-text-primary mb-2'>
            {promoId ? `Promotion: ${promoId}` : 'All Promotions'}
          </h1>
          <p className='text-text-secondary'>This page would display promotion content from the CMS.</p>
        </div>

        <div className='bg-surface-elevated rounded-xl p-4'>
          <h2 className='font-semibold text-text-primary mb-3'>Featured Promotions</h2>
          <div className='space-y-3'>
            {PLAYFAME_PROMOS.map((promo) => (
              <div
                data-testid='promotions-offer-card'
                key={promo}
                className='flex items-center gap-3 p-3 bg-surface-base rounded-lg cursor-pointer hover:bg-surface-hover transition-colors'
                onClick={() => {
                  void navigate(`/promotions/${promo.toLowerCase().replace(/\s+/g, '-')}`)
                }}
              >
                <div className='w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center'>
                  <Gift size={20} className='text-accent' />
                </div>
                <span className='text-text-primary font-medium'>{promo}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PlayFamePageShell>
  )
}

export default PlayFamePromotionsPage
