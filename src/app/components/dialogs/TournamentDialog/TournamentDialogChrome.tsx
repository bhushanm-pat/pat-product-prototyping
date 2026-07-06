import { type ReactNode } from 'react'
import { m, LazyMotion, domAnimation } from 'motion/react'
import { BrandDialogIcon } from '@/app/components/shared/BrandDialogIcon'
import { StatusBadge, Timer, TabSlider, type StatusType } from '@/app/components/ui'
import type { Tournament } from '@/app/types/tournament'
import { sx } from '@/shared/utils/sx'
import { TABS, TOKENS, type TabId } from './tournamentConstants'

interface TournamentDialogChromeProps {
  activeTab: TabId
  children: ReactNode
  isRunning: boolean
  onClose: () => void
  onTabChange: (tabId: TabId) => void
  statusText: string
  statusType: StatusType
  timeRemaining: string
  tournament: Tournament
}

/**
 * Production-shaped tournament modal shell: badge, close control, hero, limits, title, and tabs.
 */
export function TournamentDialogChrome({
  activeTab,
  children,
  isRunning,
  onClose,
  onTabChange,
  statusText,
  statusType,
  timeRemaining,
  tournament,
}: TournamentDialogChromeProps) {
  return (
    <LazyMotion features={domAnimation}>
      <div
        style={sx({
          position: 'relative',
          width: '90%',
          maxWidth: '414px',
          height: '70%',
          maxHeight: '80dvh',
          margin: '0 auto',
        })}
      >
        <TournamentStatusBadge statusText={statusText} statusType={statusType} />
        <TournamentCloseButton onClose={onClose} />

        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className='flex flex-col flex-1 min-h-0'
          style={sx({
            position: 'relative',
            width: '100%',
            height: '100%',
            backgroundColor: TOKENS.modalBg,
            borderRadius: '16px',
            overflow: 'hidden',
          })}
        >
          <TournamentHero tournament={tournament} isRunning={isRunning} timeRemaining={timeRemaining} />
          <TournamentSummary tournament={tournament} />
          <TournamentTabs activeTab={activeTab} onTabChange={onTabChange} />

          <div
            style={sx({
              flex: 1,
              paddingLeft: '12px',
              paddingRight: '12px',
              backgroundColor: TOKENS.modalBg,
              overflowY: 'auto',
              WebkitOverflowScrolling: 'touch',
              overscrollBehavior: 'contain',
            })}
          >
            {children}
          </div>
        </m.div>
      </div>
    </LazyMotion>
  )
}

function TournamentStatusBadge({ statusText, statusType }: { statusText: string; statusType: StatusType }) {
  return (
    <StatusBadge
      status={statusType}
      size='md'
      skewed
      style={sx({
        position: 'absolute',
        top: '-6px',
        left: '-3px',
        zIndex: 10,
      })}
    >
      {statusText}
    </StatusBadge>
  )
}

function TournamentCloseButton({ onClose }: { onClose: () => void }) {
  return (
    <m.button
      data-testid='tournament-dialog-close-modal'
      type='button'
      onClick={onClose}
      style={sx({
        position: 'absolute',
        top: '0px',
        right: '0px',
        zIndex: 10,
        width: '40px',
        height: '40px',
        borderRadius: '60px',
        backgroundColor: TOKENS.buttonDefault,
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
      })}
      aria-label='Close modal'
    >
      <BrandDialogIcon type='close' size={18} strokeWidth={3} color={TOKENS.subTextLight} />
    </m.button>
  )
}

function TournamentHero({
  isRunning,
  timeRemaining,
  tournament,
}: {
  isRunning: boolean
  timeRemaining: string
  tournament: Tournament
}) {
  return (
    <div
      style={sx({
        borderBottomWidth: '1px',
        borderBottomStyle: 'solid',
        borderBottomColor: TOKENS.lightBorder,
        backgroundColor: TOKENS.modalBg,
        borderTopLeftRadius: '16px',
        borderTopRightRadius: '16px',
        position: 'relative',
      })}
    >
      <img
        src={tournament.icon}
        alt={tournament.title}
        style={sx({
          width: '100%',
          height: 'auto',
          maxHeight: '130px',
          objectFit: 'cover',
          objectPosition: 'center',
        })}
        onError={(event) => {
          event.currentTarget.src = '/assets/images/tournaments/placeholder.webp'
        }}
      />

      {isRunning && (
        <Timer
          variant='tournament'
          size='md'
          value={timeRemaining}
          style={sx({
            position: 'absolute',
            bottom: '-9px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1,
          })}
        />
      )}
    </div>
  )
}

function TournamentSummary({ tournament }: { tournament: Tournament }) {
  return (
    <div
      style={sx({
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        paddingBottom: '12px',
        paddingLeft: '12px',
        paddingRight: '12px',
        paddingTop: '16px',
      })}
    >
      <div
        style={sx({
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'center',
          gap: '4px',
        })}
      >
        <TournamentLimitPill>
          Min spin: {tournament.config.currency} {tournament.config.minBetAmount}
        </TournamentLimitPill>
        <TournamentLimitPill>
          Spin limit:{' '}
          {tournament.config.maxAmountOfRounds != null && tournament.config.maxAmountOfRounds > 0 ? (
            tournament.config.maxAmountOfRounds
          ) : (
            <span
              style={sx({
                fontSize: '18px',
                lineHeight: '18px',
                marginTop: '-2px',
                marginLeft: '2px',
                fontWeight: 500,
              })}
            >
              ∞
            </span>
          )}
        </TournamentLimitPill>
      </div>

      <div
        style={sx({
          fontSize: '16px',
          fontWeight: 700,
          textAlign: 'center',
          color: TOKENS.subTextLight,
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
        })}
      >
        {tournament.title}
      </div>

      <div
        style={sx({
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
        })}
      >
        <span
          style={sx({
            fontWeight: 700,
            fontSize: '12px',
            color: TOKENS.text,
            borderBottomWidth: '1px',
            borderBottomStyle: 'solid',
            borderBottomColor: TOKENS.text,
            paddingBottom: '2px',
          })}
        >
          How to earn points
        </span>
      </div>
    </div>
  )
}

function TournamentLimitPill({ children }: { children: ReactNode }) {
  return (
    <div
      style={sx({
        flex: 1,
        minWidth: '95px',
        height: '20px',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingLeft: '6px',
        paddingRight: '6px',
        paddingTop: '4px',
        paddingBottom: '4px',
        backgroundColor: TOKENS.limitsBg,
        borderRadius: '2px',
      })}
    >
      <span
        style={sx({
          fontSize: '12px',
          lineHeight: '12px',
          fontWeight: 700,
          color: TOKENS.textOnStrong,
        })}
      >
        {children}
      </span>
    </div>
  )
}

function TournamentTabs({ activeTab, onTabChange }: { activeTab: TabId; onTabChange: (tabId: TabId) => void }) {
  return (
    <div
      style={sx({
        backgroundColor: TOKENS.modalBg,
        paddingTop: '20px',
        paddingBottom: '12px',
        paddingLeft: '12px',
        paddingRight: '12px',
      })}
    >
      <TabSlider
        tabs={TABS}
        activeTab={activeTab}
        onTabChange={onTabChange}
        containerStyle={{ backgroundColor: TOKENS.sliderBg }}
        indicatorStyle={{ backgroundColor: TOKENS.sliderActive }}
        activeButtonStyle={{ color: TOKENS.sliderActiveText }}
        inactiveButtonStyle={{ color: TOKENS.text }}
      />
    </div>
  )
}
