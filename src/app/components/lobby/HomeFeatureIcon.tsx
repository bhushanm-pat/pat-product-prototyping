import { m as MotionEl } from 'motion/react'
import type { MouseEvent } from 'react'
import { usePopupOpenAnimationActions } from '@/app/stores/core/usePopupOpenAnimationStore'
import { sx } from '@/shared/utils/sx'

/**
 * HomeFeatureIcon - Pixel-accurate implementation matching PlayFame production web
 *
 * Production references:
 * - frontend/b2-playfame-ui/src/features/features-icons/FeaturesIcons.module.scss
 * - frontend/b2-playfame-ui/src/features/quest-lines/QuestLines.module.scss
 * - frontend/patrianna-ui-features/packages/chain-offers/src/widgets/homepageIcon/components/Timer/Timer.module.scss
 *
 * Visual specification (from production code):
 * - Container: 84px x 98px ($feature-icons-width x $feature-icons-height)
 * - Image: 100% width/height, object-fit contain
 *
 * - Progress bar (questlines):
 *   - Position: absolute, bottom: 30px, centered with translateX(-50%)
 *   - Width: 50px (fixed, not percentage!) from --quest-lines-entry-progress-bar-width
 *   - Height: 9px, border-radius: 4px
 *   - Background: #7A468E (--quest-lines-progress-bar-background)
 *   - Inner layer (::before): #3A125D (--quest-lines-progress-bar-before-background)
 *   - Fill (::after): #C6FF77 (--quest-lines-progress-bar-after-background)
 *
 * - Timer (chain offers & questlines):
 *   - Position: absolute, bottom: -8px, left: 50%
 *   - Transform: translate(-50%, -50%) - centers both horizontally AND shifts up
 *   - Wrapper: padding: 1px, background: #C6FF77, border-radius: 20px
 *   - Inner: min-width: 55px, height: 20px, same background
 *   - Text: color: #1d092f (dark purple), fontWeight: 900, fontSize: 16px, lineHeight: 1
 *
 * - Claim button (replaces timer when rewards are unclaimed):
 *   - Same position as timer
 *   - Red background with white text
 */

interface HomeFeatureIconProps {
  /** Image source URL for the icon */
  imageSrc: string
  /** Alt text for the icon image */
  imageAlt: string
  /** Short display label (brands with textless badge art show it via CSS) */
  label?: string
  /** Click handler */
  onClick?: () => void
  /** Progress value 0-100 (optional, shows progress bar if provided) */
  progress?: number
  /** Timer display text (optional, shows timer if provided) */
  timerText?: string
  /** Claim button text (optional, shows red claim button instead of timer if provided) */
  claimButtonText?: string
  /** Badge content (optional, shows a badge in top-right corner) */
  badge?: {
    icon?: string
    text: string | number
  }
  /** Override the default data-testid for e2e differentiation */
  'data-testid'?: string
}

