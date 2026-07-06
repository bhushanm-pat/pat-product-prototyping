import { m as MotionEl } from 'motion/react'
import type { ReactNode, Ref } from 'react'
import { sx } from '@/shared/utils/sx'
import type { LotteryTicketParticle } from './LotteryInPlayIcon.model'

/** Image natural dimensions for aspect ratio calculation. */
const IMAGE_W = 292
const IMAGE_H = 152

/** Widget fills header height; width derived from image aspect ratio. */
const WIDGET_HEIGHT = 48
const WIDGET_WIDTH = Math.round(WIDGET_HEIGHT * (IMAGE_W / IMAGE_H))

/** SVG progress bar constants. */
const STROKE_WIDTH = 4
const PROGRESS_INSET = STROKE_WIDTH / 2
const PILL_RX = (WIDGET_HEIGHT - PROGRESS_INSET * 2) / 2
export const LOTTERY_PROGRESS_TRANSITION_MS = 500

/** Ticket image for back side overlay. */
const TICKET_IMAGE = '/assets/images/in-game/ticket.webp'

interface LotteryInPlayButtonProps {
  backImageSrc: string
  buttonRef: Ref<HTMLButtonElement>
  children?: ReactNode
  disableProgressTransition: boolean
  displayProgress: number
  frontImageSrc: string
  isFlipped: boolean
  onOpen: () => void
  shouldPulse: boolean
  showBack: boolean
  ticketCountText: string
  timerText: string | undefined
}

interface LotteryPillProps {
  backImageSrc: string
  disableProgressTransition: boolean
  displayProgress: number
  frontImageSrc: string
  isFlipped: boolean
  showBack: boolean
  ticketCountText: string
  timerText: string | undefined
}

interface LotteryProgressOverlayProps {
  disableTransition: boolean
  displayProgress: number
}

interface LotteryTicketParticlesProps {
  onAnimationEnd: (particleId: number) => void
  particles: LotteryTicketParticle[]
}

/**
 * Renders the lottery in-play opener button and pill markup.
 *
 * @param props - Presentation values prepared by the lottery shell.
 * @returns The clickable in-play lottery pill.
 */
export function LotteryInPlayButton({
  backImageSrc,
  buttonRef,
  children,
  disableProgressTransition,
  displayProgress,
  frontImageSrc,
  isFlipped,
  onOpen,
  shouldPulse,
  showBack,
  ticketCountText,
  timerText,
}: LotteryInPlayButtonProps) {
  return (
    <MotionEl.button
      data-testid='lottery-in-play-icon-open'
      ref={buttonRef}
      type='button'
      onClick={onOpen}
      className={`relative flex items-center justify-center bg-transparent border-none cursor-pointer ${shouldPulse ? 'lottery-icon-pulse' : ''}`}
      style={sx({
        width: WIDGET_WIDTH,
        height: WIDGET_HEIGHT,
        flexShrink: 0,
      })}
    >
      <LotteryPill
        backImageSrc={backImageSrc}
        disableProgressTransition={disableProgressTransition}
        displayProgress={displayProgress}
        frontImageSrc={frontImageSrc}
        isFlipped={isFlipped}
        showBack={showBack}
        ticketCountText={ticketCountText}
        timerText={timerText}
      />
      {children}
    </MotionEl.button>
  )
}

function LotteryPill({
  backImageSrc,
  disableProgressTransition,
  displayProgress,
  frontImageSrc,
  isFlipped,
  showBack,
  ticketCountText,
  timerText,
}: LotteryPillProps) {
  return (
    <div
      className='relative flex items-center justify-center'
      style={sx({
        width: WIDGET_WIDTH,
        height: WIDGET_HEIGHT,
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
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          willChange: 'transform',
        })}
      >
        <LotteryFrontFace
          disableProgressTransition={disableProgressTransition}
          displayProgress={displayProgress}
          frontImageSrc={frontImageSrc}
          timerText={timerText}
        />
        {showBack && <LotteryBackFace backImageSrc={backImageSrc} ticketCountText={ticketCountText} />}
      </div>
    </div>
  )
}

