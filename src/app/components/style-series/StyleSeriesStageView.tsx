import { FramedAvatar } from '@/app/components/series-frames'
import { Button } from '@/app/components/ui/Button'
import type { SeriesFrameId } from '@/app/data/prototypes/seriesFrames'
import { StyleSeriesPrizeTable } from './StyleSeriesPrizeTable'
import {
  botAvatarSrc,
  getStyleSeriesStagePrizeRows,
  STYLE_SERIES_STAGE_PRIZE_COLUMNS,
  type StyleSeriesStageRow,
} from './styleSeriesDialogModel'

interface StyleSeriesStageViewProps {
  avatarSrc: string
  equippedFrame: SeriesFrameId | null
  onBack: () => void
  stageRows: readonly StyleSeriesStageRow[]
  youRank: number
  youStandingHint: string
}

/**
 * Today's stage leaderboard and stage-prize disclosure table.
 */
export function StyleSeriesStageView({
  avatarSrc,
  equippedFrame,
  onBack,
  stageRows,
  youRank,
  youStandingHint,
}: StyleSeriesStageViewProps) {
  return (
    <div className='style-series-dialog__stage-view' data-testid='style-series-dialog-stage'>
      <header className='style-series-dialog__view-head'>
        <Button
          type='button'
          variant='ghost'
          size='xs'
          className='style-series-dialog__back'
          aria-label='Back to week view'
          data-testid='style-series-back'
          onClick={onBack}
        >
          Back
        </Button>
        <h2 className='style-series-dialog__title'>Today&apos;s leaderboard</h2>
      </header>

      <div className='style-series-dialog__board-summary' data-testid='style-series-your-standing'>
        <span className='style-series-dialog__board-summary-place'>#{String(youRank)}</span>
        <span className='style-series-dialog__board-avatar'>
          <FramedAvatar src={avatarSrc} frameId={equippedFrame} size={28} />
        </span>
        <span className='style-series-dialog__board-summary-label'>
          <span className='style-series-dialog__board-summary-you'>You</span>
          <span className='style-series-dialog__board-summary-hint'>{youStandingHint}</span>
        </span>
      </div>

      <div className='style-series-dialog__board-block'>
        <div className='style-series-dialog__board-head' aria-hidden>
          <span>#</span>
          <span />
          <span>Player</span>
          <span className='style-series-dialog__board-head-points'>Points</span>
        </div>
        <ol className='style-series-dialog__board' aria-label='Stage leaderboard'>
          {stageRows.map((row, index) => (
            <li
              key={row.you ? 'you' : row.name}
              className={
                row.you
                  ? 'style-series-dialog__board-row style-series-dialog__board-row--you'
                  : 'style-series-dialog__board-row'
              }
            >
              <span className='style-series-dialog__board-place'>#{String(index + 1)}</span>
              <span className='style-series-dialog__board-avatar'>
                <FramedAvatar
                  src={row.you ? avatarSrc : botAvatarSrc(row.name)}
                  frameId={row.you ? equippedFrame : null}
                  size={26}
                />
              </span>
              <span className='style-series-dialog__board-name'>{row.name}</span>
              <span className='style-series-dialog__board-points'>
                {row.you && row.points === 0 ? 'Spin a stage game to enter' : row.points.toLocaleString()}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <section className='style-series-dialog__tables' aria-label='Stage prizes'>
        <h3>Stage prizes</h3>
        <StyleSeriesPrizeTable columns={STYLE_SERIES_STAGE_PRIZE_COLUMNS} rows={getStyleSeriesStagePrizeRows()} />
      </section>
    </div>
  )
}
