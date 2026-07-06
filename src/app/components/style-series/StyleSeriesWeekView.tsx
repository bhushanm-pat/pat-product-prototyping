import { FramedAvatar, FramePicker } from '@/app/components/series-frames'
import { Button } from '@/app/components/ui/Button'
import { MIN_STAGE_SPIN_SC, SERIES_TROPHY_IMAGE, type StyleSeriesDeck } from '@/app/data/prototypes/styleSeries'
import type { SeriesFrameId } from '@/app/data/prototypes/seriesFrames'
import type { StyleSeriesBrandState } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { getBestThreeSummary, getProjectedBestThreePreview } from './styleSeriesDialogModel'
import type { StyleSeriesView, StyleSeriesWeekDay } from './useStyleSeriesView'

function WeekStripChip({ day }: { day: StyleSeriesWeekDay }) {
  const classes = ['style-series-dialog__day']
  if (day.isToday) classes.push('style-series-dialog__day--today')
  if (day.result && day.result.points > 0) classes.push('style-series-dialog__day--scored')

  let detail: string | null
  if (day.result) {
    detail = day.result.placement === null ? '—' : `#${String(day.result.placement)}`
  } else if (day.isToday) {
    detail = 'Live'
  } else if (day.isFuture) {
    detail = null
  } else {
    detail = '—'
  }

  return (
    <li className={classes.join(' ')}>
      <span className='style-series-dialog__day-label'>{day.label}</span>
      {day.deck ? <img src={day.deck.emblem} alt={day.deck.title} draggable={false} /> : null}
      {detail !== null ? <span className='style-series-dialog__day-detail'>{detail}</span> : null}
    </li>
  )
}

interface StyleSeriesWeekViewProps {
  avatarSrc: string
  brandLogo: string
  equippedFrame: SeriesFrameId | null
  isFramePickerOpen: boolean
  onOpenLadder: () => void
  onOpenStage: () => void
  onPlay: (code: string) => void
  onToggleFramePicker: () => void
  state: StyleSeriesBrandState
  thumbnailBasePath: string
  todayDeck: StyleSeriesDeck
  view: StyleSeriesView
}

/**
 * Week overview: identity picker, daily strip, best-three sockets, and live stage games.
 */
export function StyleSeriesWeekView({
  avatarSrc,
  brandLogo,
  equippedFrame,
  isFramePickerOpen,
  onOpenLadder,
  onOpenStage,
  onPlay,
  onToggleFramePicker,
  state,
  thumbnailBasePath,
  todayDeck,
  view,
}: StyleSeriesWeekViewProps) {
  const sumLine = getBestThreeSummary(view.bestThree, view.seriesScore)
  const previewLine = getProjectedBestThreePreview(state.status, view.todayPlacement, view.bestThree)

  return (
    <div className='style-series-dialog__week' data-testid='style-series-dialog-week'>
      <header className='style-series-dialog__header'>
        <img src={SERIES_TROPHY_IMAGE} alt='' draggable={false} />
        <div>
          <h2 className='style-series-dialog__title'>Style Series</h2>
          <p className='style-series-dialog__subtitle'>Every day plays different · Mon–Sun</p>
        </div>
        <button
          type='button'
          className='style-series-dialog__identity'
          data-testid='style-series-identity'
          aria-label='Choose your series frame'
          aria-expanded={isFramePickerOpen}
          onClick={onToggleFramePicker}
        >
          <FramedAvatar src={avatarSrc} frameId={equippedFrame} size={36} />
        </button>
        {view.seriesRank !== null ? (
          <span className='style-series-dialog__rank' data-testid='style-series-rank'>
            #{String(view.seriesRank)}
          </span>
        ) : null}
      </header>

      {isFramePickerOpen ? (
        <div className='style-series-dialog__picker-pop'>
          <FramePicker />
        </div>
      ) : null}

      <ul className='style-series-dialog__strip' aria-label='Series week'>
        {view.weekDays.map((day) => (
          <WeekStripChip key={day.dayIndex} day={day} />
        ))}
      </ul>

      <section className='style-series-dialog__sockets-block' aria-label='Your best three days'>
        <p className='style-series-dialog__sockets-heading'>Best 3 days count toward your ladder finish</p>
        <ol className='style-series-dialog__sockets'>
          {[0, 1, 2].map((slot) => {
            const points = view.bestThree[slot]
            return (
              <li key={slot} className='style-series-dialog__socket-slot'>
                <span
                  className={
                    points === undefined
                      ? 'style-series-dialog__socket'
                      : 'style-series-dialog__socket style-series-dialog__socket--filled'
                  }
                  data-testid={`style-series-socket-${String(slot)}`}
                >
                  {points === undefined ? <span aria-hidden>—</span> : points.toLocaleString()}
                </span>
                <span className='style-series-dialog__socket-label'>{['1st', '2nd', '3rd'][slot]}</span>
              </li>
            )
          })}
        </ol>
        <p className='style-series-dialog__sockets-copy'>{sumLine ?? 'Your best 3 days land here'}</p>
        {previewLine !== null ? (
          <p className='style-series-dialog__sockets-preview' data-testid='style-series-replacement-preview'>
            {previewLine}
          </p>
        ) : null}
      </section>

      <section className='style-series-dialog__stage-card' aria-label="Today's stage">
        <div className='style-series-dialog__stage-head'>
          <img src={todayDeck.emblem} alt='' draggable={false} />
          <div>
            <p className='style-series-dialog__stage-eyebrow'>Today&apos;s stage · ends in {view.stageEndsIn}</p>
            <h3 className='style-series-dialog__stage-title'>{todayDeck.title}</h3>
            <p className='style-series-dialog__stage-tagline'>{todayDeck.tagline}</p>
          </div>
        </div>
        <div className='style-series-dialog__stage-games'>
          {todayDeck.games.map((game) => (
            <button
              data-testid='style-series-dialog-play'
              key={game.code}
              type='button'
              className='style-series-dialog__stage-game'
              aria-label={`Play ${game.title}`}
              onClick={() => {
                onPlay(game.code)
              }}
            >
              <img
                src={game.thumbnailPath ?? `${thumbnailBasePath}/${game.code}.webp`}
                alt={game.title}
                draggable={false}
                onError={(event) => {
                  event.currentTarget.src = brandLogo
                  event.currentTarget.classList.add('style-series-thumb--fallback')
                }}
              />
            </button>
          ))}
        </div>
        <p className='style-series-dialog__stage-rule'>
          {state.todayPoints > 0 && view.todayPlacement !== null
            ? `${state.todayPoints.toLocaleString()} pts today · place ${String(view.todayPlacement)}`
            : `Spins of ${String(MIN_STAGE_SPIN_SC)} SC or more on stage games count.`}
        </p>
      </section>

      <div className='style-series-dialog__links'>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='style-series-btn style-series-btn--secondary'
          data-testid='style-series-open-stage'
          onClick={onOpenStage}
        >
          Stage leaderboard
        </Button>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='style-series-btn style-series-btn--quiet'
          data-testid='style-series-open-ladder'
          onClick={onOpenLadder}
        >
          Ladder &amp; rules
        </Button>
      </div>
    </div>
  )
}