function LotteryFrontFace({
  disableProgressTransition,
  displayProgress,
  frontImageSrc,
  timerText,
}: Pick<LotteryPillProps, 'disableProgressTransition' | 'displayProgress' | 'frontImageSrc' | 'timerText'>) {
  return (
    <div
      style={sx({
        position: 'absolute',
        width: '100%',
        height: '100%',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      })}
    >
      <img
        src={frontImageSrc}
        alt='Lottery'
        style={sx({
          width: '100%',
          height: '100%',
          objectFit: 'fill',
        })}
      />
      <LotteryProgressOverlay displayProgress={displayProgress} disableTransition={disableProgressTransition} />
      {timerText && <LotteryTimerText timerText={timerText} />}
    </div>
  )
}

function LotteryProgressOverlay({ disableTransition, displayProgress }: LotteryProgressOverlayProps) {
  return (
    <svg
      className='absolute inset-0 w-full h-full pointer-events-none'
      style={sx({ overflow: 'visible' })}
      viewBox={`0 0 ${String(WIDGET_WIDTH)} ${String(WIDGET_HEIGHT)}`}
    >
      <rect
        x={PROGRESS_INSET}
        y={PROGRESS_INSET}
        width={WIDGET_WIDTH - PROGRESS_INSET * 2}
        height={WIDGET_HEIGHT - PROGRESS_INSET * 2}
        rx={PILL_RX}
        fill='none'
        stroke='var(--color-home-icon-progress-border)'
        strokeWidth={STROKE_WIDTH}
        strokeLinecap='round'
      />
      <rect
        x={PROGRESS_INSET}
        y={PROGRESS_INSET}
        width={WIDGET_WIDTH - PROGRESS_INSET * 2}
        height={WIDGET_HEIGHT - PROGRESS_INSET * 2}
        rx={PILL_RX}
        fill='none'
        stroke='var(--color-home-icon-progress-fill)'
        strokeWidth={STROKE_WIDTH}
        strokeDasharray='100'
        pathLength={100}
        strokeDashoffset={100 - displayProgress * 100}
        strokeLinecap='round'
        style={sx({
          transition: disableTransition
            ? 'none'
            : `stroke-dashoffset ${String(LOTTERY_PROGRESS_TRANSITION_MS)}ms ease-out`,
        })}
      />
    </svg>
  )
}

function LotteryTimerText({ timerText }: Pick<LotteryPillProps, 'timerText'>) {
  return (
    <span
      className='absolute inset-0 flex items-center justify-center pointer-events-none'
      style={sx({
        color: 'var(--color-text-primary)',
        fontSize: '20px',
        fontWeight: 900,
        fontVariantNumeric: 'tabular-nums',
        textShadow: '0 1px 2px rgba(0,0,0,0.8), 0 2px 6px rgba(0,0,0,0.5)',
      })}
    >
      {timerText}
    </span>
  )
}

function LotteryBackFace({
  backImageSrc,
  ticketCountText,
}: Pick<LotteryPillProps, 'backImageSrc' | 'ticketCountText'>) {
  return (
    <div
      style={sx({
        position: 'absolute',
        width: '100%',
        height: '100%',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        transform: 'rotateY(180deg)',
      })}
    >
      <img
        src={backImageSrc}
        alt='Lottery tickets'
        style={sx({
          width: '100%',
          height: '100%',
          objectFit: 'fill',
        })}
      />
      <div
        style={sx({
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        })}
      >
        <div
          style={sx({
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            marginLeft: '-4px',
          })}
        >
          <img
            src={TICKET_IMAGE}
            alt='Tickets'
            style={sx({
              height: '24px',
              objectFit: 'contain',
            })}
          />
          <span
            style={sx({
              color: 'var(--color-text-primary)',
              fontSize: '20px',
              fontWeight: 900,
              textShadow: '0 1px 2px rgba(0,0,0,0.8), 0 2px 6px rgba(0,0,0,0.5)',
            })}
          >
            {ticketCountText}
          </span>
        </div>
      </div>
    </div>
  )
}

/**
 * Renders fixed-position earned-ticket particles.
 *
 * @param props - Particle coordinates and animation cleanup callback.
 * @returns Floating ticket particle markup.
 */
export function LotteryTicketParticles({ onAnimationEnd, particles }: LotteryTicketParticlesProps) {
  return (
    <>
      {particles.map((particle) => (
        <span
          key={particle.id}
          className='ticket-particle-fixed'
          style={sx({
            left: particle.x,
            top: particle.y,
          })}
          onAnimationEnd={() => {
            onAnimationEnd(particle.id)
          }}
        >
          +{particle.amount}
        </span>
      ))}
    </>
  )
}
