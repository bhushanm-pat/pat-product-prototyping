import { Button } from '@/app/components/ui'
import type { TournamentCardModel } from '@/app/components/lobby/TournamentSwimlane/TournamentCard.model'
import type { TournamentStatusTone } from '@/app/utils/tournament/display'
import { sx } from '@/shared/utils/sx'
import type { ReactNode } from 'react'

const TOKENS = {
  cardBorder: 'var(--color-tournament-card-border)',
  gradientStart: 'var(--color-tournament-gradient-start)',
  gradientEnd: 'var(--color-tournament-gradient-end)',
  finishedOverlay: 'var(--color-tournament-finished-overlay)',
  limitsBg: 'var(--color-tournament-limits-bg)',
  positionBg: 'var(--color-tournament-position-bg)',
  positionText: 'var(--color-tournament-position-text)',
  statsBg: 'var(--color-tournament-stats-bg)',
  statsLabel: 'var(--color-tournament-stats-label)',
  statsValue: 'var(--color-base-50)',
  prizePoolValue: 'var(--color-tournament-prize-pool-value)',
  timerBg: 'var(--color-tournament-timer-bg)',
  timerText: 'var(--color-tournament-timer-text)',
  statusRunning: 'var(--color-tournament-status-running)',
  statusUpcoming: 'var(--color-tournament-status-upcoming)',
  statusEnded: 'var(--color-tournament-status-ended)',
  white: 'var(--color-base-100)',
}

const STATUS_BG_BY_TONE: Record<TournamentStatusTone, string> = {
  ended: TOKENS.statusEnded,
  inactive: TOKENS.statusEnded,
  running: TOKENS.statusRunning,
  upcoming: TOKENS.statusUpcoming,
}

interface TournamentStatusBadgeProps {
  text: string
  tone: TournamentStatusTone
}

/** Renders production-shaped tournament status ribbon. */
export function TournamentStatusBadge({ text, tone }: TournamentStatusBadgeProps) {
  return (
    <div
      style={sx({
        padding: '4px 8px',
        fontSize: '12px',
        fontWeight: 800,
        lineHeight: '15px',
        backgroundColor: STATUS_BG_BY_TONE[tone],
        color: 'var(--color-base-0)',
        clipPath: 'polygon(10% 0, 100% 0, 90% 100%, 0% 100%)',
        borderRadius: '10px 3px',
      })}
    >
      {text}
    </div>
  )
}

interface CurrentPlaceBadgeProps {
  text: string
}

/** Renders current player rank for joined running tournaments. */
export function CurrentPlaceBadge({ text }: CurrentPlaceBadgeProps) {
  return (
    <div
      style={sx({
        paddingLeft: '4px',
        paddingRight: '4px',
        paddingTop: '2px',
        paddingBottom: '2px',
        borderRadius: '2px',
        backgroundColor: TOKENS.positionBg,
      })}
    >
      <span
        style={sx({
          fontSize: '14px',
          fontWeight: 900,
          lineHeight: '16px',
          color: TOKENS.positionText,
        })}
      >
        {text}
      </span>
    </div>
  )
}

interface TournamentCountdownBadgeProps {
  timeRemaining: string
}

/** Renders compact countdown badge over the tournament artwork. */
export function TournamentCountdownBadge({ timeRemaining }: TournamentCountdownBadgeProps) {
  return (
    <div
      style={sx({
        height: '18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1px 6px',
        backgroundColor: TOKENS.timerBg,
        borderRadius: '9px',
      })}
    >
      <span
        style={sx({
          fontSize: '16px',
          fontWeight: 900,
          lineHeight: 1,
          color: TOKENS.timerText,
        })}
      >
        {timeRemaining}
      </span>
    </div>
  )
}

/** Renders the dim overlay for finished tournament cards. */
export function TournamentFinishedOverlay() {
  return (
    <div
      style={sx({
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: TOKENS.finishedOverlay,
        opacity: 0.5,
        zIndex: 1,
      })}
    />
  )
}

function LimitPill({ children }: { children: ReactNode }) {
  return (
    <div
      style={sx({
        flex: 1,
        display: 'flex',
        gap: '4px',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingLeft: '6px',
        paddingRight: '6px',
        paddingTop: '4px',
        paddingBottom: '4px',
        backgroundColor: TOKENS.limitsBg,
      })}
    >
      {children}
    </div>
  )
}

