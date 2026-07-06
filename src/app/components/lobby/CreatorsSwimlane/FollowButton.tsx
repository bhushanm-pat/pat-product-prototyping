import { m as MotionEl } from 'motion/react'

/**
 * FollowButton
 *
 * Toggle button for following/unfollowing a creator. Shows "Follow" when
 * not following and "Following" when already following. Styling changes
 * based on the follow state.
 *
 * @param props - Component props
 * @param props.isFollowing - Whether the user is currently following
 * @param props.onClick - Click handler for toggling follow state
 * @param props.disabled - Whether the button is disabled
 *
 * @returns Button element with follow/following state
 *
 * @see frontend/patrianna-ui-features/packages/creators-core/src/containers/CreatorWidget/components/CreatorInfo/FollowCreatorToggle/
 */

interface FollowButtonProps {
  /** Whether the user is currently following this creator */
  isFollowing: boolean
  /** Click handler for toggling follow state */
  onClick: (e: React.MouseEvent) => void
  /** Whether the button is disabled */
  disabled?: boolean
}

/**
 * Renders the Follow Button mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function FollowButton({ isFollowing, onClick, disabled = false }: FollowButtonProps) {
  const buttonClasses = ['creator-follow-btn', isFollowing && 'creator-follow-btn--following'].filter(Boolean).join(' ')

  return (
    <MotionEl.button
      data-testid='follow-button'
      type='button'
      className={buttonClasses}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={isFollowing}
    >
      {isFollowing ? 'Following' : 'Follow'}
    </MotionEl.button>
  )
}
