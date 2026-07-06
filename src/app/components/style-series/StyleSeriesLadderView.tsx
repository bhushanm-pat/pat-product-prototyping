import type { BrandId } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { MIN_STAGE_SPIN_SC, QUALIFICATION_RULE } from '@/app/data/prototypes/styleSeries'
import type { StyleSeriesBrandState } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { StyleSeriesPrizeTable } from './StyleSeriesPrizeTable'
import { getStyleSeriesLadderPrizeRows, STYLE_SERIES_LADDER_PRIZE_COLUMNS } from './styleSeriesDialogModel'

interface StyleSeriesLadderViewProps {
  brandId: BrandId
  onBack: () => void
  onClose: () => void
  onLeave: (brandId: BrandId) => void
  state: StyleSeriesBrandState
}

/**
 * Ladder prize table, disclosure copy, and leave-series action.
 */
export function StyleSeriesLadderView({ brandId, onBack, onClose, onLeave, state }: StyleSeriesLadderViewProps) {
  return (
    <div className='style-series-dialog__ladder-view' data-testid='style-series-dialog-ladder'>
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
        <h2 className='style-series-dialog__title'>Ladder &amp; rules</h2>
      </header>

      <section className='style-series-dialog__tables' aria-label='Series ladder prizes'>
        <h3>Series ladder · settles Sunday night</h3>
        <StyleSeriesPrizeTable
          columns={STYLE_SERIES_LADDER_PRIZE_COLUMNS}
          rows={getStyleSeriesLadderPrizeRows()}
          testId='style-series-ladder-table'
        />
      </section>

      <section className='style-series-dialog__rules' aria-label='How it works'>
        <h3>How it works</h3>
        <ul>
          <li>Each day features one play style. Spins on its games earn stage points.</li>
          <li>
            Daily placement converts to series points. Only your best 3 days count — a missed day never hurts you.
          </li>
          <li>
            Spins of {String(MIN_STAGE_SPIN_SC)} SC or more count. Joining is free; progress comes from play only.
          </li>
          <li>{QUALIFICATION_RULE}</li>
        </ul>
        <p className='style-series-dialog__legal'>No purchase necessary. See official rules.</p>
      </section>

      <div className='style-series-dialog__ladder-footer'>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='style-series-btn style-series-btn--primary'
          data-testid='style-series-ladder-done'
          onClick={onBack}
        >
          Back to series
        </Button>
        {state.status === 'joined' ? (
          <Button
            type='button'
            variant='ghost'
            size='sm'
            className='style-series-dialog__leave'
            data-testid='style-series-leave'
            onClick={() => {
              onLeave(brandId)
              onClose()
            }}
          >
            Leave series (rejoin anytime from Promotions)
          </Button>
        ) : null}
      </div>
    </div>
  )
}
