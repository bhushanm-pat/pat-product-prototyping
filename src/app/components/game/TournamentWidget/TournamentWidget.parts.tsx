import { m } from 'motion/react'
import { sx } from '@/shared/utils/sx'
import type { TournamentWidgetViewModel } from './TournamentWidget.model'

interface TournamentWidgetButtonProps {
  'data-testid': 'tournament-widget-click'
  onClick: () => void
  timeRemaining: string
  viewModel: TournamentWidgetViewModel
}

interface TournamentWidgetDetailsProps {
  viewModel: TournamentWidgetViewModel
}

interface TournamentWidgetTimerProps {
  timeRemaining: string
}

interface TournamentInGameTooltipProps {
  onClose: () => void
}

/**
 * Renders the clickable in-game tournament widget presentation.
 *
 * @param props - Widget presentation props.
 * @param props.data-testid - Test id forwarded to the clickable widget button.
 * @param props.viewModel - Precomputed labels for rank, minimum bet, score, and prize.
 * @param props.timeRemaining - Live countdown text displayed in the timer pill.
 * @param props.onClick - Handler invoked when the widget button is pressed.
 * @returns Animated widget button with trophy, tournament details, prize, and timer.
 */
export function TournamentWidgetButton({
  'data-testid': dataTestId,
  viewModel,
  timeRemaining,
  onClick,
}: TournamentWidgetButtonProps) {
  return (
    <m.button
      data-testid={dataTestId}
      type='button'
      className='relative cursor-pointer'
      style={sx({
        // Native: minWidth: 197, height: 50, padding: 6
        minWidth: '197px',
        minHeight: '50px', // Use minHeight to allow content to fit
        padding: '6px',
        paddingBottom: '14px', // Extra bottom padding for timer overlap area
        marginBottom: '9px', // Space for timer that extends below widget
        // Native: backgroundColor: theme.tournamentInGameWidget (rgba(58, 18, 93, 0.90))
        backgroundColor: 'var(--color-tournament-widget-bg)',
        // Native: borderWidth: 1, borderColor: theme.tournamentCardBorder (#7a468e)
        border: '1px solid var(--color-tournament-card-border)',
        borderRadius: '8px',
        zIndex: 10,
      })}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <TournamentWidgetTrophy />
      <TournamentWidgetBody viewModel={viewModel} />
      <TournamentWidgetTimer timeRemaining={timeRemaining} />
    </m.button>
  )
}

/**
 * Renders the tournament trophy image anchored to the widget.
 *
 * @returns Decorative hidden trophy image.
 */
function TournamentWidgetTrophy() {
  return (
    <img
      src='/assets/images/tournaments/leader-place1.webp'
      alt=''
      aria-hidden='true'
      style={sx({
        position: 'absolute',
        top: '-20px',
        left: '-55px',
        width: '47px',
        height: '68px',
        objectFit: 'contain',
        pointerEvents: 'none',
      })}
      onError={(e) => {
        e.currentTarget.style.display = 'none'
      }}
    />
  )
}

/**
 * Renders the content row inside the tournament widget.
 *
 * @param props - Body props.
 * @param props.viewModel - Precomputed labels rendered inside the widget body.
 * @returns Relative widget body layout.
 */
function TournamentWidgetBody({ viewModel }: TournamentWidgetDetailsProps) {
  return (
    <div className='relative flex justify-between' style={sx({ marginLeft: '30px' })}>
      <TournamentWidgetDetails viewModel={viewModel} />
    </div>
  )
}

/**
 * Renders player rank, minimum bet, score, and prize labels.
 *
 * @param props - Details props.
 * @param props.viewModel - Precomputed labels for the displayed tournament status.
 * @returns Tournament details row.
 */
