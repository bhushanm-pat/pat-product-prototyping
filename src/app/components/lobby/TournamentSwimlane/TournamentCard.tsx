/**
 * TournamentCard Component
 *
 * Displays a tournament tile in the swimlane.
 *
 * WEB PRODUCTION REFERENCE (mobile breakpoint max-width: 375px):
 * - frontend/patrianna-ui-features/packages/tournaments/src/components/TournamentCard/styles.module.scss
 * - frontend/b2-playfame-ui/src/features/tournaments/Tournaments.module.scss
 *
 * WEB PRODUCTION MOBILE VALUES (max-width: 375px):
 * - Card: width 180px, height 284px, minWidth 180px
 * - Content: borderRadius 8, border 1px solid var(--base-20), bg gradient
 * - Image: height 96px
 * - Timer: top 74px (mobile), height 18px, padding 1px 6px, borderRadius 9px, fontSize 16, fontWeight 900
 * - Limits: marginTop 6px, gap 4px, fontSize 10px, fontWeight 700, bg rgba(0,0,0,0.2), borderRadius 2px
 * - Title: fontSize 14px, fontWeight 700, height 32px, lineHeight 16px, marginTop 2px, textAlign center
 * - Stats: gap 4px, label fontSize 10px/400, value fontSize 12px/700, bg var(--base-5), minWidth 70px
 * - Button: height 42px, padding 8px
 * - StatusLabel: PlayFame clip-path polygon(10% 0, 100% 0, 90% 100%, 0% 100%), borderRadius 10px 3px
 * - PositionLabel: top 6px, right 6px, fontSize 14px, fontWeight 900, borderRadius 2px
 */

import { CardShell } from '@/app/components/ui'
import { useTournamentCountdown } from '@/app/hooks/useTournamentCountdown'
import { useTournamentActions } from '@/app/stores/features/useTournamentStore'
import type { Tournament } from '@/app/types/tournament'
import { memo, useCallback } from 'react'
import { buildTournamentCardModel } from './TournamentCard.model'
import {
  CurrentPlaceBadge,
  TournamentCardBody,
  TournamentCountdownBadge,
  TournamentFinishedOverlay,
  TournamentStatusBadge,
} from './TournamentCard.parts'

interface TournamentCardProps {
  tournament: Tournament
  onOpenDialog: (code: string) => void
}

const TOURNAMENT_CARD_SURFACE = {
  borderColor: 'var(--color-tournament-card-border)',
  color: 'var(--color-base-100)',
  borderRadius: '8px',
  borderWidth: '1px',
  borderStyle: 'solid',
  background:
    'linear-gradient(180deg, var(--color-tournament-gradient-start) 0%, var(--color-tournament-gradient-end) 100%)',
}

export const TournamentCard = memo(function TournamentCard({ tournament, onOpenDialog }: TournamentCardProps) {
  const { joinTournament } = useTournamentActions()
  const timeRemaining = useTournamentCountdown(tournament.endDate)
  const model = buildTournamentCardModel(tournament)

  const handleJoin = useCallback(() => {
    joinTournament(tournament.code)
    onOpenDialog(tournament.code)
  }, [joinTournament, tournament.code, onOpenDialog])

  const handleOpen = useCallback(() => {
    onOpenDialog(tournament.code)
  }, [onOpenDialog, tournament.code])

  const handleCardPress = useCallback(() => {
    onOpenDialog(tournament.code)
  }, [onOpenDialog, tournament.code])

  // WEB Production .card (desktop): width 220px, minWidth 220px, height 322px
  return (
    <CardShell
      onPress={handleCardPress}
      outerStyle={{
        zIndex: 1,
        width: '220px',
        minWidth: '220px',
        height: '322px',
        maxHeight: '322px',
        flexShrink: 0,
        background: 'none',
        border: 'none',
        padding: 0,
        textAlign: 'left',
      }}
      statusBadge={<TournamentStatusBadge text={model.statusText} tone={model.statusTone} />}
      statusBadgeContainerStyle={{ top: '-6px', left: '-6px' }}
      topRightBadge={model.showCurrentPlace ? <CurrentPlaceBadge text={model.currentPlaceText} /> : null}
      topRightBadgeContainerStyle={{ top: '6px', right: '6px' }}
      floatingBadge={model.isRunning ? <TournamentCountdownBadge timeRemaining={timeRemaining} /> : null}
      floatingBadgeContainerStyle={{ top: '94px' }}
      overlay={model.isFinished ? <TournamentFinishedOverlay /> : null}
      media={{
        src: tournament.icon,
        alt: tournament.title,
        fallbackSrc: '/assets/images/tournaments/placeholder.webp',
        style: {
          width: '100%',
          height: '104px',
          objectFit: 'cover',
          objectPosition: 'center',
          position: 'relative',
          display: 'block',
        },
      }}
      surfaceStyle={TOURNAMENT_CARD_SURFACE}
      bodyStyle={{
        flex: 1,
        paddingLeft: '8px',
        paddingRight: '8px',
        paddingTop: '0',
        paddingBottom: '0',
      }}
    >
      <TournamentCardBody model={model} title={tournament.title} onJoin={handleJoin} onOpen={handleOpen} />
    </CardShell>
  )
})
