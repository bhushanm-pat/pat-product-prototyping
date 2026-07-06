import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { Button } from '@/app/components/ui/Button'

import { JACKPOTA_REWARD_EMPTY_ICON } from './JackpotaLayoutData'

interface JackpotaRewardDrawerProps {
  isOpen: boolean
  onClose: () => void
}

/**
 * Renders the Jackpota Reward Drawer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaRewardDrawer({ isOpen, onClose }: JackpotaRewardDrawerProps) {
  const navigate = useNavigate()

  const handleShopOpen = () => {
    onClose()
    void navigate('/gold-coins')
  }

  return (
    <>
      <Button
        data-testid='jackpota-reward-drawer-backdrop'
        type='button'
        variant='ghost'
        size='xs'
        className={`jackpota-reward-drawer__backdrop${isOpen ? ' jackpota-reward-drawer__backdrop--open' : ''}`}
        aria-label='Close rewards'
        tabIndex={isOpen ? 0 : -1}
        onClick={onClose}
      />
      <aside
        data-testid='jackpota-reward-drawer'
        className={`jackpota-reward-drawer${isOpen ? ' jackpota-reward-drawer--open' : ''}`}
        aria-hidden={!isOpen}
        aria-label='My Rewards'
        role='dialog'
        aria-modal={true}
      >
        <div className='jackpota-reward-drawer__header'>
          <h3 className='jackpota-reward-drawer__title'>My Rewards</h3>
          <Button
            data-testid='jackpota-reward-drawer-close'
            type='button'
            variant='ghost'
            size='xs'
            className='jackpota-reward-drawer__close'
            aria-label='Close rewards'
            onClick={onClose}
          >
            <X size={20} />
          </Button>
        </div>

        <div className='jackpota-reward-drawer__content jackpota-reward-drawer__content--empty'>
          <img src={JACKPOTA_REWARD_EMPTY_ICON} alt='menu reward empty' className='jackpota-reward-drawer__empty-img' />
          <p className='jackpota-reward-drawer__empty-text'>No rewards available right now.</p>
          <hr className='jackpota-reward-drawer__divider' />
          <Button
            data-testid='jackpota-reward-drawer-shop'
            type='button'
            variant='ghost'
            size='sm'
            className='jackpota-reward-drawer__shop'
            onClick={handleShopOpen}
          >
            <span>Get Coins</span>
          </Button>
        </div>
      </aside>
    </>
  )
}

export default JackpotaRewardDrawer