function LimitText({ children, weight = 700 }: { children: ReactNode; weight?: number }) {
  return (
    <span
      style={sx({
        fontSize: '10px',
        fontWeight: weight,
        lineHeight: 1,
        color: TOKENS.white,
        textTransform: 'uppercase',
      })}
    >
      {children}
    </span>
  )
}

function TournamentCardLimits({
  minSpinText,
  spinLimitText,
}: Pick<TournamentCardModel, 'minSpinText' | 'spinLimitText'>) {
  return (
    <div
      style={sx({
        display: 'flex',
        flexDirection: 'row',
        alignSelf: 'center',
        gap: '6px',
        width: '100%',
        marginTop: '20px',
      })}
    >
      <LimitPill>
        <LimitText>{minSpinText}</LimitText>
      </LimitPill>
      <LimitPill>
        {spinLimitText !== null ? (
          <LimitText>{spinLimitText}</LimitText>
        ) : (
          <>
            <LimitText>Spin limit:</LimitText>
            <span
              style={sx({
                fontSize: '10px',
                lineHeight: 1,
                marginLeft: '3px',
                fontWeight: 500,
                color: TOKENS.white,
              })}
            >
              ∞
            </span>
          </>
        )}
      </LimitPill>
    </div>
  )
}

function TournamentCardTitle({ title }: { title: string }) {
  return (
    <div
      style={sx({
        height: '40px',
        fontWeight: 700,
        textAlign: 'center',
        lineHeight: '20px',
        fontSize: '16px',
        marginTop: '2px',
        color: TOKENS.white,
        overflow: 'hidden',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
      })}
    >
      {title}
    </div>
  )
}

function TournamentStat({
  label,
  value,
  valueColor,
  flex,
  minWidth,
}: {
  label: string
  value: string
  valueColor: string
  flex: number
  minWidth: string
}) {
  return (
    <div
      style={sx({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flex,
        gap: '2px',
        padding: flex === 1 ? '6px 4px' : '6px 8px',
        backgroundColor: TOKENS.statsBg,
        borderRadius: '4px',
        minWidth,
      })}
    >
      <span
        style={sx({
          fontSize: '12px',
          fontWeight: 400,
          lineHeight: '18px',
          color: TOKENS.statsLabel,
        })}
      >
        {label}
      </span>
      <span
        style={sx({
          fontSize: '15px',
          fontWeight: 700,
          color: valueColor,
          textAlign: 'center',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          width: '100%',
          lineHeight: '22.5px',
        })}
      >
        {value}
      </span>
    </div>
  )
}

function TournamentCardStats({
  totalEntriesText,
  prizePoolText,
}: Pick<TournamentCardModel, 'totalEntriesText' | 'prizePoolText'>) {
  return (
    <div
      style={sx({
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'stretch',
        gap: '6px',
      })}
    >
      <TournamentStat
        label='Total entries:'
        value={totalEntriesText}
        valueColor={TOKENS.statsValue}
        flex={1}
        minWidth='84px'
      />
      <TournamentStat
        label='Prize pool:'
        value={prizePoolText}
        valueColor={TOKENS.prizePoolValue}
        flex={2}
        minWidth='95px'
      />
    </div>
  )
}

function TournamentCardAction({
  model,
  onJoin,
  onOpen,
}: {
  model: TournamentCardModel
  onJoin: () => void
  onOpen: () => void
}) {
  const isOpenAction = model.action.label === 'Open'
  return (
    <Button
      data-testid={isOpenAction ? 'tournament-card-open' : 'tournament-card-join'}
      variant={isOpenAction ? 'outline' : 'action'}
      size='md'
      fullWidth
      style={sx({ margin: '12px 0', height: '42px' })}
      onClick={(event) => {
        event.stopPropagation()
        if (isOpenAction) {
          onOpen()
          return
        }
        onJoin()
      }}
      disabled={model.action.disabled}
    >
      {model.action.label}
    </Button>
  )
}

interface TournamentCardBodyProps {
  model: TournamentCardModel
  onJoin: () => void
  onOpen: () => void
  title: string
}

/** Renders tournament card content below the image. */
export function TournamentCardBody({ model, onJoin, onOpen, title }: TournamentCardBodyProps) {
  return (
    <>
      <TournamentCardLimits minSpinText={model.minSpinText} spinLimitText={model.spinLimitText} />
      <TournamentCardTitle title={title} />
      <TournamentCardStats totalEntriesText={model.totalEntriesText} prizePoolText={model.prizePoolText} />
      <TournamentCardAction model={model} onJoin={onJoin} onOpen={onOpen} />
    </>
  )
}
