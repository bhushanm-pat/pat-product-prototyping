import { CircularProgress } from './CircularProgress'
import { m as MotionEl } from 'motion/react'
import { sx } from '@/shared/utils/sx'

/** Standardized widget size for in-game header icons (44px height) */
const WIDGET_SIZE = 44
/** SVG dimensions for progress ring - matches WIDGET_SIZE */
const SVG_SIZE = 44
/** Icon content size - fills the full container */
const ICON_SIZE = 44

interface InPlayHeaderIconViewProps {
  'data-testid': string
  icon: string
  alt: string
  progressValue: number
  displayTimerText?: string
  claimButtonText?: string
  showTimer: boolean
  showClaimButton: boolean
  showProgressRing: boolean
  enableFlip: boolean
  isFlipped: boolean
  onClick?: () => void
  isPlaceholder: boolean
  placeholderText: string
}

interface ProgressRingLayerProps {
  progressValue: number
}

interface FlipContentProps {
  icon: string
  alt: string
  progressValue: number
  enableFlip: boolean
  isFlipped: boolean
  isPlaceholder: boolean
  placeholderText: string
}

interface FrontIconFaceProps {
  icon: string
  alt: string
  isPlaceholder: boolean
  placeholderText: string
}

interface PlaceholderIconFaceProps {
  text: string
}

interface BackPercentageFaceProps {
  progressValue: number
}

interface BadgeProps {
  text: string
}

function ProgressRingLayer({ progressValue }: ProgressRingLayerProps) {
  return (
    <div
      className='absolute flex items-center justify-center pointer-events-none'
      style={sx({
        width: SVG_SIZE,
        height: SVG_SIZE,
        zIndex: 2,
      })}
    >
      <CircularProgress progress={progressValue} size={SVG_SIZE} strokeWidth={4} gapAngle={90} />
    </div>
  )
}

function FlipContent({
  icon,
  alt,
  progressValue,
  enableFlip,
  isFlipped,
  isPlaceholder,
  placeholderText,
}: FlipContentProps) {
  return (
    <div
      className='relative flex items-center justify-center'
      style={sx({
        width: ICON_SIZE,
        height: ICON_SIZE,
        zIndex: 1,
        perspective: '1000px',
      })}
    >
      <div
        style={sx({
          position: 'relative',
          width: '100%',
          height: '100%',
          transformStyle: 'preserve-3d',
          transition: 'transform 0.8s cubic-bezier(0.68, -0.55, 0.27, 1.55)',
          transform: enableFlip && isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          willChange: 'transform',
        })}
      >
        <FrontIconFace icon={icon} alt={alt} isPlaceholder={isPlaceholder} placeholderText={placeholderText} />
        <BackPercentageFace progressValue={progressValue} />
      </div>
    </div>
  )
}

function FrontIconFace({ icon, alt, isPlaceholder, placeholderText }: FrontIconFaceProps) {
  return (
    <div
      style={sx({
        position: 'absolute',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backfaceVisibility: 'hidden',
        transform: 'rotateY(0deg) translateZ(0)',
      })}
    >
      {isPlaceholder ? (
        <PlaceholderIconFace text={placeholderText} />
      ) : (
        <img
          src={icon}
          alt={alt}
          className='rounded-full'
          style={sx({
            width: `${String(ICON_SIZE)}px`,
            height: `${String(ICON_SIZE)}px`,
            objectFit: 'cover',
          })}
          onError={(e) => {
            e.currentTarget.style.display = 'none'
            const placeholder = e.currentTarget.nextElementSibling as HTMLElement | null
            if (placeholder !== null) placeholder.style.display = 'flex'
          }}
        />
      )}
      {!isPlaceholder && (
        <div
          className='w-full h-full rounded-full flex items-center justify-center'
          style={sx({
            display: 'none',
            position: 'absolute',
            backgroundColor: 'var(--color-base-20)',
          })}
        >
          <span className='text-[8px] text-center leading-tight px-1' style={sx({ color: 'var(--color-text-muted)' })}>
            {alt}
          </span>
        </div>
      )}
    </div>
  )
}

function PlaceholderIconFace({ text }: PlaceholderIconFaceProps) {
  return (
    <div
      className='w-full h-full rounded-full flex items-center justify-center'
      style={sx({
        backgroundColor: 'var(--color-base-20)',
      })}
    >
      <span className='text-[8px] text-center leading-tight px-1' style={sx({ color: 'var(--color-text-muted)' })}>
        {text}
      </span>
    </div>
  )
}

