import { useNavigate } from 'react-router-dom'

import { useBrand, useBrandId } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { buildGameRoute } from '@/app/config/routes'
import { INVITE_FLOURISH_IMAGE, SERIES_TROPHY_IMAGE, type StyleSeriesDeck } from '@/app/data/prototypes/styleSeries'
import { useStyleSeriesActions } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { useStyleSeriesView } from './useStyleSeriesView'

function GameStrip({ deck, onPlay }: { deck: StyleSeriesDeck; onPlay: (code: string) => void }) {
  const brand = useBrand()
  const thumbnailBasePath = brand.thumbnailBasePath ?? '/assets/images/game-thumbnails'

  return (
    <div className='style-series-rail__games' data-testid='style-series-rail-games'>
      {deck.games.map((game) => (
        <button
          data-testid='style-series-rail-play'
          key={game.code}
          type='button'
          className='style-series-rail__game'
          aria-label={`Play ${game.title} in today's stage`}
          onClick={() => {
            onPlay(game.code)
          }}
        >
          <img
            src={game.thumbnailPath ?? `${thumbnailBasePath}/${game.code}.webp`}
            alt={game.title}
            draggable={false}
            onError={(event) => {
              event.currentTarget.src = brand.logo
              event.currentTarget.classList.add('style-series-thumb--fallback')
            }}
          />
        </button>
      ))}
    </div>
  )
}

/**
 * Lobby rail card for the Style Series.
 *
 * States: invite (qualified, not joined), live stage (joined), results ready
 * (unseen settlements). Renders nothing for unsupported brands, unqualified
 * players, declined invites, or empty deck data (fail closed) — suppression
 * is the design, not an error state.
 */
export function StyleSeriesRail() {
  const brandId = useBrandId()
  const navigate = useNavigate()
  const view = useStyleSeriesView(brandId)
  const { join, decline, openDialog, openCeremony } = useStyleSeriesActions()

  const { state, todayDeck } = view
  if (!view.supported || !state || !state.qualified || state.status === 'declined' || !todayDeck) return null

  const handlePlay = (code: string) => {
    void navigate(buildGameRoute(code, brandId))
  }

  // Results ready: settlement ceremony entry takes priority over the live stage.
  if (view.unseenCount > 0 || view.hasUnseenSeries) {
    return (
      <section
        className='style-series-rail style-series-rail--results'
        data-testid='style-series-rail'
        aria-label='Style Series results'
      >
        <img src={SERIES_TROPHY_IMAGE} alt='' className='style-series-rail__emblem' draggable={false} />
        <div className='style-series-rail__content'>
          <p className='style-series-rail__eyebrow'>Style Series</p>
          <h2 className='style-series-rail__title'>
            {view.hasUnseenSeries ? 'Series final — see your finish' : 'Stage results ready'}
          </h2>
          <p className='style-series-rail__text'>
            {view.hasUnseenSeries
              ? 'The week is settled. Your prizes are in.'
              : 'Your latest stage banked while you were away.'}
          </p>
        </div>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='style-series-btn style-series-btn--primary'
          data-testid='style-series-rail-results'
          onClick={() => {
            openCeremony()
          }}
        >
          View results
        </Button>
      </section>
    )
  }

  if (state.status === 'invited') {
    return (
      <section
        className='style-series-rail style-series-rail--invite'
        data-testid='style-series-rail'
        aria-label='Style Series invitation'
      >
        <img src={INVITE_FLOURISH_IMAGE} alt='' className='style-series-rail__flourish' draggable={false} />
        <div className='style-series-rail__invite-row'>
          <img src={SERIES_TROPHY_IMAGE} alt='' className='style-series-rail__emblem' draggable={false} />
          <div className='style-series-rail__content'>
            <p className='style-series-rail__eyebrow'>You&apos;re invited</p>
            <h2 className='style-series-rail__title'>Style Series</h2>
            <p className='style-series-rail__text'>
              A free weekly tournament across daily game styles. Play to climb the ladder and win Gold Coins, packs
              &amp; Free SC — your best 3 days count. Runs Mon–Sun.
            </p>
          </div>
        </div>
        <div className='style-series-rail__actions'>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            className='style-series-btn style-series-btn--primary'
            data-testid='style-series-rail-join'
            onClick={() => {
              join(brandId)
              openDialog('week')
            }}
          >
            Join free
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            className='style-series-btn style-series-btn--quiet'
            data-testid='style-series-rail-decline'
            onClick={() => {
              decline(brandId)
            }}
          >
            Not this week
          </Button>
        </div>
      </section>
    )
  }

  // Joined: live stage.
  return (
    <section
      className='style-series-rail style-series-rail--live'
      data-testid='style-series-rail'
      aria-label="Style Series — today's stage"
    >
      <div className='style-series-rail__live-head'>
        <img src={todayDeck.emblem} alt='' className='style-series-rail__emblem' draggable={false} />
        <div className='style-series-rail__content'>
          <p className='style-series-rail__kicker'>Style Series</p>
          <p className='style-series-rail__eyebrow'>Today · {view.stageEndsIn} left</p>
          <h2 className='style-series-rail__title'>{todayDeck.title}</h2>
          <p className='style-series-rail__text' data-testid='style-series-rail-status'>
            {state.todayPoints > 0 && view.todayPlacement !== null
              ? `${state.todayPoints.toLocaleString()} pts today · place ${String(view.todayPlacement)}`
              : 'Spin a stage game to enter today.'}
          </p>
        </div>
        <Button
          type='button'
          variant='ghost'
          size='xs'
          className='style-series-rail__standings style-series-btn style-series-btn--secondary'
          data-testid='style-series-rail-standings'
          aria-label='Open Style Series standings'
          onClick={() => {
            openDialog('week')
          }}
        >
          Standings
        </Button>
      </div>
      <GameStrip deck={todayDeck} onPlay={handlePlay} />
    </section>
  )
}