function TournamentWidgetDetails({ viewModel }: TournamentWidgetDetailsProps) {
  return (
    <div className='flex items-center' style={sx({ columnGap: '8px' })}>
      <div className='flex flex-col' style={sx({ gap: '2px' })}>
        <div className='flex items-center'>
          <span
            style={sx({
              color: 'var(--color-text-primary)',
              fontSize: '18px',
              fontWeight: 700,
              lineHeight: '18px',
            })}
          >
            You
          </span>
          <span
            style={sx({
              color: 'var(--color-text-primary)',
              fontSize: '18px',
              fontWeight: 700,
              lineHeight: '18px',
            })}
          >
            {viewModel.placeLabel}
          </span>
        </div>
        <div className='flex' style={sx({ marginRight: '4px' })}>
          <span
            style={sx({
              color: 'var(--color-text-secondary)',
              fontSize: '10px',
              fontWeight: 700,
            })}
          >
            Min bet{' '}
          </span>
          <span
            style={sx({
              color: 'var(--color-text-secondary)',
              fontSize: '10px',
              fontWeight: 700,
            })}
          >
            {viewModel.minBetLabel}
          </span>
        </div>
      </div>

      <div className='flex flex-col items-end' style={sx({ gap: '4px' })}>
        <span
          style={sx({
            fontSize: '12px',
            fontWeight: 900,
            color: 'var(--color-text-secondary)',
          })}
        >
          {viewModel.scoreLabel}
        </span>
        <div className='flex items-center' style={sx({ gap: '4px' })}>
          <img
            src='/assets/images/icons/sc.webp'
            alt=''
            aria-hidden='true'
            style={sx({
              width: '19px',
              height: '13px',
              objectFit: 'contain',
            })}
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
          <span
            style={sx({
              fontSize: '12px',
              fontWeight: 900,
              color: 'var(--color-tournament-timer-bg)', // accentSecondary green
            })}
          >
            {viewModel.prizeLabel}
          </span>
        </div>
      </div>
    </div>
  )
}

/**
 * Renders the countdown timer pill below the tournament widget.
 *
 * @param props - Timer props.
 * @param props.timeRemaining - Live countdown text.
 * @returns Bottom-positioned timer pill.
 */
function TournamentWidgetTimer({ timeRemaining }: TournamentWidgetTimerProps) {
  return (
    <div
      className='absolute left-1/2 -translate-x-1/2 flex items-center justify-center'
      style={sx({
        // Positioned below the widget
        bottom: '-9px',
        height: '18px',
        paddingLeft: '6px',
        paddingRight: '6px',
        borderRadius: '9px',
        backgroundColor: 'var(--color-tournament-timer-bg)',
        // z-index must be higher than tooltip (60) so timer stays visible
        zIndex: 70,
      })}
    >
      <span
        style={sx({
          fontSize: '14px',
          fontWeight: 900,
          color: 'var(--color-base-0)',
          textAlign: 'center',
          whiteSpace: 'nowrap',
        })}
      >
        {timeRemaining}
      </span>
    </div>
  )
}

/**
 * Renders the first-time tooltip shown below the in-game tournament widget.
 *
 * @param props - Tooltip props.
 * @param props.onClose - Handler invoked by the tooltip acknowledgement button.
 * @returns Animated first-time tournament tooltip.
 */
export function TournamentInGameTooltip({ onClose }: TournamentInGameTooltipProps) {
  return (
    <m.div
      className='absolute'
      style={sx({
        // Positioned below the widget + timer (widget ~50px + padding 14px + margin 9px + timer 9px = ~82px)
        // Add extra spacing so tooltip doesn't cover the timer
        top: '85px',
        right: '0px',
        width: '230px',
        // z-index below the timer (70) so timer stays visible
        zIndex: 50,
      })}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
    >
      <div
        className='absolute'
        style={sx({
          top: '-8px',
          right: '20px',
          width: 0,
          height: 0,
          borderLeft: '8px solid transparent',
          borderRight: '8px solid transparent',
          borderBottom: '8px solid var(--color-tournament-card-border)',
        })}
      />
      <div
        className='absolute'
        style={sx({
          top: '-6px',
          right: '21px',
          width: 0,
          height: 0,
          borderLeft: '7px solid transparent',
          borderRight: '7px solid transparent',
          borderBottom: '7px solid var(--color-surface-base)',
        })}
      />

      <div
        className='relative'
        style={sx({
          backgroundColor: 'var(--color-surface-base)',
          border: '1px solid var(--color-tournament-card-border)',
          borderRadius: '8px',
          padding: '10px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
        })}
      >
        <h4
          style={sx({
            color: 'var(--color-base-60)',
            fontSize: '16px',
            fontWeight: 700,
            margin: 0,
          })}
        >
          Tournament Active!
        </h4>
        <p
          style={sx({
            color: 'var(--color-text-secondary)',
            fontSize: '12px',
            fontWeight: 400,
            marginTop: '4px',
            margin: '4px 0 0 0',
          })}
        >
          Your spins count towards the tournament. Keep playing to climb the leaderboard!
        </p>
        <m.button
          data-testid='tournament-widget-close'
          type='button'
          onClick={onClose}
          className='w-full cursor-pointer'
          style={sx({
            marginTop: '12px',
            padding: '8px 16px',
            border: '2px solid var(--color-tournament-timer-bg)',
            borderRadius: '20px',
            backgroundColor: 'transparent',
            color: 'var(--color-tournament-timer-bg)',
            fontSize: '14px',
            fontWeight: 700,
            textAlign: 'center',
          })}
        >
          OK, Got it!
        </m.button>
      </div>
    </m.div>
  )
}