function BackPercentageFace({ progressValue }: BackPercentageFaceProps) {
  return (
    <div
      style={sx({
        position: 'absolute',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backfaceVisibility: 'hidden',
        transform: 'rotateY(180deg)',
        backgroundColor: 'var(--color-base-10)',
        borderRadius: '50%',
      })}
    >
      <span
        className='font-bold'
        style={sx({
          fontSize: '14px',
          color: 'var(--color-text-primary)',
          textShadow: '0 1px 3px rgba(0, 0, 0, 0.5)',
          WebkitTextStroke: '0.5px var(--color-base-5)',
        })}
      >
        {Math.round(progressValue)}%
      </span>
    </div>
  )
}

function TimerBadge({ text }: BadgeProps) {
  return (
    <div
      className='flex items-center justify-center whitespace-nowrap'
      style={sx({
        position: 'absolute',
        zIndex: 2,
        left: '50%',
        bottom: '-2px',
        transform: 'translateX(-50%)',
        minWidth: `${String(WIDGET_SIZE)}px`,
        borderRadius: '20px',
        paddingLeft: '3px',
        paddingRight: '3px',
        paddingTop: '1px',
        paddingBottom: '1px',
        backgroundColor: 'var(--color-home-icon-timer-bg)',
      })}
    >
      <span
        style={sx({
          fontSize: '10px',
          fontWeight: 'bold',
          color: 'var(--color-surface-canvas)',
          fontVariantNumeric: 'tabular-nums',
        })}
      >
        {text}
      </span>
    </div>
  )
}

function ClaimBadge({ text }: BadgeProps) {
  return (
    <div
      className='flex items-center justify-center whitespace-nowrap'
      style={sx({
        position: 'absolute',
        zIndex: 2,
        left: '50%',
        bottom: '-2px',
        transform: 'translateX(-50%)',
        minWidth: `${String(WIDGET_SIZE)}px`,
        borderRadius: '20px',
        paddingLeft: '4px',
        paddingRight: '4px',
        paddingTop: '1px',
        paddingBottom: '1px',
        backgroundColor: 'var(--color-claim-button)',
      })}
    >
      <span
        style={sx({
          fontSize: '10px',
          fontWeight: 'bold',
          color: 'var(--color-action-text)',
          textTransform: 'uppercase',
        })}
      >
        {text}
      </span>
    </div>
  )
}

/**
 * Renders the presentational layers for an in-play header icon.
 *
 * @param props - Pre-derived values from the InPlayHeaderIcon orchestrator.
 * @param props.data-testid - Stable test id applied to the icon button.
 * @param props.icon - Public image source for the front icon face.
 * @param props.alt - Accessible label and image alt text for the icon.
 * @param props.progressValue - Numeric progress value used by the ring and percentage face.
 * @param props.displayTimerText - Compact timer text shown in the timer badge.
 * @param props.claimButtonText - Claim badge text shown when claim state takes precedence.
 * @param props.showTimer - Whether the timer badge should render.
 * @param props.showClaimButton - Whether the claim badge should render.
 * @param props.showProgressRing - Whether the progress ring should render.
 * @param props.enableFlip - Whether the flip transform is enabled.
 * @param props.isFlipped - Current flip state computed by the animation hook.
 * @param props.onClick - Optional button click handler owned by the caller.
 * @param props.isPlaceholder - Whether to render placeholder copy instead of the image face.
 * @param props.placeholderText - Placeholder copy for the front icon face.
 * @returns The in-play header icon button with ring, flip content, and status badge layers.
 */
export function InPlayHeaderIconView({
  'data-testid': testId,
  icon,
  alt,
  progressValue,
  displayTimerText,
  claimButtonText,
  showTimer,
  showClaimButton,
  showProgressRing,
  enableFlip,
  isFlipped,
  onClick,
  isPlaceholder,
  placeholderText,
}: InPlayHeaderIconViewProps) {
  return (
    <MotionEl.button
      data-testid={testId}
      type='button'
      aria-label={alt}
      onClick={onClick}
      className='relative flex flex-col items-center bg-transparent border-none cursor-pointer'
      style={sx({
        width: WIDGET_SIZE,
        height: WIDGET_SIZE,
        flexShrink: 0,
      })}
    >
      <div
        className='relative flex items-center justify-center'
        style={sx({
          width: SVG_SIZE,
          height: SVG_SIZE,
        })}
      >
        {showProgressRing && <ProgressRingLayer progressValue={progressValue} />}

        <FlipContent
          icon={icon}
          alt={alt}
          progressValue={progressValue}
          enableFlip={enableFlip}
          isFlipped={isFlipped}
          isPlaceholder={isPlaceholder}
          placeholderText={placeholderText}
        />
      </div>

      {showTimer && displayTimerText !== undefined && <TimerBadge text={displayTimerText} />}
      {showClaimButton && claimButtonText !== undefined && <ClaimBadge text={claimButtonText} />}
    </MotionEl.button>
  )
}