/**
 * Renders the Home Feature Icon mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const HomeFeatureIcon = ({
  imageSrc,
  imageAlt,
  label,
  onClick,
  progress,
  timerText,
  claimButtonText,
  badge,
  'data-testid': testId,
}: HomeFeatureIconProps) => {
  const { captureOrigin } = usePopupOpenAnimationActions()
  const showProgress = typeof progress === 'number'
  const showTimer = timerText != null && !claimButtonText
  const showClaimButton = !!claimButtonText
  const hasBadgeText = typeof badge?.text === 'number' || (typeof badge?.text === 'string' && badge.text.length > 0)
  const showBadge = !!badge && (hasBadgeText || !!badge.icon)

  // Record the icon center so a popup opened by this click can launch from it.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    captureOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
    onClick?.()
  }

  return (
    <MotionEl.button
      data-testid={testId ?? 'home-feature-icon'}
      type='button'
      onClick={handleClick}
      className='home-feature-icon'
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      style={{
        /* Native: root { width: ICON_WIDTH (84px), height: ICON_HEIGHT (98px), justifyContent: center, alignItems: center } */
        width: 'var(--home-icon-width)',
        height: 'var(--home-icon-height)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        background: 'transparent',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
      }}
    >
      {/* Native: image { width: 100%, height: 100%, resizeMode: contain } */}
      <img
        src={imageSrc}
        alt={imageAlt}
        draggable={false}
        style={sx({
          width: '100%',
          height: '100%',
          objectFit: 'contain',
        })}
      />

      {/* Feature label — hidden by default; brands whose badge art carries no
          baked text (MB) reveal it via brand-scoped CSS */}
      <span className='home-feature-icon__label' aria-hidden='true'>
        {label ?? imageAlt}
      </span>

      {/* Badge - Top Right Corner */}
      {showBadge && (
        <div
          data-testid='home-feature-icon-badge'
          className='home-feature-icon__badge'
          style={sx({
            position: 'absolute',
            top: '0',
            right: '-4px',
            background: 'var(--color-surface-overlay)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border-subtle)',
            borderRadius: '12px',
            padding: '2px 6px',
            fontSize: '10px',
            fontWeight: 'bold',
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            gap: '2px',
            boxShadow: 'var(--shadow-card)',
          })}
        >
          {badge.icon && <span style={sx({ fontSize: '10px' })}>{badge.icon}</span>}
          <span>{badge.text}</span>
        </div>
      )}

      {/* Progress Bar - Production: QuestLinesEntryLayout.module.scss + QuestLines.module.scss
          Uses fixed 50px width, 4px border-radius, with inner ::before layer */}
      {showProgress && (
        <div
          data-testid='home-feature-icon-progress'
          className='home-feature-icon__progress'
          style={{
            position: 'absolute',
            bottom: 'var(--home-icon-progress-bottom)',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'var(--home-icon-progress-width)',
            height: 'var(--home-icon-progress-height)',
            borderRadius: 'var(--home-icon-progress-border-radius)',
            backgroundColor: 'var(--color-home-icon-progress-bg)',
            border: '1px solid var(--color-home-icon-progress-border)',
            overflow: 'hidden',
            zIndex: 1,
          }}
        >
          {/* Inner background layer - Production: ::before with darker background */}
          <div
            className='home-feature-icon__progress-before'
            style={{
              position: 'absolute',
              inset: '1px',
              borderRadius: 'inherit',
              backgroundColor: 'var(--color-home-icon-progress-before-bg)',
            }}
          />
          {/* Progress Fill - Production: ::after with green fill */}
          <div
            data-testid='home-feature-icon-progress-fill'
            className='home-feature-icon__progress-fill'
            style={{
              position: 'absolute',
              top: '1px',
              left: '1px',
              bottom: '1px',
              width: `calc(${String(progress)}% - 2px)`,
              borderRadius: 'var(--home-icon-progress-fill-radius)',
              backgroundColor: 'var(--color-home-icon-progress-fill)',
              zIndex: 1,
              transition: 'width 0.2s',
            }}
          />
        </div>
      )}

      {/* Timer Badge - Production uses double-layer structure:
          Outer wrapper (timerBlock): provides padding and background for border effect
          Inner element (time): contains the actual timer text with same background color
          Production: .timerContainer { bottom: -8px; transform: translate(-50%, -50%); left: 50% } */}
      {showTimer && (
        <div
          data-testid='home-feature-icon-timer'
          className='home-feature-icon__timer-wrapper'
          style={{
            position: 'absolute',
            bottom: 'var(--home-icon-timer-bottom)',
            left: '50%',
            /* Production uses translate(-50%, -50%) which shifts up by half the element height */
            transform: 'translate(-50%, -50%)',
            /* Wrapper padding creates the "border" effect */
            padding: 'var(--home-icon-timer-wrapper-padding)',
            background: 'var(--color-home-icon-timer-border, var(--color-home-icon-timer-bg))',
            borderRadius: 'var(--home-icon-timer-border-radius)',
            whiteSpace: 'nowrap',
          }}
        >
          {/* Inner timer element - Production: Timer.module.scss .time */}
          <div
            className='home-feature-icon__timer'
            style={{
              minWidth: 'var(--home-icon-timer-min-width)',
              height: 'var(--home-icon-timer-height)',
              borderRadius: 'var(--home-icon-timer-border-radius)',
              background: 'var(--gradient-home-icon-timer, var(--color-home-icon-timer-bg))',
              paddingLeft: 'var(--home-icon-timer-padding-x)',
              paddingRight: 'var(--home-icon-timer-padding-x)',
              paddingTop: 'var(--home-icon-timer-padding-y)',
              paddingBottom: 'var(--home-icon-timer-padding-y)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Timer Text - Production: color #1d092f (dark purple), fontWeight 900, fontSize 16px */}
            <span
              className='home-feature-icon__timer-text'
              style={sx({
                color: 'var(--color-home-icon-timer-text)',
                fontWeight: 'var(--home-icon-timer-font-weight)',
                fontSize: 'var(--home-icon-timer-font-size)',
                textAlign: 'center',
                width: '100%',
                fontVariantNumeric: 'tabular-nums',
                lineHeight: 'var(--home-icon-timer-line-height)',
              })}
            >
              {timerText}
            </span>
          </div>
        </div>
      )}

      {/* Claim Button (replaces timer when rewards are unclaimed). */}
      {showClaimButton && (
        <div
          data-testid='home-feature-icon-claim'
          className='home-feature-icon__claim-button'
          style={{
            position: 'absolute',
            bottom: 'var(--home-icon-timer-bottom)',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            padding: 'var(--home-icon-timer-wrapper-padding)',
            background: 'var(--color-home-icon-claim-bg, var(--color-claim-button))',
            borderRadius: 'var(--home-icon-timer-border-radius)',
            whiteSpace: 'nowrap',
          }}
        >
          <div
            style={{
              minWidth: 'var(--home-icon-timer-min-width)',
              height: 'var(--home-icon-timer-height)',
              borderRadius: 'var(--home-icon-timer-border-radius)',
              background: 'var(--color-home-icon-claim-bg, var(--color-claim-button))',
              paddingLeft: 'var(--home-icon-timer-padding-x)',
              paddingRight: 'var(--home-icon-timer-padding-x)',
              paddingTop: 'var(--home-icon-timer-padding-y)',
              paddingBottom: 'var(--home-icon-timer-padding-y)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              style={sx({
                color: 'var(--color-action-text)',
                fontWeight: 'var(--home-icon-timer-font-weight)',
                fontSize: 'var(--home-icon-timer-font-size)',
                textAlign: 'center',
                width: '100%',
                lineHeight: 'var(--home-icon-timer-line-height)',
                textTransform: 'uppercase',
              })}
            >
              {claimButtonText}
            </span>
          </div>
        </div>
      )}
    </MotionEl.button>
  )
}
