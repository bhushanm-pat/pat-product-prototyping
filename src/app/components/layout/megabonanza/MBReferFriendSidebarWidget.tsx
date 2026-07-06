/**
 * MBReferFriendSidebarWidget — MegaBonanza Refer a Friend sidebar promotional card
 *
 * Mirrors the production native ReferAFriendWidget: a gradient-border card with a
 * bottom-anchored cowboys+coins image on the left (flex:1) and the reward copy on
 * the right ("REFER A FRIEND & GET" + gold "SC {n} FREE!").
 *
 * @see native/mobile-megabonanza/src/components/ReferAFriendWidget/index.tsx
 * @see https://storage.googleapis.com/www.megabonanza.com/en-us/megabonanza-images/refer-a-friend/sidebar-image.png
 */

import '@/app/styles/mb-refer-friend-sidebar-widget.css'
import { m as MotionEl } from 'motion/react'
import { cn } from '@/app/utils/cn'

const REFER_FRIEND_IMAGE =
  'https://storage.googleapis.com/www.megabonanza.com/en-us/megabonanza-images/refer-a-friend/sidebar-image.png'

/** Free SC granted for a successful referral (native useRafConfig scTotal). */
const RAF_SC_TOTAL = 65

interface MBReferFriendSidebarWidgetProps {
  onClick?: () => void
  className?: string
  'data-testid'?: string
}

/**
 * Renders the MegaBonanza Refer a Friend promotional sidebar widget.
 * @param props - Component props
 * @returns Refer a friend sidebar card
 */
export function MBReferFriendSidebarWidget({
  onClick,
  className,
  'data-testid': dataTestId = 'mb-refer-friend-sidebar-widget',
}: MBReferFriendSidebarWidgetProps) {
  const handleClick = () => {
    onClick?.()
  }

  return (
    <MotionEl.button
      data-testid={dataTestId}
      type='button'
      className={cn('mb-raf-widget', className)}
      onClick={handleClick}
      aria-label={`Refer a Friend and get SC ${String(RAF_SC_TOTAL)} free`}
    >
      <div className='mb-raf-widget__image-wrap'>
        <img src={REFER_FRIEND_IMAGE} alt='' aria-hidden='true' className='mb-raf-widget__image' />
      </div>

      <div className='mb-raf-widget__text'>
        <span className='mb-raf-widget__title'>REFER A FRIEND</span>
        <span className='mb-raf-widget__subtitle'>AND GET</span>
        <span className='mb-raf-widget__reward'>SC {RAF_SC_TOTAL} FREE!</span>
      </div>
    </MotionEl.button>
  )
}

MBReferFriendSidebarWidget.displayName = 'MBReferFriendSidebarWidget'
